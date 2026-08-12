import os
import pandas as pd

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

import joblib


# ==========================================
# PATHS
# ==========================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

DATASET_PATH = os.path.join(
    BASE_DIR,
    "complaints.csv"
)

MODEL_PATH = os.path.join(
    BASE_DIR,
    "complaint_classifier.pkl"
)


# ==========================================
# LOAD DATASET
# ==========================================

print("Loading complaint dataset...")

data = pd.read_csv(
    DATASET_PATH
)


print(
    f"Loaded {len(data)} complaints"
)


# ==========================================
# INPUT / OUTPUT
# ==========================================

X = data["text"]

y = data["category"]


# ==========================================
# CREATE AI PIPELINE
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
            max_iter=1000
        )
    )

])


# ==========================================
# TRAIN
# ==========================================

print("Training AI model...")

model.fit(
    X,
    y
)


print(
    "Training completed successfully."
)


# ==========================================
# SAVE MODEL
# ==========================================

joblib.dump(
    model,
    MODEL_PATH
)


print(
    f"Model saved to: {MODEL_PATH}"
)