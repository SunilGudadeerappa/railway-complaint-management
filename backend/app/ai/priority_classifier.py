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
    "priority_classifier.pkl"
)


# ==========================================
# LOAD MODEL
# ==========================================

print(
    "Loading AI priority classifier..."
)


if not os.path.exists(MODEL_PATH):

    raise FileNotFoundError(
        "Priority model not found. "
        "Run priority_model.py first."
    )


model = joblib.load(
    MODEL_PATH
)


print(
    "AI priority classifier loaded."
)


# ==========================================
# PREDICT PRIORITY
# ==========================================

def predict_priority(text: str):

    if not text or not text.strip():

        return {
            "priority": "medium",
            "confidence": 0.0
        }


    prediction = model.predict(
        [text]
    )[0]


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
        "priority": str(
            prediction
        ),

        "confidence": round(
            confidence * 100,
            2
        )
    }