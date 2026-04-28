// src/data/mockData.js — Hardcoded sample data for all pages

export const MEMBERS = [
  { member_id:1, name:'Arjun Sharma',   email:'arjun@gmail.com',  phone:'9876543210', gender:'Male',   plan_type:'Premium', status:'Active',   join_date:'2025-01-10', bmi:28.5, weight_kg:82, height_cm:175 },
  { member_id:2, name:'Priya Patel',    email:'priya@gmail.com',  phone:'9876543211', gender:'Female', plan_type:'Elite',   status:'Active',   join_date:'2025-02-01', bmi:22.1, weight_kg:56, height_cm:159 },
  { member_id:3, name:'Rohit Verma',    email:'rohit@gmail.com',  phone:'9876543212', gender:'Male',   plan_type:'Basic',   status:'Active',   join_date:'2025-01-15', bmi:31.2, weight_kg:95, height_cm:174 },
  { member_id:4, name:'Sneha Iyer',     email:'sneha@gmail.com',  phone:'9876543213', gender:'Female', plan_type:'Standard',status:'Active',   join_date:'2025-03-01', bmi:24.8, weight_kg:62, height_cm:158 },
  { member_id:5, name:'Karan Mehta',    email:'karan@gmail.com',  phone:'9876543214', gender:'Male',   plan_type:'Premium', status:'Expired',  join_date:'2024-10-01', bmi:33.4, weight_kg:98, height_cm:171 },
  { member_id:6, name:'Anjali Singh',   email:'anjali@gmail.com', phone:'9876543215', gender:'Female', plan_type:'Elite',   status:'Active',   join_date:'2025-01-20', bmi:21.3, weight_kg:53, height_cm:158 },
  { member_id:7, name:'Vikram Nair',    email:'vikram@gmail.com', phone:'9876543216', gender:'Male',   plan_type:'Basic',   status:'Active',   join_date:'2025-02-10', bmi:26.7, weight_kg:78, height_cm:170 },
  { member_id:8, name:'Divya Rao',      email:'divya@gmail.com',  phone:'9876543217', gender:'Female', plan_type:'Premium', status:'Active',   join_date:'2025-03-05', bmi:23.9, weight_kg:61, height_cm:160 },
  { member_id:9, name:'Suresh Kumar',   email:'suresh@gmail.com', phone:'9876543218', gender:'Male',   plan_type:'Standard',status:'Inactive', join_date:'2024-12-01', bmi:29.8, weight_kg:88, height_cm:172 },
  { member_id:10,name:'Meera Joshi',    email:'meera@gmail.com',  phone:'9876543219', gender:'Female', plan_type:'Elite',   status:'Active',   join_date:'2025-02-15', bmi:20.5, weight_kg:51, height_cm:158 },
];

export const TRAINERS = [
  { trainer_id:1, name:'Rahul Fitness',   specialization:'Strength & Conditioning', experience_years:7,  salary:45000, assigned_members_count:3 },
  { trainer_id:2, name:'Neha Cardio',     specialization:'Cardio & HIIT',           experience_years:5,  salary:38000, assigned_members_count:4 },
  { trainer_id:3, name:'Amit Yoga',       specialization:'Yoga & Flexibility',       experience_years:10, salary:52000, assigned_members_count:2 },
  { trainer_id:4, name:'Pooja Nutrition', specialization:'Nutrition & Weight Loss',  experience_years:6,  salary:42000, assigned_members_count:1 },
];

