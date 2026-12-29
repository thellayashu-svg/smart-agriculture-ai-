"""Train a Scikit-learn RandomForest crop recommendation model.

Usage (Windows 11 PowerShell):
    python scripts/train_crop_model.py

If data/Crop_recommendation.csv exists (from Kaggle), the script trains on it.
Otherwise it generates a realistic 2,200-row dataset from standard 22-crop
agronomic parameter ranges so you can run and test immediately.
"""

from __future__ import annotations

from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "Crop_recommendation.csv"
MODELS_DIR = ROOT / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

CROP_RANGES = {
    "rice": (80, 12, 48, 8, 40, 4, 23.7, 2.2, 82.3, 2.6, 6.4, 0.7, 236, 35),
    "maize": (78, 12, 48, 8, 20, 3, 22.4, 2.7, 65.1, 5.5, 6.2, 0.4, 85, 16),
    "chickpea": (40, 11, 68, 7, 80, 4, 18.9, 1.5, 16.9, 2.2, 7.3, 0.8, 80, 8),
    "kidneybeans": (21, 11, 68, 7, 20, 3, 20.1, 2.6, 21.6, 2.4, 5.7, 0.25, 106, 25),
    "pigeonpeas": (21, 11, 68, 7, 20, 3, 27.7, 5.5, 48.1, 11.0, 5.8, 0.8, 149, 32),
    "mothbeans": (21, 11, 48, 7, 20, 3, 28.2, 2.3, 53.2, 7.0, 6.8, 1.4, 51, 14),
    "mungbean": (21, 11, 47, 7, 20, 3, 28.5, 1.0, 85.5, 3.0, 6.7, 0.3, 48, 8),
    "blackgram": (40, 12, 67, 7, 19, 3, 29.9, 2.7, 65.1, 3.5, 7.1, 0.4, 68, 7),
    "lentil": (19, 12, 68, 7, 19, 3, 24.5, 3.3, 64.8, 3.2, 6.9, 0.5, 46, 6),
    "pomegranate": (19, 11, 19, 7, 40, 4, 21.8, 2.3, 90.1, 3.2, 6.4, 0.5, 108, 6),
    "banana": (100, 12, 82, 8, 50, 4, 27.4, 1.5, 80.4, 3.2, 6.0, 0.3, 105, 9),
    "mango": (20, 12, 27, 7, 30, 3, 31.2, 2.6, 50.2, 3.2, 5.8, 0.6, 95, 5),
    "grapes": (23, 12, 133, 8, 200, 4, 23.8, 9.0, 81.9, 2.0, 6.0, 0.3, 70, 4),
    "watermelon": (99, 12, 17, 7, 50, 3, 25.6, 1.0, 85.2, 3.0, 6.5, 0.3, 51, 7),
    "muskmelon": (100, 12, 18, 7, 50, 3, 28.7, 0.9, 92.3, 1.7, 6.4, 0.25, 25, 3),
    "apple": (21, 12, 134, 8, 200, 4, 22.6, 1.2, 92.3, 1.7, 5.9, 0.3, 113, 8),
    "orange": (20, 12, 17, 7, 10, 3, 22.8, 7.0, 92.2, 1.7, 7.0, 0.5, 110, 6),
    "papaya": (50, 11, 59, 7, 50, 3, 33.7, 6.2, 92.4, 1.6, 6.7, 0.25, 143, 55),
    "coconut": (22, 12, 17, 7, 31, 3, 27.4, 1.5, 94.8, 3.0, 6.0, 0.3, 175, 29),
    "cotton": (118, 12, 46, 8, 20, 3, 24.0, 1.2, 79.8, 3.2, 6.9, 0.6, 80, 11),
    "jute": (78, 12, 47, 7, 40, 3, 25.0, 1.2, 79.6, 5.5, 6.7, 0.4, 175, 16),
    "coffee": (101, 12, 29, 8, 30, 3, 25.5, 1.5, 58.9, 6.0, 6.8, 0.4, 158, 26),
}


def build_dataset(samples_per_crop: int = 100) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    rows = []
    for crop, params in CROP_RANGES.items():
        n_m, n_s, p_m, p_s, k_m, k_s, t_m, t_s, h_m, h_s, ph_m, ph_s, r_m, r_s = params
        for _ in range(samples_per_crop):
            rows.append(
                {
                    "N": float(np.clip(rng.normal(n_m, n_s), 0, 140)),
                    "P": float(np.clip(rng.normal(p_m, p_s), 5, 145)),
                    "K": float(np.clip(rng.normal(k_m, k_s), 5, 205)),
                    "temperature": float(np.clip(rng.normal(t_m, t_s), 8, 45)),
                    "humidity": float(np.clip(rng.normal(h_m, h_s), 14, 100)),
                    "ph": float(np.clip(rng.normal(ph_m, ph_s), 3.5, 9.5)),
                    "rainfall": float(np.clip(rng.normal(r_m, r_s), 20, 300)),
                    "label": crop,
                }
            )
    return pd.DataFrame(rows)


def main() -> None:
    if DATA_PATH.exists():
        print(f"Loading dataset from {DATA_PATH} ...")
        df = pd.read_csv(DATA_PATH)
    else:
        DATA_PATH.parent.mkdir(parents=True, exist_ok=True)
        print("Crop_recommendation.csv not found. Generating 2,200 agronomic rows...")
        df = build_dataset(100)
        df.to_csv(DATA_PATH, index=False)

    features = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
    X = df[features]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=None,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)
    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print(f"Test Accuracy: {acc * 100:.2f}%")
    print(classification_report(y_test, preds))

    out_path = MODELS_DIR / "crop_model.joblib"
    joblib.dump({"model": model, "features": features, "accuracy": acc}, out_path)
    print(f"Saved trained model to {out_path}")


if __name__ == "__main__":
    main()
