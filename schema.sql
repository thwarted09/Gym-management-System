-- ============================================================
-- IRONFLOW GYM MANAGEMENT SYSTEM — schema.sql
-- DBMS College Project | MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS ironflow_gym;
USE ironflow_gym;

-- ============================================================
-- ERD DESCRIPTION (in comments):
-- members ──< attendance  (one member, many check-ins)
-- members ──< payments    (one member, many payments)
-- members >── plans       (many members share a plan)
-- trainers ──< trainer_members (many-to-many with members)
-- equipment  (standalone, tracked independently)
-- activity_log (audit table, referenced by triggers)
-- ============================================================

-- TABLE: plans (master lookup, no FK dependency)
CREATE TABLE IF NOT EXISTS plans (
    plan_id         INT AUTO_INCREMENT PRIMARY KEY,
    plan_name       VARCHAR(50)    NOT NULL UNIQUE,  -- e.g. Basic, Premium, Elite
    duration_months INT            NOT NULL DEFAULT 1,
    price           DECIMAL(8,2)  NOT NULL,
    features        TEXT,                            -- comma-separated feature list
    created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) COMMENT='Gym membership plan catalogue';

-- TABLE: members
CREATE TABLE IF NOT EXISTS members (
    member_id   INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL,
    email       VARCHAR(150)   NOT NULL UNIQUE,
    phone       VARCHAR(20),
    dob         DATE,
    gender      ENUM('Male','Female','Other') DEFAULT 'Other',
    plan_type   VARCHAR(50),                         -- denorm for quick access
    plan_id     INT,
    join_date   DATE           NOT NULL DEFAULT (CURDATE()),
    bmi         DECIMAL(5,2),
    weight_kg   DECIMAL(6,2),
    height_cm   DECIMAL(6,2),
    status      ENUM('Active','Inactive','Expired') DEFAULT 'Active',
    last_seen   DATETIME,                            -- updated by trigger
    created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_member_plan FOREIGN KEY (plan_id) REFERENCES plans(plan_id) ON DELETE SET NULL
) COMMENT='Core member registry';

-- TABLE: trainers
CREATE TABLE IF NOT EXISTS trainers (
    trainer_id             INT AUTO_INCREMENT PRIMARY KEY,
    name                   VARCHAR(100) NOT NULL,
    email                  VARCHAR(150) UNIQUE,
    specialization         VARCHAR(100),            -- e.g. Strength, Cardio, Yoga
    experience_years       INT          DEFAULT 0,
    salary                 DECIMAL(10,2),
    assigned_members_count INT          DEFAULT 0,  -- updated via trigger/proc
    created_at             TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) COMMENT='Trainer registry';

-- TABLE: trainer_members (many-to-many junction)
CREATE TABLE IF NOT EXISTS trainer_members (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    trainer_id INT NOT NULL,
    member_id  INT NOT NULL,
    assigned_on DATE DEFAULT (CURDATE()),
    UNIQUE KEY uq_trainer_member (trainer_id, member_id),
    CONSTRAINT fk_tm_trainer FOREIGN KEY (trainer_id) REFERENCES trainers(trainer_id) ON DELETE CASCADE,
    CONSTRAINT fk_tm_member  FOREIGN KEY (member_id)  REFERENCES members(member_id)  ON DELETE CASCADE
) COMMENT='Trainer-Member assignment junction table';

-- TABLE: attendance
CREATE TABLE IF NOT EXISTS attendance (
    attendance_id  INT AUTO_INCREMENT PRIMARY KEY,
    member_id      INT      NOT NULL,
    check_in_time  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_out_time DATETIME,
    date           DATE     NOT NULL DEFAULT (CURDATE()),
    CONSTRAINT fk_att_member FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE
) COMMENT='Daily attendance records';

-- TABLE: payments
CREATE TABLE IF NOT EXISTS payments (
    payment_id   INT AUTO_INCREMENT PRIMARY KEY,
    member_id    INT           NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    payment_date DATE          NOT NULL DEFAULT (CURDATE()),
    method       ENUM('Cash','Card','UPI','Bank Transfer') DEFAULT 'Cash',
    status       ENUM('Paid','Pending','Failed','Refunded')  DEFAULT 'Pending',
    plan_id      INT,
    due_date     DATE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pay_member FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE CASCADE,
    CONSTRAINT fk_pay_plan   FOREIGN KEY (plan_id)   REFERENCES plans(plan_id)     ON DELETE SET NULL
) COMMENT='Payment and subscription records';

