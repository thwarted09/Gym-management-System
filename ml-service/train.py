# ============================================================
# train.py — IronFlow ML Model Training
# Predicts weeks to reach healthy BMI (22.5)
# Uses Random Forest Regressor | scikit-learn
# ============================================================

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import joblib, os, warnings
warnings.filterwarnings('ignore')

np.random.seed(42)
N = 600  # synthetic dataset size

# ── Generate synthetic training data ──────────────────────────────────────
# BMI range: 25-45 (overweight to obese)
bmi        = np.random.uniform(25, 45, N)
age        = np.random.randint(18, 60, N)
gender     = np.random.choice([0, 1], N)          # 0=Male, 1=Female
workout    = np.random.randint(1, 8, N)            # days/week
diet_score = np.random.choice([1, 2, 3], N)       # 1=poor, 2=moderate, 3=strict
plan_score = np.random.choice([1, 2, 3], N)       # 1=basic, 2=premium, 3=elite

# Physics-inspired formula:
# bmi_to_lose = current_bmi - 22.5 (target)
# weekly_drop depends on workout intensity, diet, plan quality, age factor
bmi_to_lose   = bmi - 22.5
age_factor    = 1 + (age - 25) * 0.008           # older → slower
workout_boost = workout * 0.06                    # more days → faster
diet_boost    = diet_score * 0.08
plan_boost    = plan_score * 0.04
gender_factor = np.where(gender == 1, 1.05, 1.0) # females slightly slower metabolism

weekly_drop = (workout_boost + diet_boost + plan_boost) / age_factor / gender_factor
weeks       = bmi_to_lose / weekly_drop

# Add realistic noise
noise = np.random.normal(0, 1.5, N)
weeks = np.clip(weeks + noise, 4, 120).round(1)   # between 1 month and ~2.3 years

# Build DataFrame
df = pd.DataFrame({
    'bmi':        bmi.round(1),
    'age':        age,
    'gender':     gender,
    'workout':    workout,
    'diet_score': diet_score,
    'plan_score': plan_score,
    'weeks':      weeks
})

print(f"Dataset shape: {df.shape}")
print(df.describe())

# ── Feature / Target split ────────────────────────────────────────────────
X = df[['bmi', 'age', 'gender', 'workout', 'diet_score', 'plan_score']]
y = df['weeks']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ── Train Random Forest ───────────────────────────────────────────────────
model = RandomForestRegressor(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)

# ── Evaluate ──────────────────────────────────────────────────────────────
y_pred = model.predict(X_test)
r2   = r2_score(y_test, y_pred)
mae  = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))

print(f"\n{'='*40}")
print(f"  Model Evaluation (Random Forest)")
print(f"{'='*40}")
print(f"  R² Score : {r2:.4f}")
print(f"  MAE      : {mae:.2f} weeks")
print(f"  RMSE     : {rmse:.2f} weeks")
print(f"{'='*40}\n")

# Feature importance
feat_names = ['BMI', 'Age', 'Gender', 'Workout Days', 'Diet Score', 'Plan Score']
importances = model.feature_importances_
for name, imp in sorted(zip(feat_names, importances), key=lambda x: -x[1]):
    print(f"  {name:<15}: {imp:.4f}")

# ── Save model ────────────────────────────────────────────────────────────
os.makedirs('model', exist_ok=True)
joblib.dump(model, 'model/rf_bmi_predictor.joblib')
print("\n✅ Model saved to model/rf_bmi_predictor.joblib")

# Also save dataset for reference
df.to_csv('model/training_data.csv', index=False)
print("✅ Training data saved to model/training_data.csv")
