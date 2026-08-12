import os
import joblib


# ==========================================
# MODEL PATH
# ==========================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

MODEL_PATH = os.path.join(
    BASE_DIR,
    "complaint_classifier.pkl"
)


# ==========================================
# LOAD MODEL
# ==========================================

print("Loading AI complaint classifier...")


if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        "AI model not found. "
        "Please run: python app/ai/train_model.py"
    )


model = joblib.load(MODEL_PATH)


print("AI model loaded successfully.")


# ==========================================
# PREDICT CATEGORY + CONFIDENCE
# ==========================================

def predict_category(text: str):

    if not text or not text.strip():

        return {
            "category": "Other",
            "confidence": 0.0
        }


    # Predict category
    prediction = model.predict(
        [text]
    )[0]


    # Get confidence
    confidence = 0.0

    try:

        probabilities = model.predict_proba(
            [text]
        )[0]

        confidence = float(
            max(probabilities)
        )

    except Exception:

        confidence = 0.0


    return {
        "category": str(prediction),
        "confidence": round(
            confidence * 100,
            2
        )
    }