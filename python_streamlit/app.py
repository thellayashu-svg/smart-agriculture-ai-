"""Smart Agriculture AI — Complete Streamlit Web Application (Windows 11).

Run from PowerShell:
    streamlit run app.py
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import streamlit as st
from PIL import Image

from modules import agronomy, database

ROOT = Path(__file__).resolve().parent
CROP_MODEL_PATH = ROOT / "models" / "crop_model.joblib"
CNN_MODEL_PATH = ROOT / "models" / "leaf_cnn.keras"
CLASS_NAMES_PATH = ROOT / "models" / "class_names.json"

st.set_page_config(
    page_title="Smart Agriculture AI",
    page_icon="🌱",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Custom green agriculture CSS theme
st.markdown(
    """
    <style>
        .stApp { background-color: #F6F8F5; color: #14231B; }
        section[data-testid="stSidebar"] { background-color: #FFFFFF; border-right: 1px solid #DCE3D8; }
        .agri-card {
            background: #FFFFFF;
            border: 1px solid #DCE3D8;
            border-radius: 12px;
            padding: 1.25rem;
            margin-bottom: 1rem;
        }
        .agri-title { color: #1B6B46; font-weight: 700; }
        .stButton > button {
            background-color: #1B6B46;
            color: #FFFFFF;
            border-radius: 8px;
            border: none;
            font-weight: 600;
        }
        .stButton > button:hover { background-color: #145336; color: #FFFFFF; }
    </style>
    """,
    unsafe_allow_html=True,
)

database.init_db()

if "farmer" not in st.session_state:
    st.session_state.farmer = None


@st.cache_resource
def load_crop_model():
    if CROP_MODEL_PATH.exists():
        return joblib.load(CROP_MODEL_PATH)
    return None


@st.cache_resource
def load_cnn_model():
    if CNN_MODEL_PATH.exists() and CLASS_NAMES_PATH.exists():
        import tensorflow as tf

        model = tf.keras.models.load_model(CNN_MODEL_PATH)
        classes = json.loads(CLASS_NAMES_PATH.read_text(encoding="utf-8"))
        return model, classes
    return None, []


def render_auth() -> None:
    st.markdown('<h1 class="agri-title">Smart Agriculture AI</h1>', unsafe_allow_html=True)
    st.caption("AI-powered crop planning, plant disease detection, soil testing, smart irrigation, and weather.")

    tab_login, tab_register = st.tabs(["Sign In", "Register Farmer"])

    with tab_login:
        with st.form("login_form"):
            email = st.text_input("Email Address")
            password = st.text_input("Password", type="password")
            submitted = st.form_submit_button("Sign In")
            if submitted:
                farmer = database.authenticate_farmer(email, password)
                if farmer:
                    st.session_state.farmer = farmer
                    st.rerun()
                else:
                    st.error("Invalid email or password.")

    with tab_register:
        with st.form("register_form"):
            name = st.text_input("Full Name")
            email = st.text_input("Email")
            password = st.text_input("Password (min 6 chars)", type="password")
            farm_name = st.text_input("Farm Name", value="My Farm")
            location = st.text_input("City / Town", value="Pune")
            size = st.number_input("Farm Size (acres)", min_value=0.1, value=2.5, step=0.5)
            soil_type = st.selectbox("Primary Soil Type", ["Sandy", "Sandy Loam", "Loam", "Clay Loam", "Clay"], index=2)
            submitted = st.form_submit_button("Create Account")
            if submitted:
                ok, msg = database.register_farmer(name, email, password, farm_name, location, size, soil_type)
                if ok:
                    st.success(msg)
                else:
                    st.error(msg)


def render_dashboard(farmer: dict) -> None:
    st.header(f"Welcome back, {farmer['name']}")
    st.caption(f"{farmer['farm_name']} · {farmer['location']} · {farmer['farm_size_acres']} acres ({farmer['soil_type']})")

    logs = database.fetch_dashboard_logs(farmer["id"])
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Crop Predictions", len(logs["crops"]))
    c2.metric("Leaf Scans", len(logs["diseases"]))
    c3.metric("Soil Tests", len(logs["soils"]))
    c4.metric("Irrigation Plans", len(logs["irrigations"]))

    st.subheader("Recent Crop Predictions")
    if logs["crops"]:
        st.dataframe(pd.DataFrame(logs["crops"])[["top_crop", "confidence", "n", "p", "k", "ph", "created_at"]], use_container_width=True)
    else:
        st.info("No crop predictions yet. Open Crop Recommender in the sidebar.")

    st.subheader("Recent Soil Health Tests")
    if logs["soils"]:
        soil_df = pd.DataFrame(logs["soils"])
        st.bar_chart(soil_df.set_index("field_name")[["n", "p", "k"]])
    else:
        st.info("No soil tests logged yet.")


def render_crop(farmer: dict) -> None:
    st.header("AI Crop Recommendation")
    bundle = load_crop_model()
    if bundle is None:
        st.warning("Trained ML model not found yet. Run `python scripts/train_crop_model.py` in PowerShell first.")
        return

    st.caption(f"Random Forest Model Accuracy: {bundle['accuracy'] * 100:.2f}%")
    with st.form("crop_form"):
        col1, col2 = st.columns(2)
        n = col1.slider("Nitrogen (N) kg/ha", 0, 140, 80)
        p = col1.slider("Phosphorus (P) kg/ha", 5, 145, 48)
        k = col1.slider("Potassium (K) kg/ha", 5, 205, 40)
        ph = col1.slider("Soil pH", 3.5, 9.5, 6.5, 0.1)
        temp = col2.slider("Temperature (°C)", 8.0, 45.0, 24.0, 0.5)
        humidity = col2.slider("Humidity (%)", 14, 100, 78)
        rainfall = col2.slider("Rainfall (mm)", 20, 300, 160)
        run = st.form_submit_button("Recommend Crop")

    if run:
        row = pd.DataFrame([[n, p, k, temp, humidity, ph, rainfall]], columns=bundle["features"])
        probs = bundle["model"].predict_proba(row)[0]
        classes = bundle["model"].classes_
        top_idx = np.argsort(probs)[::-1][:5]
        top_crop = str(classes[top_idx[0]]).title()
        top_conf = float(probs[top_idx[0]] * 100)

        database.save_crop_log(
            farmer["id"],
            {"N": n, "P": p, "K": k, "ph": ph, "temperature": temp, "humidity": humidity, "rainfall": rainfall},
            top_crop,
            top_conf,
        )
        st.success(f"Recommended Crop: **{top_crop}** ({top_conf:.1f}% confidence)")
        chart_df = pd.DataFrame(
            {"Crop": [str(classes[i]).title() for i in top_idx], "Probability (%)": [round(float(probs[i] * 100), 1) for i in top_idx]}
        ).set_index("Crop")
        st.bar_chart(chart_df)


def render_disease(farmer: dict) -> None:
    st.header("Plant Disease Detection (CNN)")
    model, class_names = load_cnn_model()
    uploaded = st.file_uploader("Upload a leaf photo (JPG / PNG)", type=["jpg", "jpeg", "png"])

    if uploaded:
        img = Image.open(uploaded).convert("RGB")
        st.image(img, caption="Uploaded Leaf", width=320)

        if model is None:
            st.warning("CNN model file `models/leaf_cnn.keras` not found yet. Place PlantVillage folders in `data/plant_leaves/` and run `python scripts/train_disease_cnn.py`.")
            return

        if st.button("Detect Disease"):
            arr = np.expand_dims(np.array(img.resize((160, 160)), dtype=np.float32), axis=0)
            preds = model.predict(arr, verbose=0)[0]
            idx = int(np.argmax(preds))
            label = class_names[idx].replace("___", " — ").replace("_", " ")
            conf = float(preds[idx] * 100)
            database.save_disease_log(farmer["id"], uploaded.name, label, conf)
            st.success(f"Prediction: **{label}** ({conf:.1f}% confidence)")


def render_soil(farmer: dict) -> None:
    st.header("Soil Analysis & Fertilizer Planner")
    with st.form("soil_form"):
        field_name = st.text_input("Field / Plot Name", value="North Plot")
        c1, c2 = st.columns(2)
        n = c1.number_input("Nitrogen (kg/ha)", 0.0, 250.0, 52.0)
        p = c1.number_input("Phosphorus (kg/ha)", 0.0, 200.0, 31.0)
        k = c1.number_input("Potassium (kg/ha)", 0.0, 300.0, 48.0)
        ph = c2.number_input("Soil pH", 3.0, 10.0, 5.7, 0.1)
        oc = c2.number_input("Organic Carbon (%)", 0.0, 5.0, 0.62, 0.05)
        ec = c2.number_input("Salinity EC (dS/m)", 0.0, 10.0, 0.42, 0.05)
        moisture = st.slider("Soil Moisture (%)", 0, 100, 35)
        submitted = st.form_submit_button("Analyze Soil")

    if submitted:
        res = agronomy.analyze_soil(n, p, k, ph, oc, ec, moisture)
        database.save_soil_log(
            farmer["id"],
            field_name,
            {"n": n, "p": p, "k": k, "ph": ph, "organic_carbon": oc, "ec": ec, "moisture": moisture},
            res["health_score"],
            res["status_label"],
            res["recommendations"],
        )
        st.metric("Soil Health Score", f"{res['health_score']}/100", res["status_label"])
        if res["amendments"]:
            st.subheader("Recommended Amendments")
            st.table(pd.DataFrame(res["amendments"]))
        for rec in res["recommendations"]:
            st.write(f"- {rec}")


def render_irrigation(farmer: dict) -> None:
    st.header("Smart Irrigation Planner")
    with st.form("irr_form"):
        c1, c2 = st.columns(2)
        crop = c1.selectbox("Crop", list(agronomy.CROP_KC.keys()))
        stage = c1.selectbox("Growth Stage", ["Initial", "Vegetative", "Flowering", "Ripening"], index=2)
        soil = c1.selectbox("Soil Texture", list(agronomy.SOIL_AWC.keys()), index=2)
        method = c1.selectbox("Method", list(agronomy.METHOD_EFF.keys()))
        area = c2.number_input("Field Area (acres)", 0.1, 5000.0, float(farmer["farm_size_acres"]), 0.5)
        temp = c2.number_input("Temperature (°C)", 0.0, 55.0, 29.0)
        hum = c2.number_input("Humidity (%)", 5.0, 100.0, 55.0)
        rain = c2.number_input("Recent Rainfall (mm)", 0.0, 200.0, 0.0)
        submitted = st.form_submit_button("Calculate Water Need")

    if submitted:
        res = agronomy.calculate_irrigation(crop, stage, soil, method, area, temp, hum, rain)
        database.save_irrigation_log(farmer["id"], crop, stage, soil, method, area, res["daily_liters"], res["interval_days"])
        c1, c2, c3 = st.columns(3)
        c1.metric("Daily Water Needed", f"{res['daily_liters']:,} L")
        c2.metric("Watering Interval", "Skip today" if res["interval_days"] == 0 else f"Every {res['interval_days']} day(s)")
        c3.metric("Saved vs. Flood", f"{res['saved_vs_flood']:,} L/day")


def render_weather(farmer: dict) -> None:
    st.header("Weather & Farming Suggestions")
    city = st.text_input("City / Town", value=farmer["location"])
    if st.button("Fetch Live Weather"):
        try:
            data = agronomy.fetch_live_weather(city)
            cur = data["current"]
            st.subheader(f"{data['city']}, {data['country']}")
            c1, c2, c3 = st.columns(3)
            c1.metric("Temperature", f"{cur['temperature_2m']} °C")
            c2.metric("Humidity", f"{cur['relative_humidity_2m']} %")
            c3.metric("Wind", f"{cur['wind_speed_10m']} km/h")
            st.subheader("Farming Advisories")
            for note in data["advisories"]:
                st.write(f"- {note}")
            df = pd.DataFrame(
                {
                    "Date": data["daily"]["time"],
                    "Max °C": data["daily"]["temperature_2m_max"],
                    "Min °C": data["daily"]["temperature_2m_min"],
                    "Rain (mm)": data["daily"]["precipitation_sum"],
                }
            )
            st.dataframe(df, use_container_width=True)
        except Exception as exc:
            st.error(f"Could not load weather: {exc}")


if st.session_state.farmer is None:
    render_auth()
else:
    farmer = st.session_state.farmer
    st.sidebar.title("Smart Agriculture AI")
    st.sidebar.write(f"Farmer: **{farmer['name']}**")
    choice = st.sidebar.radio(
        "Navigate",
        ["Dashboard", "Crop Recommender", "Disease Detection", "Soil Analysis", "Smart Irrigation", "Weather & Advice"],
    )
    if st.sidebar.button("Sign Out"):
        st.session_state.farmer = None
        st.rerun()

    if choice == "Dashboard":
        render_dashboard(farmer)
    elif choice == "Crop Recommender":
        render_crop(farmer)
    elif choice == "Disease Detection":
        render_disease(farmer)
    elif choice == "Soil Analysis":
        render_soil(farmer)
    elif choice == "Smart Irrigation":
        render_irrigation(farmer)
    elif choice == "Weather & Advice":
        render_weather(farmer)
