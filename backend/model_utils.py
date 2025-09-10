# model_utils.py
from __future__ import annotations
from typing import List, Dict, Any, Optional, Tuple
import os
import joblib

# Optional SHAP support
try:
    import shap  # type: ignore
    _HAS_SHAP = True
except Exception:
    _HAS_SHAP = False

MODEL_PATH = os.getenv("MODEL_PATH", "models/footprint_model.joblib")

def load_model() -> Optional[Any]:
    if os.path.exists(MODEL_PATH):
        try:
            return joblib.load(MODEL_PATH)
        except Exception:
            return None
    return None

def _top_contributors(breakdown: Dict[str, float], top_k: int = 3) -> List[Tuple[str, float]]:
    items = [(k, v) for k, v in breakdown.items() if k != "total"]
    items.sort(key=lambda x: x[1], reverse=True)
    return items[:top_k]

def get_recommendations_from_rules(breakdown: Dict[str, float]) -> List[Dict[str, Any]]:
    recs: List[Dict[str, Any]] = []
    for k, v in _top_contributors(breakdown, top_k=3):
        if v <= 0:
            continue
        if k == "car":
            saved = round(0.2 * v, 2)
            recs.append({
                "title": "Shift some car trips",
                "reason": "Driving is a leading contributor; replacing short trips with transit, biking, or carpooling reduces emissions.",
                "estimated_saving_kg": float(saved)
            })
        elif k == "electricity":
            saved = round(0.15 * v, 2)
            recs.append({
                "title": "Reduce electricity intensity",
                "reason": "LEDs, efficient AC settings, and standby shutdowns reduce kWh and cut grid-related emissions.",
                "estimated_saving_kg": float(saved)
            })
        elif k == "meat":
            saved = round(0.25 * v, 2)
            recs.append({
                "title": "Swap a few meat meals",
                "reason": "Plant-based swaps for a few meals can significantly lower diet-related emissions.",
                "estimated_saving_kg": float(saved)
            })
        elif k == "flight":
            saved = round(0.1 * v, 2)
            recs.append({
                "title": "Consider train/video for short flights",
                "reason": "For short trips, trains or remote meetings can avoid flight-related emissions.",
                "estimated_saving_kg": float(saved)
            })
        elif k == "bus" or k == "train":
            saved = round(0.1 * v, 2)
            recs.append({
                "title": "Optimize transit trips",
                "reason": "Bundling errands and off-peak travel can modestly reduce total kilometers.",
                "estimated_saving_kg": float(saved)
            })
    return recs[:3]

def get_recommendations_with_model(breakdown: Dict[str, float], model: Any) -> List[Dict[str, Any]]:
    # Expect features in a stable order
    feature_order = ["car", "bus", "train", "flight", "electricity", "meat"]
    X = [[breakdown.get(f, 0.0) for f in feature_order]]

    # Predict potential savings or prioritize contributors
    try:
        pred = model.predict(X)  # not used directly here; serves as example
    except Exception:
        return get_recommendations_from_rules(breakdown)

    explanations: Optional[List[float]] = None
    if _HAS_SHAP:
        try:
            explainer = shap.Explainer(model)
            shap_values = explainer(X)
            # Aggregate absolute contribution per feature if available
            if hasattr(shap_values, "values"):
                vals = shap_values.values
                explanations = [float(abs(v)) for v in vals]
        except Exception:
            explanations = None

    # Build a priority list based on SHAP or fallback to breakdown magnitude
    pairs: List[Tuple[str, float]] = []
    for i, f in enumerate(feature_order):
        score = explanations[i] if explanations else breakdown.get(f, 0.0)
        pairs.append((f, float(score)))
    pairs.sort(key=lambda x: x[1], reverse=True)

    recs: List[Dict[str, Any]] = []
    for f, score in pairs[:3]:
        # Reuse rule templates but magnitude from breakdown
        tmp = get_recommendations_from_rules({**breakdown, "only": f})
        if tmp:
            recs.append(tmp)
    if not recs:
        recs = get_recommendations_from_rules(breakdown)
    return recs[:3]
