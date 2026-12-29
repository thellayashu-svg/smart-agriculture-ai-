# Smart Agriculture AI (Python & Streamlit — Windows 11)

A beginner-friendly smart farming web application built with **Python, Streamlit, Scikit-learn, TensorFlow, Pandas, NumPy, SQLite, HTML, and CSS**.

## Features Included
1. **Farmer Registration & Login** — Salted PBKDF2 password hashing stored safely in SQLite3.
2. **AI Crop Recommendation** — Trains a Scikit-learn `RandomForestClassifier` on 22 crops using N, P, K, pH, temperature, humidity, and rainfall.
3. **Plant Disease Detection (CNN)** — Upload a leaf photo and classify with a TensorFlow/Keras CNN model (`scripts/train_disease_cnn.py`).
4. **Soil Analysis** — Evaluates NPK, pH, organic carbon, EC salinity, and moisture with fertilizer dosages per acre and hectare.
5. **Smart Irrigation** — FAO-56 inspired evapotranspiration (`ETc`) planner with drip vs. flood water savings.
6. **Live Weather & Farming Suggestions** — Free Open-Meteo API with 7-day forecast (no API key required).
7. **Farmer Dashboard** — Overview metrics, soil trends, and saved history tables.

## Step-by-Step Windows 11 Setup

Open **PowerShell** inside the `python_streamlit` folder:

```powershell
# 1. Create a virtual environment
python -m venv .venv

# 2. Activate it
.venv\Scripts\Activate.ps1

# 3. Install dependencies
pip install -r requirements.txt

# 4. Train the crop recommendation ML model
python scripts/train_crop_model.py

# 5. (Optional) Train the CNN leaf disease model
# Place PlantVillage class folders inside data/plant_leaves/ first
python scripts/train_disease_cnn.py

# 6. Start the web app
streamlit run app.py
```

Your browser will open automatically at `http://localhost:8501`.

## Project Structure
```text
python_streamlit/
├── app.py                        # Main Streamlit application + green CSS theme
├── requirements.txt              # Python packages for Windows 11
├── .gitignore                    # Protects secrets, DB files, and caches
├── README.md                     # This guide
├── modules/
│   ├── __init__.py
│   ├── database.py               # SQLite auth & record storage
│   └── agronomy.py               # Soil, irrigation, and weather logic
└── scripts/
    ├── train_crop_model.py       # Scikit-learn RandomForest trainer
    └── train_disease_cnn.py      # TensorFlow/Keras CNN trainer
```
