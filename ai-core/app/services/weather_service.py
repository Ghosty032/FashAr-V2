"""
FASHR V2 — Weather Service (Phase 5)
Fetches live weather from OpenWeatherMap and applies PRD §5.5 suppression rules.
"""

import httpx

# All configuration comes from app.config — see the note in pinecone_service.py. The
# load_dotenv call this replaced pointed at `ai-core/frontend/.env.local`, which does not
# exist; it only worked because app.config had already populated os.environ.
from app.config import OPENWEATHER_KEY
OPENWEATHER_URL = "https://api.openweathermap.org/data/2.5/weather"


def weather_rules(temp_c: float, condition: str, city: str) -> dict:
    """
    PRD §5.5 — how the weather changes retrieval.

    suppressed_gap_types: gaps not worth filling in this weather
    boosted_gap_types:    what to recommend instead, when the critic's gap is suppressed
    search_hint:          appended to the catalog search text, so weather-appropriate pieces
                          rank higher within whichever gap is being filled. A hint rather
                          than a gap swap: someone missing a belt still needs a belt when it
                          is cold.
    """
    suppressed_gap_types: list[str] = []
    boosted_gap_types: list[str] = []
    hints: list[str] = []
    notes: list[str] = []

    if temp_c > 28:
        suppressed_gap_types.append("structure")
        notes.append(f"It's {temp_c:.0f}°C in {city} — heavy layers like jackets and coats filtered out.")
    elif temp_c < 10:
        hints.append("warm and insulating for cold weather")
        notes.append(f"It's {temp_c:.0f}°C in {city} — warmer pieces prioritized.")

    if condition in ("rain", "drizzle", "thunderstorm"):
        boosted_gap_types.append("footwear")
        hints.append("water-resistant for rain")
        notes.append("Rain detected — water-resistant pieces prioritized.")

    return {
        "suppressed_gap_types": suppressed_gap_types,
        "boosted_gap_types": boosted_gap_types,
        "search_hint": ", ".join(hints),
        "weather_note": " ".join(notes),
    }


async def get_weather(lat: float, lon: float) -> dict:
    """
    Fetch current weather for the given coordinates.
    Returns a structured dict with temp, condition, suppression rules, etc.
    """
    if not OPENWEATHER_KEY:
        print("[WEATHER] No OPENWEATHER_KEY found, skipping weather.")
        return {}

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(OPENWEATHER_URL, params={
                "lat": lat,
                "lon": lon,
                "appid": OPENWEATHER_KEY,
                "units": "metric",  # Celsius
            })
            resp.raise_for_status()
            data = resp.json()

        temp_c = data["main"]["temp"]
        # Weather condition group (Rain, Snow, Clear, Clouds, etc.)
        condition = data["weather"][0]["main"].lower() if data.get("weather") else "clear"
        description = data["weather"][0]["description"] if data.get("weather") else ""
        city = data.get("name", "Unknown")

        rules = weather_rules(temp_c, condition, city)
        result = {
            "temp_c": round(temp_c, 1),
            "condition": condition,
            "description": description,
            "city": city,
            **rules,
        }

        print(f"[WEATHER] {city}: {temp_c:.1f}°C, {condition} — suppressions={rules['suppressed_gap_types']}, hint={rules['search_hint']!r}")
        return result

    except Exception as e:
        print(f"[WEATHER] Error fetching weather: {e}")
        return {}