-- TABLE: equipment
CREATE TABLE IF NOT EXISTS equipment (
    equipment_id      INT AUTO_INCREMENT PRIMARY KEY,
    name              VARCHAR(100) NOT NULL,
    category          VARCHAR(50),                  -- Cardio, Strength, Flexibility
    purchase_date     DATE,
    last_maintenance  DATE,
    condition_status  ENUM('Good','Fair','Poor','Out of Service') DEFAULT 'Good',
    notes             TEXT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Gym equipment inventory and maintenance tracking';

-- TABLE: activity_log (audit trail — populated by triggers)
CREATE TABLE IF NOT EXISTS activity_log (
    log_id      INT AUTO_INCREMENT PRIMARY KEY,
    action_type ENUM('INSERT','UPDATE','DELETE') NOT NULL,
    table_name  VARCHAR(50)  NOT NULL,
    record_id   INT,
    changed_by  VARCHAR(100) DEFAULT 'system',
    old_value   JSON,
    new_value   JSON,
    timestamp   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Audit log — every DB change tracked here via triggers';

-- TABLE: deleted_members_archive (BEFORE DELETE trigger dumps here)
CREATE TABLE IF NOT EXISTS deleted_members_archive (
    archive_id  INT AUTO_INCREMENT PRIMARY KEY,
    member_id   INT,
    name        VARCHAR(100),
    email       VARCHAR(150),
    phone       VARCHAR(20),
    plan_type   VARCHAR(50),
    join_date   DATE,
    status      VARCHAR(20),
    deleted_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Archive of soft-deleted members';

-- TABLE: users (auth table for JWT login)
CREATE TABLE IF NOT EXISTS users (
    user_id    INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(100) NOT NULL UNIQUE,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,              -- bcrypt hashed
    role       ENUM('admin','trainer','member') DEFAULT 'member',
    member_id  INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_member FOREIGN KEY (member_id) REFERENCES members(member_id) ON DELETE SET NULL
) COMMENT='Auth users for JWT login';

-- ============================================================
-- TRIGGERS
-- ============================================================

DELIMITER $$

-- TRIGGER 1: AFTER INSERT on attendance → update member last_seen
CREATE TRIGGER trg_attendance_after_insert
AFTER INSERT ON attendance
FOR EACH ROW
BEGIN
    UPDATE members
       SET last_seen = NEW.check_in_time
     WHERE member_id = NEW.member_id;

    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, new_value)
    VALUES ('INSERT', 'attendance', NEW.attendance_id, 'system',
            JSON_OBJECT('member_id', NEW.member_id, 'date', NEW.date, 'check_in', NEW.check_in_time));
END$$

-- TRIGGER 2: AFTER UPDATE on payments → log to activity_log
CREATE TRIGGER trg_payments_after_update
AFTER UPDATE ON payments
FOR EACH ROW
BEGIN
    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, old_value, new_value)
    VALUES ('UPDATE', 'payments', NEW.payment_id, 'system',
            JSON_OBJECT('status', OLD.status, 'amount', OLD.amount),
            JSON_OBJECT('status', NEW.status, 'amount', NEW.amount));
END$$

-- TRIGGER 3: BEFORE DELETE on members → archive member data
CREATE TRIGGER trg_members_before_delete
BEFORE DELETE ON members
FOR EACH ROW
BEGIN
    INSERT INTO deleted_members_archive (member_id, name, email, phone, plan_type, join_date, status)
    VALUES (OLD.member_id, OLD.name, OLD.email, OLD.phone, OLD.plan_type, OLD.join_date, OLD.status);

    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, old_value)
    VALUES ('DELETE', 'members', OLD.member_id, 'system',
            JSON_OBJECT('name', OLD.name, 'email', OLD.email, 'plan_type', OLD.plan_type));
END$$

-- TRIGGER 4: AFTER INSERT on members → log
CREATE TRIGGER trg_members_after_insert
AFTER INSERT ON members
FOR EACH ROW
BEGIN
    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, new_value)
    VALUES ('INSERT', 'members', NEW.member_id, 'system',
            JSON_OBJECT('name', NEW.name, 'email', NEW.email, 'plan_type', NEW.plan_type));
