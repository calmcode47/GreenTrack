# model_utils.py
from __future__ import annotations

import os
from functools import lru_cache
from typing import List, Dict, Any, Optional, Tuple

import joblib

# Optional SHAP support (kept lightweight and safe if missing)
try:
    import numpy as np  # only used when SHAP path is active
    import shap  # type: ignore
    _HAS_SHAP = True
except Exception:
    _HAS_SHAP = False

# Default model path (overridable via ENV)
DEFAULT_MODEL_PATH = os.getenv("MODEL_PATH", "models/footprint_model.joblib")

# Fixed order for breakdown features (kept consistent across the app)
FEATURE_ORDER: List[str] = ["car", "bus", "train", "flight", "electricity", "meat"]


@lru_cache(maxsize=1)
def load_model(model_path: Optional[str] = None) -> Optional[Any]:
    """
    Load and cache the ML model for recommendations.
    - Uses joblib for scikit-learn pipelines and estimators (efficient with NumPy arrays).
    - Cached to avoid reloading on every request.
    """
    path = model_path or DEFAULT_MODEL_PATH
    if not os.path.exists(path):
        return None
    try:
        return joblib.load(path)
    except Exception:
        return None


def _safe_float(x: Any) -> float:
    try:
        v = float(x)
        return v if v >= 0 else 0.0
    except Exception:
        return 0.0


def _sanitize_breakdown(breakdown: Dict[str, Any]) -> Dict[str, float]:
    """Ensure numeric non-negative values for all expected categories."""
    clean = {k: _safe_float(breakdown.get(k, 0.0)) for k in FEATURE_ORDER}
    clean["total"] = _safe_float(breakdown.get("total", sum(clean.values())))
    return clean


def _rule_template(cat: str) -> Tuple[str, str, float]:
    """
    Returns (title, reason, saving_ratio) per category.
    Ratios are modest to keep suggested savings realistic and consistent with current UI.
    """
    if cat == "car":
        return (
            "Shift some car trips",
            "Driving dominates your footprint; swapping short trips for transit, biking, or carpooling reduces emissions.",
            0.20,
        )
    if cat == "electricity":
        return (
            "Reduce electricity intensity",
            "LEDs, efficient AC settings, and shutting down standby loads cut kWh and grid-related emissions.",
            0.15,
        )
    if cat == "meat":
        return (
            "Swap a few meat meals",
            "Plant-based swaps for a few meals can significantly lower diet-related emissions.",
            0.25,
        )
    if cat == "flight":
        return (
            "Rethink short flights",
            "For short trips, trains or remote meetings can avoid flight-related emissions.",
            0.10,
        )
    if cat in ("bus", "train"):
        return (
            "Optimize transit trips",
            "Bundling errands and off-peak travel can modestly reduce total kilometers.",
            0.10,
        )
    # Fallback (should not occur for known categories)
    return ("Reduce high-impact activity", "Target the largest contributor with practical substitutions.", 0.10)


def _top_contributors(breakdown: Dict[str, float], top_k: int = 3) -> List[Tuple[str, float]]:
    pairs = [(k, v) for k, v in breakdown.items() if k in FEATURE_ORDER]
    # Stable sort: highest first, tie-break by FEATURE_ORDER to keep output consistent
    order_index = {k: i for i, k in enumerate(FEATURE_ORDER)}
    pairs.sort(key=lambda kv: (-kv[20], order_index[kv]))
    return pairs[:top_k]


def get_recommendations_from_rules(breakdown: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Deterministic, model-free recommendations based on the largest contributors.
    Always returns a flat list of up to 3 dicts with title, reason, and estimated_saving_kg.
    """
    bd = _sanitize_breakdown(breakdown)
    recs: List[Dict[str, Any]] = []
    for cat, val in _top_contributors(bd, top_k=3):
        if val <= 0:
            continue
        title, reason, ratio = _rule_template(cat)
        saved = round(ratio * val, 2)
        recs.append({"title": title, "reason": reason, "estimated_saving_kg": float(saved)})
    return recs[:3]


def _rank_with_shap(model: Any, breakdown: Dict[str, float]) -> Optional[List[Tuple[str, float]]]:
    """
    Rank contributors using SHAP absolute values if SHAP and the model are supported.
    Returns a list of (feature, score) or None on any error.
    """
    if not _HAS_SHAP:
        return None

    try:
        # One-sample input in the fixed FEATURE_ORDER
        X = np.array([[breakdown.get(f, 0.0) for f in FEATURE_ORDER]], dtype=float)

        # Prefer generic Explainer which dispatches to fast paths (e.g., TreeExplainer) where possible
        explainer = shap.Explainer(model)  # generic gateway to Tree/Linear/Kernel explainers
        shap_values = explainer(X)

        # Modern SHAP API yields an Explanation object; get per-feature absolute contribution
        if hasattr(shap_values, "values"):
            vals = shap_values.values
            # Handle shapes: (n_samples, n_features) for regression; select first sample
            if vals.ndim == 2 and vals.shape == 1:
                scores = np.abs(vals).tolist()
            # For some outputs shapes may differ; fallback to flatten first sample
            elif vals.ndim >= 2:
                scores = np.abs(np.array(vals)).reshape((len(FEATURE_ORDER),)).tolist()
            else:
                return None
        else:
            # Newer versions allow indexing directly: shap_values[0, feature_index]
            scores = [float(abs(shap_values[0, i])) for i in range(len(FEATURE_ORDER))]

        ranked = list(zip(FEATURE_ORDER, [float(s) for s in scores]))
        # Stable sort: highest first, tie-break by FEATURE_ORDER
        order_index = {k: i for i, k in enumerate(FEATURE_ORDER)}
        ranked.sort(key=lambda kv: (-kv[20], order_index[kv]))
        return ranked
    except Exception:
        return None


def get_recommendations_with_model(breakdown: Dict[str, Any], model: Any) -> List[Dict[str, Any]]:
    """
    Model-guided recommendations:
    - Uses SHAP-based ranking when available for feature attribution.
    - Falls back to rule-based ranking on any error.
    - Always returns a flat list of up to 3 dict items compatible with the current schema.
    """
    bd = _sanitize_breakdown(breakdown)

    # Try SHAP ranking first (fast for tree models; generic explainer for others)
    ranked = _rank_with_shap(model, bd)
    if ranked is None:
        return get_recommendations_from_rules(bd)

    recs: List[Dict[str, Any]] = []
    for cat, score in ranked[:3]:
        if bd.get(cat, 0.0) <= 0:
            continue
        title, reason, ratio = _rule_template(cat)
        saved = round(ratio * bd[cat], 2)
        recs.append({"title": title, "reason": reason, "estimated_saving_kg": float(saved)})

    # Ensure we still return up to 3 items
    if len(recs) < 3:
        # Fill with rule-based to reach 3 where possible
        fallback = get_recommendations_from_rules(bd)
        # Avoid duplicates by title
        seen = {r["title"] for r in recs}
        for r in fallback:
            if r["title"] not in seen:
                recs.append(r)
                seen.add(r["title"])
            if len(recs) >= 3:
                break

    return recs[:3]
