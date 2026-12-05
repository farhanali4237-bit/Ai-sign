"""
Geometric & Joint-Angle Sign Language Classifier for 21 MediaPipe Hand Landmarks.
Matches the SignBridge AI frontend vocabulary for consistent predictions across
Python OpenCV+MediaPipe and browser WASM inference.
"""

import math
from typing import Dict, List, Optional, Tuple


def _dist(a: Dict[str, float], b: Dict[str, float]) -> float:
    return math.hypot(a["x"] - b["x"], a["y"] - b["y"])


def _angle_deg(a: Dict[str, float], b: Dict[str, float], c: Dict[str, float]) -> float:
    v1x, v1y = a["x"] - b["x"], a["y"] - b["y"]
    v2x, v2y = c["x"] - b["x"], c["y"] - b["y"]
    mag1 = math.hypot(v1x, v1y)
    mag2 = math.hypot(v2x, v2y)
    if mag1 < 1e-6 or mag2 < 1e-6:
        return 180.0
    cos_val = max(-1.0, min(1.0, (v1x * v2x + v1y * v2y) / (mag1 * mag2)))
    return math.degrees(math.acos(cos_val))


def extract_hand_features(landmarks: List[Dict[str, float]]) -> Dict[str, object]:
    wrist = landmarks[0]
    palm_size = max(_dist(wrist, landmarks[9]), 1e-4)

    def is_finger_extended(mcp: int, pip: int, dip: int, tip: int) -> bool:
        ang1 = _angle_deg(landmarks[mcp], landmarks[pip], landmarks[dip])
        ang2 = _angle_deg(landmarks[pip], landmarks[dip], landmarks[tip])
        tip_dist = _dist(wrist, landmarks[tip])
        pip_dist = _dist(wrist, landmarks[pip])
        return ang1 > 140 and ang2 > 142 and tip_dist > pip_dist * 1.06

    index_ext = is_finger_extended(5, 6, 7, 8)
    middle_ext = is_finger_extended(9, 10, 11, 12)
    ring_ext = is_finger_extended(13, 14, 15, 16)
    pinky_ext = is_finger_extended(17, 18, 19, 20)

    thumb_angle = _angle_deg(landmarks[2], landmarks[3], landmarks[4])
    thumb_tip_to_index_mcp = _dist(landmarks[4], landmarks[5]) / palm_size
    thumb_tip_to_pinky_mcp = _dist(landmarks[4], landmarks[17]) / palm_size
    thumb_ext = thumb_angle > 138 and thumb_tip_to_index_mcp > 0.54 and thumb_tip_to_pinky_mcp > 0.70

    thumb_index_gap = _dist(landmarks[4], landmarks[8]) / palm_size
    thumb_middle_gap = _dist(landmarks[4], landmarks[12]) / palm_size
    thumb_ring_gap = _dist(landmarks[4], landmarks[16]) / palm_size
    thumb_pinky_gap = _dist(landmarks[4], landmarks[20]) / palm_size

    thumb_index_pinch = thumb_index_gap < 0.34
    thumb_middle_pinch = thumb_middle_gap < 0.40
    thumb_ring_pinch = thumb_ring_gap < 0.44
    thumb_pinky_pinch = thumb_pinky_gap < 0.48
    all_tips_pinched = (
        thumb_index_gap < 0.44
        and thumb_middle_gap < 0.46
        and thumb_ring_gap < 0.52
        and (_dist(wrist, landmarks[16]) / palm_size) > 0.90
    )

    index_tip_to_wrist = _dist(wrist, landmarks[8]) / palm_size
    middle_tip_to_wrist = _dist(wrist, landmarks[12]) / palm_size
    index_middle_spread = (_dist(landmarks[8], landmarks[12]) / palm_size) > 0.34
    four_finger_spread = (
        _dist(landmarks[8], landmarks[12]) + _dist(landmarks[12], landmarks[16]) + _dist(landmarks[16], landmarks[20])
    ) / (3.0 * palm_size)

    palm_dx = abs(landmarks[9]["x"] - wrist["x"])
    palm_dy = abs(landmarks[9]["y"] - wrist["y"])
    pointing_side = palm_dx > palm_dy * 1.05

    index_pip_angle = _angle_deg(landmarks[5], landmarks[6], landmarks[7])
    middle_pip_angle = _angle_deg(landmarks[9], landmarks[10], landmarks[11])
    is_curved_arc = (
        not index_ext
        and not middle_ext
        and 95 < index_pip_angle < 150
        and 95 < middle_pip_angle < 150
        and 0.34 <= thumb_index_gap <= 0.95
    )

    return {
        "thumb": thumb_ext,
        "index": index_ext,
        "middle": middle_ext,
        "ring": ring_ext,
        "pinky": pinky_ext,
        "thumb_index_pinch": thumb_index_pinch,
        "thumb_middle_pinch": thumb_middle_pinch,
        "thumb_ring_pinch": thumb_ring_pinch,
        "thumb_pinky_pinch": thumb_pinky_pinch,
        "all_tips_pinched": all_tips_pinched,
        "index_tip_to_wrist": index_tip_to_wrist,
        "middle_tip_to_wrist": middle_tip_to_wrist,
        "index_middle_spread": index_middle_spread,
        "four_finger_spread": four_finger_spread,
        "pointing_side": pointing_side,
        "is_curved_arc": is_curved_arc,
        "palm_size": palm_size,
    }