END$$

-- TRIGGER 5: AFTER UPDATE on members → log
CREATE TRIGGER trg_members_after_update
AFTER UPDATE ON members
FOR EACH ROW
BEGIN
    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, old_value, new_value)
    VALUES ('UPDATE', 'members', NEW.member_id, 'system',
            JSON_OBJECT('name', OLD.name, 'status', OLD.status, 'plan_type', OLD.plan_type),
            JSON_OBJECT('name', NEW.name, 'status', NEW.status, 'plan_type', NEW.plan_type));
END$$

DELIMITER ;

-- ============================================================
-- STORED PROCEDURE: Auto-expire memberships
-- ============================================================
DELIMITER $$

CREATE PROCEDURE sp_expire_memberships()
BEGIN
    -- Expire members whose payment due_date has passed and latest payment is not Paid
    UPDATE members m
    SET m.status = 'Expired'
    WHERE m.status = 'Active'
      AND m.member_id IN (
          SELECT p.member_id
          FROM payments p
          WHERE p.due_date < CURDATE()
            AND p.status != 'Paid'
            AND p.payment_id = (
                SELECT MAX(p2.payment_id)
                FROM payments p2
                WHERE p2.member_id = p.member_id
            )
      );

    -- Log how many were expired
    INSERT INTO activity_log (action_type, table_name, record_id, changed_by, new_value)
    VALUES ('UPDATE', 'members', 0, 'sp_expire_memberships',
            JSON_OBJECT('action', 'bulk_expire', 'run_at', NOW()));
END$$

DELIMITER ;

-- ============================================================
-- VIEWS
-- ============================================================

-- VIEW 1: Active members with their plan details
CREATE OR REPLACE VIEW active_members_view AS
SELECT
    m.member_id,
    m.name,
    m.email,
    m.phone,
    m.gender,
    m.bmi,
    m.status,
    m.join_date,
    m.last_seen,
    p.plan_name,
    p.price AS plan_price,
    p.duration_months
FROM members m
LEFT JOIN plans p ON m.plan_id = p.plan_id
WHERE m.status = 'Active';

-- VIEW 2: Monthly revenue summary
CREATE OR REPLACE VIEW monthly_revenue_view AS
SELECT
    DATE_FORMAT(payment_date, '%Y-%m') AS month,
    SUM(amount)                        AS total_revenue,
    COUNT(*)                           AS total_transactions,
    COUNT(DISTINCT member_id)          AS unique_members,
    SUM(CASE WHEN status='Paid' THEN amount ELSE 0 END) AS confirmed_revenue
FROM payments
GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
ORDER BY month DESC;

-- VIEW 3: Equipment due for maintenance (overdue by 90 days)
CREATE OR REPLACE VIEW equipment_maintenance_due_view AS
SELECT
    equipment_id,
    name,
    category,
    last_maintenance,
    DATEDIFF(CURDATE(), last_maintenance) AS days_since_maintenance,
    condition_status
FROM equipment
WHERE DATEDIFF(CURDATE(), last_maintenance) > 90
   OR condition_status IN ('Poor', 'Out of Service')
ORDER BY days_since_maintenance DESC;

-- ============================================================
-- SAMPLE DATA
-- ============================================================

-- Plans
INSERT INTO plans (plan_name, duration_months, price, features) VALUES
('Basic',   1,  999.00, 'Gym access, Locker'),
('Standard',3, 2499.00, 'Gym access, Locker, 1 PT session/month'),
('Premium', 6, 4499.00, 'Unlimited access, 4 PT sessions/month, Diet plan'),
('Elite',  12, 7999.00, 'All Premium + Personal trainer, Nutrition coaching, Spa');

