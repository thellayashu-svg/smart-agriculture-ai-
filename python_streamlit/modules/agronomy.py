"""Agronomic calculations (soil, irrigation, live weather) for Smart Agriculture AI."""

from __future__ import annotations

from typing import Any

import requests


def analyze_soil(
    n: float, p: float, k: float, ph: float, organic_carbon: float, ec: float, moisture: float
) -> dict[str, Any]:
    """Score soil fertility and suggest fertilizer/lime dosages."""
    score = 100.0
    recs: list[str] = []
    amendments: list[dict[str, Any]] = []

    if n < 70:
        score -= 16 if n < 40 else 8
        urea_ha = round((85 - n) / 0.46)
        amendments.append({"Input": "Urea (46% N)", "kg/acre": round(urea_ha / 2.47), "kg/ha": urea_ha})
        recs.append("Nitrogen is low. Apply Urea in 2–3 split doses to reduce leaching loss.")
    if p < 35:
        score -= 16 if p < 20 else 8
        dap_ha = round((45 - p) / 0.46)
        amendments.append({"Input": "DAP (18-46-0)", "kg/acre": round(dap_ha / 2.47), "kg/ha": dap_ha})
        recs.append("Phosphorus is low. Place DAP near the root zone at sowing.")
    if k < 40:
        score -= 16 if k < 22 else 8
        mop_ha = round((55 - k) / 0.60)
        amendments.append({"Input": "MOP Potash (0-0-60)", "kg/acre": round(mop_ha / 2.47), "kg/ha": mop_ha})
        recs.append("Potassium is low. Potash improves stem strength and fruit quality.")
    if ph < 5.8:
        score -= 16 if ph < 5.2 else 8
        lime_acre = round((6.3 - ph) * 280)
        amendments.append({"Input": "Agricultural Lime", "kg/acre": lime_acre, "kg/ha": round(lime_acre * 2.47)})
        recs.append(f"Soil is acidic (pH {ph:.1f}). Apply agricultural lime 3 weeks before sowing.")
    elif ph > 7.8:
        score -= 10
        gyp_acre = round((ph - 7.3) * 220)
        amendments.append({"Input": "Agricultural Gypsum", "kg/acre": gyp_acre, "kg/ha": round(gyp_acre * 2.47)})
        recs.append(f"Soil is alkaline (pH {ph:.1f}). Apply gypsum and organic compost.")
    if organic_carbon < 0.75:
        score -= 8
        amendments.append({"Input": "Compost / FYM", "kg/acre": 1800, "kg/ha": 4500})
        recs.append("Organic carbon is below 0.75%. Add compost or grow a legume cover crop.")
    if ec > 1.5:
        score -= 12
        recs.append(f"Elevated salinity (EC {ec:.2f} dS/m). Improve drainage and flush with fresh water.")
    if moisture < 28:
        score -= 8
        recs.append("Soil is dry. Pre-irrigate and apply mulch to retain moisture.")

    health_score = max(18, min(98, round(score)))
    if health_score >= 86:
        status = "Optimal"
    elif health_score >= 70:
        status = "Good"
    elif health_score >= 50:
        status = "Needs Attention"
    else:
        status = "Critical"

    if not recs:
        recs.append("All major soil readings are balanced. Maintain with seasonal organic compost.")

    return {
        "health_score": health_score,
        "status_label": status,
        "amendments": amendments,
        "recommendations": recs,
    }


CROP_KC = {
    "Tomato": {"Initial": 0.55, "Vegetative": 0.80, "Flowering": 1.15, "Ripening": 0.85},
    "Rice": {"Initial": 1.05, "Vegetative": 1.15, "Flowering": 1.25, "Ripening": 0.90},
    "Wheat": {"Initial": 0.35, "Vegetative": 0.75, "Flowering": 1.15, "Ripening": 0.45},
    "Maize": {"Initial": 0.40, "Vegetative": 0.80, "Flowering": 1.20, "Ripening": 0.60},
    "Cotton": {"Initial": 0.35, "Vegetative": 0.75, "Flowering": 1.18, "Ripening": 0.65},
    "Potato": {"Initial": 0.50, "Vegetative": 0.80, "Flowering": 1.15, "Ripening": 0.75},
}

SOIL_AWC = {"Sandy": (22, 0.65), "Sandy Loam": (32, 0.85), "Loam": (44, 1.05), "Clay Loam": (52, 1.20), "Clay": (60, 1.35)}
METHOD_EFF = {"Drip": 0.90, "Sprinkler": 0.75, "Furrow / Flood": 0.55}


def calculate_irrigation(
    crop: str, stage: str, soil: str, method: str, area_acres: float, temp_c: float, humidity: float, rainfall_mm: float
) -> dict[str, Any]:
    kc = CROP_KC.get(crop, CROP_KC["Tomato"])[stage]
    awc, factor = SOIL_AWC[soil]
    eff = METHOD_EFF[method]

    vpd_boost = max(0.65, min(1.45, 1 + (55 - humidity) / 140))
    et0 = max(1.8, (0.18 * temp_c + 0.9) * vpd_boost)
    etc = et0 * kc
    eff_rain = rainfall_mm * 0.75
    net_mm = max(0.0, etc - eff_rain)
    gross_mm = net_mm / eff
    daily_liters = round(gross_mm * 4046.86 * area_acres)
    flood_liters = round((net_mm / 0.55) * 4046.86 * area_acres)
    interval_days = 0 if net_mm <= 0.2 else max(1, min(10, round(((awc * 0.5) / max(etc, 1.0)) * factor)))

    return {
        "et0": round(et0, 2),
        "etc": round(etc, 2),
        "kc": kc,
        "daily_liters": daily_liters,
        "saved_vs_flood": max(0, flood_liters - daily_liters),
        "interval_days": interval_days,
        "efficiency_pct": round(eff * 100),
    }


def fetch_live_weather(city: str) -> dict[str, Any]:
    """Fetch free live weather from Open-Meteo (no API key needed)."""
    geo = requests.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        params={"name": city, "count": 1, "language": "en", "format": "json"},
        timeout=8,
    )
    geo.raise_for_status()
    results = geo.json().get("results") or []
    if not results:
        raise ValueError(f"Could not find location '{city}'.")
    place = results[0]

    wx = requests.get(
        "https://api.open-meteo.com/v1/forecast",
        params={
            "latitude": place["latitude"],
            "longitude": place["longitude"],
            "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation",
            "daily": "temperature_2m_max,temperature_2m_min,precipitation_sum",
            "timezone": "auto",
            "forecast_days": 7,
        },
        timeout=8,
    )
    wx.raise_for_status()
    payload = wx.json()
    current = payload["current"]
    daily = payload["daily"]
    next3_rain = sum(daily["precipitation_sum"][:3])

    advisories: list[str] = []
    if next3_rain >= 18:
        advisories.append(f"Heavy rain ({next3_rain:.1f} mm) expected in 3 days. Pause irrigation and urea top-dressing.")
    else:
        advisories.append("Normal irrigation schedule recommended. Water early morning (6:00–8:30 AM).")
    if current["wind_speed_10m"] > 18:
        advisories.append("High wind speed: hold foliar spraying to prevent drift.")
    else:
        advisories.append("Calm wind conditions: good window for foliar micronutrients or bio-fungicide sprays.")
    if current["relative_humidity_2m"] >= 80:
        advisories.append("High humidity raises fungal blight risk. Inspect lower leaves closely.")

    return {
        "city": place["name"],
        "country": place.get("country", ""),
        "current": current,
        "daily": daily,
        "advisories": advisories,
    }