def classify_landmarks(
    landmarks: List[Dict[str, float]], mode: str = "phrases"
) -> Tuple[Optional[str], float, Dict[str, object]]:
    if not landmarks or len(landmarks) < 21:
        return None, 0.0, {}

    f = extract_hand_features(landmarks)
    t, i, m, r, p = f["thumb"], f["index"], f["middle"], f["ring"], f["pinky"]

    if mode == "numbers":
        if f["thumb_index_pinch"] and f["thumb_middle_pinch"] and not r and not p and f["index_tip_to_wrist"] > 0.90:
            return "0", 0.90, f
        if f["thumb_index_pinch"] and m and r and p:
            return "9", 0.91, f
        if f["thumb_middle_pinch"] and i and not m and r and p:
            return "8", 0.90, f
        if f["thumb_ring_pinch"] and i and m and not r and p:
            return "7", 0.90, f
        if f["thumb_pinky_pinch"] and i and m and r and not p:
            return "6", 0.90, f
        if t and i and m and r and p:
            return "5", 0.94, f
        if not t and i and m and r and p:
            return "4", 0.93, f
        if t and i and m and not r and not p:
            return "3", 0.92, f
        if not t and i and m and not r and not p:
            return "2", 0.93, f
        if not t and i and not m and not r and not p:
            return "1", 0.93, f
        return None, 0.40, f

    if mode == "alphabet":
        if f["is_curved_arc"] and not r and not p:
            return "C", 0.88, f
        if f["thumb_index_pinch"] and f["thumb_middle_pinch"] and not r and not p and f["index_tip_to_wrist"] > 0.92:
            return "O", 0.89, f
        if not i and not m and not r and not p:
            if t:
                return "A", 0.90, f
            return "S", 0.89, f
        if not t and i and m and r and p and f["four_finger_spread"] < 0.36:
            return "B", 0.92, f
        if f["thumb_index_pinch"] and m and r and p:
            return "F", 0.91, f
        if t and i and not m and not r and not p:
            return "L", 0.94, f
        if t and not i and not m and not r and p:
            return "Y", 0.92, f
        if not t and i and m and r and not p:
            return "W", 0.91, f
        if not t and i and m and not r and not p:
            return ("V" if f["index_middle_spread"] else "U"), 0.90, f
        if not t and i and not m and not r and not p:
            return "D", 0.89, f
        if not t and not i and not m and not r and p:
            return "I", 0.90, f
        if t and i and m and not r and not p:
            return "K", 0.86, f
        if f["thumb_index_pinch"] and not m and not r and not p:
            return "O", 0.87, f
        if t and i and m and r and p:
            return "C" if f["four_finger_spread"] < 0.27 else "5", 0.82, f
        return None, 0.40, f

    # Phrases & Daily Needs mode
    if f["is_curved_arc"] and not r and not p:
        return "Drink Water", 0.91, f
    if f["all_tips_pinched"] and not p:
        return "Eat Food", 0.91, f
    if f["thumb_index_pinch"] and not m and not r and p:
        return "Take Tea", 0.91, f
    if t and i and not m and not r and p:
        return "I Love You", 0.96, f
    if f["thumb_index_pinch"] and m and r and p:
        return "OK", 0.93, f
    if i and m and r and p and f["pointing_side"]:
        return "Thank You", 0.91, f
    if t and i and m and r and p and f["four_finger_spread"] >= 0.26:
        return "Hello", 0.95, f
    if not t and i and m and r and p:
        return "Stop", 0.91, f
    if not t and i and m and r and not p:
        return "Washroom", 0.90, f
    if not t and i and m and not r and not p and f["pointing_side"]:
        return "Sleep", 0.90, f
    if not t and i and m and not r and not p:
        return "Peace", 0.93, f
    if t and i and not m and not r and not p:
        return "Home", 0.91, f
    if t and not i and not m and not r and p:
        return "Call Me", 0.92, f
    if not t and not i and not m and not r and p:
        return "Medicine", 0.90, f
    if t and not i and not m and not r and not p:
        return "Help", 0.91, f
    if f["thumb_index_pinch"] and f["thumb_middle_pinch"] and not r and not p and f["index_tip_to_wrist"] > 0.92 and f["middle_tip_to_wrist"] > 0.92:
        return "No", 0.90, f
    if f["thumb_index_pinch"] and not m and not r and not p and f["index_tip_to_wrist"] > 0.92:
        return "Money", 0.89, f
    if not t and not i and not m and not r and not p:
        return "Yes", 0.90, f
    if t and i and m and not r and not p:
        return "Three", 0.90, f
    if not t and i and not m and not r and not p:
        return "One", 0.91, f

    return None, 0.35, f