-- Members
INSERT INTO members (name, email, phone, dob, gender, plan_type, plan_id, join_date, bmi, weight_kg, height_cm, status) VALUES
('Arjun Sharma',    'arjun@gmail.com',   '9876543210', '1995-03-15', 'Male',   'Premium', 3, '2025-01-10', 28.5, 82.0, 175.0, 'Active'),
('Priya Patel',     'priya@gmail.com',   '9876543211', '1998-07-22', 'Female', 'Elite',   4, '2025-02-01', 22.1, 56.0, 159.0, 'Active'),
('Rohit Verma',     'rohit@gmail.com',   '9876543212', '1992-11-05', 'Male',   'Basic',   1, '2025-01-15', 31.2, 95.0, 174.0, 'Active'),
('Sneha Iyer',      'sneha@gmail.com',   '9876543213', '2000-05-18', 'Female', 'Standard',2, '2025-03-01', 24.8, 62.0, 158.0, 'Active'),
('Karan Mehta',     'karan@gmail.com',   '9876543214', '1990-09-30', 'Male',   'Premium', 3, '2024-10-01', 33.4, 98.0, 171.0, 'Expired'),
('Anjali Singh',    'anjali@gmail.com',  '9876543215', '1997-12-10', 'Female', 'Elite',   4, '2025-01-20', 21.3, 53.0, 158.0, 'Active'),
('Vikram Nair',     'vikram@gmail.com',  '9876543216', '1988-04-25', 'Male',   'Basic',   1, '2025-02-10', 26.7, 78.0, 170.0, 'Active'),
('Divya Rao',       'divya@gmail.com',   '9876543217', '2001-08-14', 'Female', 'Premium', 3, '2025-03-05', 23.9, 61.0, 160.0, 'Active'),
('Suresh Kumar',    'suresh@gmail.com',  '9876543218', '1985-01-20', 'Male',   'Standard',2, '2024-12-01', 29.8, 88.0, 172.0, 'Inactive'),
('Meera Joshi',     'meera@gmail.com',   '9876543219', '1999-06-03', 'Female', 'Elite',   4, '2025-02-15', 20.5, 51.0, 158.0, 'Active');

-- Trainers
INSERT INTO trainers (name, email, specialization, experience_years, salary, assigned_members_count) VALUES
('Rahul Fitness',   'rahul.t@ironflow.com', 'Strength & Conditioning', 7, 45000.00, 3),
('Neha Cardio',     'neha.t@ironflow.com',  'Cardio & HIIT',           5, 38000.00, 4),
('Amit Yoga',       'amit.t@ironflow.com',  'Yoga & Flexibility',      10, 52000.00, 2),
('Pooja Nutrition', 'pooja.t@ironflow.com', 'Nutrition & Weight Loss',  6, 42000.00, 1);

-- Trainer-Member assignments
INSERT INTO trainer_members (trainer_id, member_id, assigned_on) VALUES
(1, 1, '2025-01-11'), (1, 3, '2025-01-16'), (1, 7, '2025-02-11'),
(2, 2, '2025-02-02'), (2, 4, '2025-03-02'), (2, 6, '2025-01-21'), (2, 8, '2025-03-06'),
(3, 5, '2024-10-02'), (3, 9, '2024-12-02'),
(4, 10, '2025-02-16');

-- Attendance (10 records)
INSERT INTO attendance (member_id, check_in_time, check_out_time, date) VALUES
(1, '2026-04-28 07:00:00', '2026-04-28 09:00:00', '2026-04-28'),
(2, '2026-04-28 08:00:00', '2026-04-28 09:30:00', '2026-04-28'),
(3, '2026-04-27 06:30:00', '2026-04-27 08:30:00', '2026-04-27'),
(4, '2026-04-27 09:00:00', '2026-04-27 10:30:00', '2026-04-27'),
(6, '2026-04-26 07:00:00', '2026-04-26 09:00:00', '2026-04-26'),
(7, '2026-04-26 08:00:00', '2026-04-26 09:00:00', '2026-04-26'),
(1, '2026-04-25 07:00:00', '2026-04-25 09:00:00', '2026-04-25'),
(2, '2026-04-25 08:30:00', '2026-04-25 10:00:00', '2026-04-25'),
(8, '2026-04-24 06:00:00', '2026-04-24 07:30:00', '2026-04-24'),
(10,'2026-04-24 09:00:00', '2026-04-24 10:30:00', '2026-04-24');

