import os
import joblib
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline


# ==========================================
# PATHS
# ==========================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

DATASET_PATH = os.path.join(
    BASE_DIR,
    "priority.csv"
)

MODEL_PATH = os.path.join(
    BASE_DIR,
    "priority_classifier.pkl"
)


# ==========================================
# LOAD DATASET
# ==========================================

print("Loading priority dataset...")

data = pd.read_csv(
    DATASET_PATH
)

print(
    f"Loaded {len(data)} priority examples"
)


# ==========================================
# DATA
# ==========================================

X = data["text"]

y = data["priority"]


# ==========================================
# MODEL
# ==========================================

model = Pipeline([

    (
        "tfidf",

        TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            max_features=5000
        )
    ),

    (
        "classifier",

        LogisticRegression(
            max_iter=2000
        )
    )

])


# ==========================================
# TRAIN
# ==========================================

print("Training priority model...")

model.fit(
    X,
    y
)


print(
    "Priority model trained successfully."
)


# ==========================================
# SAVE
# ==========================================

joblib.dump(
    model,
    MODEL_PATH
)


print(
    f"Priority model saved to:\n{MODEL_PATH}"
)