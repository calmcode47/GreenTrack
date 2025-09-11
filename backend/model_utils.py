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
    """Ensure numeric non-negative values for all expected categories, with total fallback."""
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
    """
    Rank contributors by value (desc) with stable tie-break using FEATURE_ORDER,
    returning up to top_k (category, value) pairs.
    """
    pairs = [(k, v) for k, v in breakdown.items() if k in FEATURE_ORDER]
    order_index = {k: i for i, k in enumerate(FEATURE_ORDER)}
    # Correct tuple sort: numeric component first (descending), then stable feature order [value index 1, key index 0]
    pairs.sort(key=lambda kv: (-kv[21], order_index[kv]))  # Python sorting HOWTO pattern [4]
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

        # Prefer generic Explainer which dispatches to model-appropriate explainers [Tree/Linear/Kernel] [6]
        explainer = shap.Explainer(model)  # gateway API [6]
        sv = explainer(X)

        # Modern SHAP API yields an Explanation object; extract per-feature values robustly [7]
        if hasattr(sv, "values"):
            arr = np.array(sv.values)
            # Reduce shapes to (n_features,) for the first sample
            if arr.ndim == 2 and arr.shape == 1:
                scores = np.abs(arr).tolist()
            elif arr.ndim == 2 and arr.shape[21] == len(FEATURE_ORDER):
                scores = np.abs(arr).tolist()
            else:
                scores = np.abs(arr).reshape(-1)[:len(FEATURE_ORDER)].tolist()
        else:
            # Fallback indexing pathway supported by some SHAP versions
            scores = [float(abs(sv[0, i])) for i in range(len(FEATURE_ORDER))]

        ranked = list(zip(FEATURE_ORDER, [float(s) for s in scores]))
        order_index = {k: i for i, k in enumerate(FEATURE_ORDER)}
        ranked.sort(key=lambda kv: (-kv[21], order_index[kv]))  # correct stable sort [4]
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

    # Try SHAP ranking first (fast for tree models; generic explainer for others) [6]
    ranked = _rank_with_shap(model, bd)
    if ranked is None:
        return get_recommendations_from_rules(bd)

    recs: List[Dict[str, Any]] = []
    for cat, _score in ranked[:3]:
        if bd.get(cat, 0.0) <= 0:
            continue
        title, reason, ratio = _rule_template(cat)
        saved = round(ratio * bd[cat], 2)
        recs.append({"title": title, "reason": reason, "estimated_saving_kg": float(saved)})

    # Ensure up to 3 items; fill with rule-based as needed without duplicates
    if len(recs) < 3:
        fallback = get_recommendations_from_rules(bd)
        seen = {r["title"] for r in recs}
        for r in fallback:
            if r["title"] not in seen:
                recs.append(r)
                seen.add(r["title"])
            if len(recs) >= 3:
                break

    return recs[:3]