export const ATTENDANCE = [
  { attendance_id:1,  member_id:1, member_name:'Arjun Sharma', date:'2026-04-28', check_in_time:'07:00', check_out_time:'09:00' },
  { attendance_id:2,  member_id:2, member_name:'Priya Patel',  date:'2026-04-28', check_in_time:'08:00', check_out_time:'09:30' },
  { attendance_id:3,  member_id:3, member_name:'Rohit Verma',  date:'2026-04-27', check_in_time:'06:30', check_out_time:'08:30' },
  { attendance_id:4,  member_id:4, member_name:'Sneha Iyer',   date:'2026-04-27', check_in_time:'09:00', check_out_time:'10:30' },
  { attendance_id:5,  member_id:6, member_name:'Anjali Singh',  date:'2026-04-26', check_in_time:'07:00', check_out_time:'09:00' },
  { attendance_id:6,  member_id:7, member_name:'Vikram Nair',  date:'2026-04-26', check_in_time:'08:00', check_out_time:'09:00' },
  { attendance_id:7,  member_id:1, member_name:'Arjun Sharma', date:'2026-04-25', check_in_time:'07:00', check_out_time:'09:00' },
  { attendance_id:8,  member_id:2, member_name:'Priya Patel',  date:'2026-04-25', check_in_time:'08:30', check_out_time:'10:00' },
  { attendance_id:9,  member_id:8, member_name:'Divya Rao',    date:'2026-04-24', check_in_time:'06:00', check_out_time:'07:30' },
  { attendance_id:10, member_id:10,member_name:'Meera Joshi',  date:'2026-04-24', check_in_time:'09:00', check_out_time:'10:30' },
];

export const PAYMENTS = [
  { payment_id:1,  member_id:1,  member_name:'Arjun Sharma', amount:4499, payment_date:'2025-01-10', method:'UPI',           status:'Paid',    plan_name:'Premium', due_date:'2025-07-10' },
  { payment_id:2,  member_id:2,  member_name:'Priya Patel',  amount:7999, payment_date:'2025-02-01', method:'Card',          status:'Paid',    plan_name:'Elite',   due_date:'2026-02-01' },
  { payment_id:3,  member_id:3,  member_name:'Rohit Verma',  amount:999,  payment_date:'2025-01-15', method:'Cash',          status:'Paid',    plan_name:'Basic',   due_date:'2025-02-15' },
  { payment_id:4,  member_id:4,  member_name:'Sneha Iyer',   amount:2499, payment_date:'2025-03-01', method:'UPI',           status:'Paid',    plan_name:'Standard',due_date:'2025-06-01' },
  { payment_id:5,  member_id:5,  member_name:'Karan Mehta',  amount:4499, payment_date:'2024-10-01', method:'Card',          status:'Failed',  plan_name:'Premium', due_date:'2025-04-01' },
  { payment_id:6,  member_id:6,  member_name:'Anjali Singh', amount:7999, payment_date:'2025-01-20', method:'Bank Transfer', status:'Paid',    plan_name:'Elite',   due_date:'2026-01-20' },
  { payment_id:7,  member_id:7,  member_name:'Vikram Nair',  amount:999,  payment_date:'2025-02-10', method:'Cash',          status:'Paid',    plan_name:'Basic',   due_date:'2025-03-10' },
  { payment_id:8,  member_id:8,  member_name:'Divya Rao',    amount:4499, payment_date:'2025-03-05', method:'UPI',           status:'Paid',    plan_name:'Premium', due_date:'2025-09-05' },
  { payment_id:9,  member_id:9,  member_name:'Suresh Kumar', amount:2499, payment_date:'2024-12-01', method:'Card',          status:'Pending', plan_name:'Standard',due_date:'2025-03-01' },
  { payment_id:10, member_id:10, member_name:'Meera Joshi',  amount:7999, payment_date:'2025-02-15', method:'UPI',           status:'Paid',    plan_name:'Elite',   due_date:'2026-02-15' },
];

export const EQUIPMENT = [
  { equipment_id:1,  name:'Treadmill Pro 3000',  category:'Cardio',      purchase_date:'2022-01-15', last_maintenance:'2025-10-01', condition_status:'Good',           days_since:209 },
  { equipment_id:2,  name:'Rowing Machine',       category:'Cardio',      purchase_date:'2022-03-20', last_maintenance:'2025-08-15', condition_status:'Fair',           days_since:256 },
  { equipment_id:3,  name:'Bench Press Station',  category:'Strength',    purchase_date:'2021-06-10', last_maintenance:'2026-01-10', condition_status:'Good',           days_since:108 },
  { equipment_id:4,  name:'Squat Rack A',         category:'Strength',    purchase_date:'2021-06-10', last_maintenance:'2025-06-01', condition_status:'Good',           days_since:331 },
  { equipment_id:5,  name:'Cable Crossover',      category:'Strength',    purchase_date:'2022-08-05', last_maintenance:'2025-07-20', condition_status:'Poor',           days_since:282 },
  { equipment_id:6,  name:'Elliptical Trainer',   category:'Cardio',      purchase_date:'2023-01-01', last_maintenance:'2026-02-01', condition_status:'Good',           days_since:86  },
  { equipment_id:7,  name:'Leg Press Machine',    category:'Strength',    purchase_date:'2021-09-15', last_maintenance:'2025-04-10', condition_status:'Fair',           days_since:383 },
  { equipment_id:8,  name:'Yoga Mat Set (x20)',   category:'Flexibility', purchase_date:'2023-05-01', last_maintenance:'2026-03-01', condition_status:'Good',           days_since:58  },
  { equipment_id:9,  name:'Dumbbell Set 5-50kg',  category:'Strength',    purchase_date:'2020-11-01', last_maintenance:'2025-12-15', condition_status:'Good',           days_since:134 },
  { equipment_id:10, name:'Spin Bike Pro',         category:'Cardio',      purchase_date:'2022-07-01', last_maintenance:'2025-05-01', condition_status:'Out of Service', days_since:362 },
];