-- Payments (10 records)
INSERT INTO payments (member_id, amount, payment_date, method, status, plan_id, due_date) VALUES
(1, 4499.00, '2025-01-10', 'UPI',           'Paid',    3, '2025-07-10'),
(2, 7999.00, '2025-02-01', 'Card',          'Paid',    4, '2026-02-01'),
(3,  999.00, '2025-01-15', 'Cash',          'Paid',    1, '2025-02-15'),
(4, 2499.00, '2025-03-01', 'UPI',           'Paid',    2, '2025-06-01'),
(5, 4499.00, '2024-10-01', 'Card',          'Failed',  3, '2025-04-01'),
(6, 7999.00, '2025-01-20', 'Bank Transfer', 'Paid',    4, '2026-01-20'),
(7,  999.00, '2025-02-10', 'Cash',          'Paid',    1, '2025-03-10'),
(8, 4499.00, '2025-03-05', 'UPI',           'Paid',    3, '2025-09-05'),
(9, 2499.00, '2024-12-01', 'Card',          'Pending', 2, '2025-03-01'),
(10,7999.00, '2025-02-15', 'UPI',           'Paid',    4, '2026-02-15');

-- Equipment (10 records)
INSERT INTO equipment (name, category, purchase_date, last_maintenance, condition_status, notes) VALUES
('Treadmill Pro 3000',   'Cardio',      '2022-01-15', '2025-10-01', 'Good',           'Lubricated belt'),
('Rowing Machine',       'Cardio',      '2022-03-20', '2025-08-15', 'Fair',           'Resistance knob loose'),
('Bench Press Station',  'Strength',    '2021-06-10', '2026-01-10', 'Good',           NULL),
('Squat Rack A',         'Strength',    '2021-06-10', '2025-06-01', 'Good',           NULL),
('Cable Crossover',      'Strength',    '2022-08-05', '2025-07-20', 'Poor',           'Cable fraying — replace'),
('Elliptical Trainer',   'Cardio',      '2023-01-01', '2026-02-01', 'Good',           NULL),
('Leg Press Machine',    'Strength',    '2021-09-15', '2025-04-10', 'Fair',           'Seat pad worn'),
('Yoga Mat Set (x20)',   'Flexibility', '2023-05-01', '2026-03-01', 'Good',           NULL),
('Dumbell Set 5-50kg',   'Strength',    '2020-11-01', '2025-12-15', 'Good',           NULL),
('Spin Bike Pro',        'Cardio',      '2022-07-01', '2025-05-01', 'Out of Service', 'Flywheel damaged');

-- Users (auth)
INSERT INTO users (username, email, password, role, member_id) VALUES
('admin',       'admin@ironflow.com',  '$2b$10$examplehashadmin',   'admin',   NULL),
('rahul.t',     'rahul.t@ironflow.com','$2b$10$examplehashtrainer', 'trainer', NULL),
('arjun.member','arjun@gmail.com',     '$2b$10$examplehashmember',  'member',  1);

-- ============================================================
-- SQL QUERIES (15 — exam ready with comments)
-- ============================================================

-- Q1: Get all ACTIVE members with their plan details (JOIN)
SELECT
    m.member_id, m.name, m.email, m.gender, m.bmi, m.join_date,
    p.plan_name, p.price, p.duration_months
FROM members m
INNER JOIN plans p ON m.plan_id = p.plan_id
WHERE m.status = 'Active'
ORDER BY m.join_date DESC;

-- Q2: Members with OVERDUE payments (subquery — latest payment not Paid + due date passed)
SELECT m.member_id, m.name, m.email, p.due_date, p.amount
FROM members m
JOIN payments p ON m.member_id = p.member_id
WHERE p.due_date < CURDATE()
  AND p.status != 'Paid'
  AND p.payment_id = (
      SELECT MAX(p2.payment_id) FROM payments p2 WHERE p2.member_id = m.member_id
  );

-- Q3: Attendance count per member this month (GROUP BY)
SELECT
    m.member_id,
    m.name,
    COUNT(a.attendance_id) AS sessions_this_month
FROM members m
LEFT JOIN attendance a ON m.member_id = a.member_id
    AND MONTH(a.date) = MONTH(CURDATE())
    AND YEAR(a.date)  = YEAR(CURDATE())
GROUP BY m.member_id, m.name
ORDER BY sessions_this_month DESC;

-- Q4: Revenue by plan type (aggregate)
SELECT
    p.plan_name,
    COUNT(py.payment_id)  AS total_payments,
    SUM(py.amount)        AS total_revenue,
    AVG(py.amount)        AS avg_payment
