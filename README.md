# 🏋️ IronFlow Gym Management System

A full-stack DBMS college project with React frontend, Node.js backend, MySQL database, and Python ML microservice.

## Project Structure
```
Gym-management-System/
├── schema.sql          ← Complete MySQL database setup
├── backend/            ← Node.js + Express REST API
│   ├── app.js
│   ├── db.js
│   ├── middleware/
│   └── routes/
├── ml-service/         ← Python Flask ML microservice
│   ├── train.py        ← Model training script
│   ├── app.py          ← Flask API
│   └── requirements.txt
└── frontend/           ← React.js + Tailwind CSS
    └── src/
        ├── pages/      ← 8 full pages
        ├── components/ ← Sidebar, Topbar, Layout
        ├── context/    ← Auth + Toast
        └── data/       ← Mock data
```

## Quick Start

### 1. Database Setup
```bash
mysql -u root -p < schema.sql
```

### 2. Backend
```bash
cd backend
npm install
# Edit .env → set DB_PASSWORD
npm run dev     # runs on port 5000
```

### 3. ML Service
```bash
cd ml-service
pip install -r requirements.txt
python train.py   # trains model → saves to model/
python app.py     # runs on port 5001
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev       # runs on port 5173
```

## Demo Login Credentials
| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@ironflow.com     | admin123    |
| Trainer | rahul.t@ironflow.com   | trainer123  |
| Member  | arjun@gmail.com        | member123   |

## ER Diagram Description
```
plans (plan_id PK)
  └──< members (member_id PK, plan_id FK)
         ├──< attendance (attendance_id PK, member_id FK)
         ├──< payments   (payment_id PK, member_id FK, plan_id FK)
         └──< trainer_members (trainer_id FK, member_id FK)
                └── trainers (trainer_id PK)

equipment    (standalone)
activity_log (audit — populated by triggers)
deleted_members_archive (populated by BEFORE DELETE trigger)
users        (auth table, optional member_id FK)
```

## Key DBMS Features
- **Triggers**: Auto-log INSERT/UPDATE/DELETE to activity_log; archive deleted members
- **Views**: active_members_view, monthly_revenue_view, equipment_maintenance_due_view
- **Stored Procedure**: sp_expire_memberships() — auto-expires plans
- **15 SQL Queries**: JOINs, subqueries, GROUP BY, CASE WHEN, aggregates
- **3NF Normalized**: plans separated from members; junction table for many-to-many

## ML Model
- Algorithm: Random Forest Regressor (200 trees)
- Dataset: 600 synthetic records
- Features: BMI, Age, Gender, Workout Days, Diet Score, Plan Score
- Target: Weeks to reach healthy BMI (22.5)
- Metrics: R² ≈ 0.91, MAE ≈ 2.1 weeks
