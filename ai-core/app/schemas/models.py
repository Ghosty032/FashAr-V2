from pydantic import BaseModel, BeforeValidator, Field
from typing import Annotated, Any, List, Literal, Optional

# =========================================================================================
# PHASE 3 - AI CORE SCHEMAS
# These schemas define the EXACT JSON structure the AI must return.
# Using Pydantic alongside Langchain's `with_structured_output` ensures the NVIDIA model
# strictly adheres to this format so the frontend doesn't crash.
# =========================================================================================

def _normalise_score(value: Any) -> Any:
    """
    Round to a whole number and clamp to 0-100.

    The critic is asked for an average of four rubrics, which is usually fractional, and
    pydantic rejects 68.75 for an int field. That used to discard the entire critique. The
    clamp matches the CHECK constraint on wardrobe_history.style_score. Anything that is not
    a number is passed through for pydantic to reject as usual.
    """
    try:
        return max(0, min(100, round(float(value))))
    except (TypeError, ValueError, OverflowError):
        return value


Score = Annotated[int, BeforeValidator(_normalise_score)]


class DetectedItem(BaseModel):
    garment_type: str = Field(description="e.g., 'jeans', 't-shirt', 'blazer', 'sneakers'")
    color: str = Field(description="Primary color of the item, e.g., 'navy blue', 'white'")
    texture_or_fabric: str = Field(description="Visual texture or fabric type, e.g., 'denim', 'cotton', 'leather'")
    fit: str = Field(description="How the item fits, e.g., 'slim', 'oversized', 'regular'")
    confidence_score: float = Field(description="AI confidence score between 0.0 and 1.0")

class ColorPalette(BaseModel):
    hex_code: str = Field(description="Hexadecimal color string, e.g., '#0F172A'")
    name: str = Field(description="Human readable name of the color")
    harmony_role: Literal["dominant", "secondary", "accent"] = Field(description="The role this color plays in the entire outfit's color harmony")

class ScoreBreakdown(BaseModel):
    color_cohesion: Score = Field(description="Score from 1-100 on how well the colors work together")
    occasion_appropriateness: Score = Field(description="Score from 1-100 on how well it fits the given occasion")
    silhouette_and_fit: Score = Field(description="Score from 1-100 on the proportions and fit")
    completeness: Score = Field(description="Score from 1-100 on whether the outfit feels 'finished' or if it's missing something")

class CritiqueResult(BaseModel):
    """The final structured output from the Critic node."""
    style_score: Score = Field(description="Final overall style score from 1-100")
    score_breakdown: ScoreBreakdown
    narrative_critique: str = Field(description="A 2-4 sentence constructive, sophisticated fashion critique written in an objective, elevated tone.")
    gap_type: Literal["structure", "footwear", "texture", "accessory", "color", "none"] = Field(description="The primary missing element holding the outfit back. Output 'none' if perfect.")
    gap_query: str = Field(
        default="",
        description=(
            "A short description of the specific missing piece, phrased like a product "
            "listing rather than a filter, e.g. 'structured navy wool blazer with natural "
            "shoulder for smart-casual layering'. This is the text used to search the "
            "product catalog, so describe the garment, not the problem. Empty if gap_type "
            "is 'none'."
        ),
    )

class ScanResult(BaseModel):
    """The structured output from the Vision/Scan node."""
    detected_items: List[DetectedItem]
    color_palette: List[ColorPalette]

class RecommendedProduct(BaseModel):
    """A single product recommendation from Pinecone RAG."""
    product_id: str
    title: str
    brand: str
    description: str
    gap_type: List[str]
    color_family: List[str]
    buy_link: str
    rating_score: float
    rating_count: int
    relevance_score: float

class WeatherInfo(BaseModel):
    """Live weather data returned to the frontend for display."""
    temp_c: float
    condition: str
    description: str
    city: str
    weather_note: str = ""

class FinalAnalysis(BaseModel):
    """Combined object to return to the frontend via FastAPI"""
    detected_items: List[DetectedItem]
    color_palette: List[ColorPalette]
    style_score: int
    score_breakdown: ScoreBreakdown
    narrative_critique: str
    gap_type: str
    recommended_products: List[RecommendedProduct] = []
    weather: Optional[WeatherInfo] = None