export const ACTIVITY_LOG = [
  { log_id:1,  action_type:'INSERT', table_name:'members',    record_id:10, changed_by:'admin',   timestamp:'2026-04-28T09:10:00', old_value:null,                                          new_value:{ name:'Meera Joshi', plan:'Elite' } },
  { log_id:2,  action_type:'UPDATE', table_name:'payments',   record_id:5,  changed_by:'system',  timestamp:'2026-04-28T09:05:00', old_value:{ status:'Pending' },                          new_value:{ status:'Failed' } },
  { log_id:3,  action_type:'INSERT', table_name:'attendance',  record_id:10, changed_by:'system',  timestamp:'2026-04-28T08:00:00', old_value:null,                                          new_value:{ member_id:2, date:'2026-04-28' } },
  { log_id:4,  action_type:'UPDATE', table_name:'members',    record_id:9,  changed_by:'admin',   timestamp:'2026-04-27T17:30:00', old_value:{ status:'Active' },                           new_value:{ status:'Inactive' } },
  { log_id:5,  action_type:'DELETE', table_name:'members',    record_id:11, changed_by:'admin',   timestamp:'2026-04-27T15:00:00', old_value:{ name:'Test User', email:'test@test.com' },   new_value:null },
  { log_id:6,  action_type:'INSERT', table_name:'payments',   record_id:10, changed_by:'admin',   timestamp:'2026-04-27T11:00:00', old_value:null,                                          new_value:{ amount:7999, method:'UPI', status:'Paid' } },
  { log_id:7,  action_type:'UPDATE', table_name:'equipment',  record_id:5,  changed_by:'admin',   timestamp:'2026-04-26T14:20:00', old_value:{ condition:'Fair' },                          new_value:{ condition:'Poor' } },
  { log_id:8,  action_type:'INSERT', table_name:'attendance', record_id:9,  changed_by:'system',  timestamp:'2026-04-26T07:05:00', old_value:null,                                          new_value:{ member_id:6, date:'2026-04-26' } },
  { log_id:9,  action_type:'UPDATE', table_name:'members',    record_id:5,  changed_by:'system',  timestamp:'2026-04-25T10:00:00', old_value:{ status:'Active' },                           new_value:{ status:'Expired' } },
  { log_id:10, action_type:'INSERT', table_name:'members',    record_id:9,  changed_by:'admin',   timestamp:'2026-04-24T16:45:00', old_value:null,                                          new_value:{ name:'Meera Joshi', plan:'Elite' } },
];

export const DASHBOARD_STATS = {
  total_members:    10,
  active_members:   8,
  checked_in_today: 2,
  revenue_month:    4499,
  equipment_alerts: 3,
  expired_members:  1,
  pending_payments: 1,
  monthlyRevenue: [
    { month:'Nov 2025', revenue:14997 },
    { month:'Dec 2025', revenue:12498 },
    { month:'Jan 2026', revenue:17496 },
    { month:'Feb 2026', revenue:20995 },
    { month:'Mar 2026', revenue:9498  },
    { month:'Apr 2026', revenue:4499  },
  ],
  bmiDistribution: [
    { category:'Normal',      count:3 },
    { category:'Overweight',  count:4 },
    { category:'Obese',       count:3 },
  ],
};