FROM payments py
JOIN plans p ON py.plan_id = p.plan_id
WHERE py.status = 'Paid'
GROUP BY p.plan_name
ORDER BY total_revenue DESC;

-- Q5: Top 5 most attended members (ORDER BY + LIMIT)
SELECT
    m.member_id, m.name, m.plan_type,
    COUNT(a.attendance_id) AS total_visits
FROM members m
JOIN attendance a ON m.member_id = a.member_id
GROUP BY m.member_id, m.name, m.plan_type
ORDER BY total_visits DESC
LIMIT 5;

-- Q6: Equipment due for maintenance (WHERE + DATEDIFF — overdue > 90 days)
SELECT
    equipment_id, name, category, last_maintenance,
    DATEDIFF(CURDATE(), last_maintenance) AS overdue_days,
    condition_status
FROM equipment
WHERE DATEDIFF(CURDATE(), last_maintenance) > 90
ORDER BY overdue_days DESC;

-- Q7: Trainer workload — members each trainer handles
SELECT
    t.trainer_id, t.name AS trainer_name, t.specialization,
    COUNT(tm.member_id) AS members_assigned
FROM trainers t
LEFT JOIN trainer_members tm ON t.trainer_id = tm.trainer_id
GROUP BY t.trainer_id, t.name, t.specialization
ORDER BY members_assigned DESC;

-- Q8: New member growth — monthly count (DATE_FORMAT + GROUP BY)
SELECT
    DATE_FORMAT(join_date, '%Y-%m') AS month,
    COUNT(*) AS new_members
FROM members
GROUP BY DATE_FORMAT(join_date, '%Y-%m')
ORDER BY month DESC;

-- Q9: Member retention — members active for more than 1 year
SELECT
    member_id, name, email, join_date, status,
    DATEDIFF(CURDATE(), join_date) AS days_active
FROM members
WHERE join_date <= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
  AND status = 'Active'
ORDER BY days_active DESC;

-- Q10: BMI category distribution (CASE WHEN)
SELECT
    CASE
        WHEN bmi < 18.5             THEN 'Underweight'
        WHEN bmi BETWEEN 18.5 AND 24.9 THEN 'Normal'
        WHEN bmi BETWEEN 25.0 AND 29.9 THEN 'Overweight'
        ELSE                             'Obese'
    END AS bmi_category,
    COUNT(*) AS member_count,
    ROUND(AVG(bmi), 2) AS avg_bmi
FROM members
WHERE bmi IS NOT NULL
GROUP BY bmi_category
ORDER BY member_count DESC;

-- Q11: Average attendance rate per plan type (JOIN + GROUP BY)
SELECT
    m.plan_type,
    COUNT(DISTINCT m.member_id)          AS total_members,
    COUNT(a.attendance_id)               AS total_sessions,
    ROUND(COUNT(a.attendance_id) / COUNT(DISTINCT m.member_id), 2) AS avg_sessions_per_member
FROM members m
LEFT JOIN attendance a ON m.member_id = a.member_id
GROUP BY m.plan_type
ORDER BY avg_sessions_per_member DESC;

-- Q12: Members with NO attendance in the last 30 days (NOT IN subquery)
SELECT member_id, name, email, plan_type, last_seen
FROM members
WHERE status = 'Active'
  AND member_id NOT IN (
      SELECT DISTINCT member_id
      FROM attendance
      WHERE date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
  );

-- Q13: Payment success rate by method (CASE + aggregate)
SELECT
    method,
    COUNT(*)  AS total_transactions,
    SUM(CASE WHEN status='Paid' THEN 1 ELSE 0 END)   AS successful,
    SUM(CASE WHEN status='Failed' THEN 1 ELSE 0 END) AS failed,
    ROUND(SUM(CASE WHEN status='Paid' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) AS success_rate_pct
FROM payments
GROUP BY method
ORDER BY success_rate_pct DESC;

-- Q14: Full activity log for a specific member (JOIN activity_log)
SELECT
    al.log_id, al.action_type, al.table_name,
    al.changed_by, al.timestamp,
    al.old_value, al.new_value
FROM activity_log al
WHERE al.record_id = 1           -- replace 1 with desired member_id
  AND al.table_name IN ('members','attendance','payments')
ORDER BY al.timestamp DESC;

-- Q15: Call the stored procedure to auto-expire memberships
CALL sp_expire_memberships();
