# ============================================================
# app.py — IronFlow ML Flask Microservice
# POST /predict → predicted weeks to healthy BMI
# Port: 5001
# ============================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib, os, numpy as np

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:5000"])  # allow React + Express

# ── Load trained model ────────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model', 'rf_bmi_predictor.joblib')

try:
    model = joblib.load(MODEL_PATH)
    print("✅ ML model loaded successfully")
except FileNotFoundError:
    model = None
    print("⚠️  Model not found. Run train.py first: python train.py")

# ── Encoding maps ─────────────────────────────────────────────────────────
GENDER_MAP    = {'male': 0, 'female': 1, 'other': 0}
DIET_MAP      = {'poor': 1, 'moderate': 2, 'strict': 3}
PLAN_MAP      = {'basic': 1, 'standard': 1, 'premium': 2, 'elite': 3}

TARGET_BMI = 22.5

def get_bmi_category(bmi):
    if bmi < 18.5: return "Underweight"
    if bmi < 25.0: return "Normal"
    if bmi < 30.0: return "Overweight"
    return "Obese"

def get_tip(workout_days, diet_type, bmi, predicted_weeks):
    """Generate contextual recommendation based on inputs."""
    tips = []
    if workout_days < 4:
        tips.append("Increase workout frequency to 4-5 days/week to accelerate results.")
    if diet_type == 'poor':
        tips.append("Switch to a moderate-calorie deficit diet for faster BMI reduction.")
    elif diet_type == 'moderate':
        tips.append("A strict, protein-rich diet can cut your timeline by ~30%.")
    if bmi > 35:
        tips.append("Consider consulting a nutritionist for a personalised plan.")
    if predicted_weeks > 52:
        tips.append("Stay consistent — long journeys need steady pacing, not sprints.")
    if not tips:
        tips.append("Great inputs! Keep up your current routine and stay hydrated.")
    return " ".join(tips)

# ── /predict endpoint ─────────────────────────────────────────────────────
@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        return jsonify({"error": "Model not loaded. Run python train.py first."}), 503

    data = request.get_json(force=True)

    # Validate required fields
    required = ['current_bmi', 'age', 'gender', 'workout_days_per_week', 'diet_type', 'plan_type']
    missing  = [f for f in required if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 400

    try:
        current_bmi  = float(data['current_bmi'])
        age          = int(data['age'])
        gender_enc   = GENDER_MAP.get(data['gender'].lower(), 0)
        workout_days = int(data['workout_days_per_week'])
        diet_score   = DIET_MAP.get(data['diet_type'].lower(), 2)
        plan_score   = PLAN_MAP.get(data['plan_type'].lower(), 2)
    except (ValueError, TypeError) as e:
        return jsonify({"error": f"Invalid input: {str(e)}"}), 400

    # Guard: if already healthy BMI
    if current_bmi <= TARGET_BMI:
        return jsonify({
            "predicted_weeks":        0,
            "predicted_months":       0.0,
            "confidence_score":       1.0,
            "current_bmi_category":   get_bmi_category(current_bmi),
            "target_bmi":             TARGET_BMI,
            "weekly_bmi_drop_estimate": 0.0,
            "recommendation":         "Your BMI is already in the healthy range. Maintain with regular exercise!"
        })

    # Build feature vector
    X = np.array([[current_bmi, age, gender_enc, workout_days, diet_score, plan_score]])

    # Predict using the Random Forest
    predicted_weeks = float(model.predict(X)[0])
    predicted_weeks = max(4, round(predicted_weeks, 1))

    # Confidence: use mean tree variance (lower variance = higher confidence)
    tree_preds      = np.array([tree.predict(X)[0] for tree in model.estimators_])
    std_dev         = float(np.std(tree_preds))
    confidence      = round(max(0.5, min(0.99, 1.0 - (std_dev / predicted_weeks))), 2)

    # Weekly BMI drop estimate
    bmi_to_lose          = current_bmi - TARGET_BMI
    weekly_bmi_drop      = round(bmi_to_lose / predicted_weeks, 3)
    predicted_months     = round(predicted_weeks / 4.33, 1)

    recommendation = get_tip(workout_days, data['diet_type'].lower(), current_bmi, predicted_weeks)

    return jsonify({
        "predicted_weeks":          round(predicted_weeks),
        "predicted_months":         predicted_months,
        "confidence_score":         confidence,
        "current_bmi_category":     get_bmi_category(current_bmi),
        "target_bmi":               TARGET_BMI,
        "weekly_bmi_drop_estimate": weekly_bmi_drop,
        "recommendation":           recommendation
    })

# ── /health endpoint ──────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "model_loaded": model is not None, "service": "IronFlow ML"})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)
