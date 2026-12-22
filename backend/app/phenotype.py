"""Image-derived, heuristic plant-part phenotyping.

These measurements describe pixels in the submitted photograph. They are not
calibrated physical measurements and do not identify species or diagnose disease.
"""
from __future__ import annotations

from io import BytesIO

import numpy as np
from PIL import Image, ImageStat, UnidentifiedImageError

PARTS = {"leaf", "stem", "flower", "fruit", "root"}


def _colour_name(rgb: tuple[float, float, float]) -> str:
    r, g, b = rgb
    if max(rgb) - min(rgb) < 22:
        return "light/white" if sum(rgb) / 3 > 180 else "gray/dark"
    if g > r * 1.08 and g > b * 1.04:
        return "green"
    if r > g * 1.18 and r > b * 1.12:
        return "red/pink"
    if r > 150 and g > 115 and b < 115:
        return "yellow/orange"
    if b > r * 1.12 and b > g * 1.05:
        return "blue/purple"
    return "mixed"


def analyze_phenotype(image_bytes: bytes, plant_part: str) -> dict:
    part = plant_part.strip().lower()
    if part not in PARTS:
        raise ValueError("plant_part must be leaf, stem, flower, fruit or root.")
    try:
        image = Image.open(BytesIO(image_bytes)).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValueError("The uploaded file is not a readable image.") from exc

    original_width, original_height = image.size
    if original_width < 32 or original_height < 32:
        raise ValueError("Image is too small. Upload an image at least 32 × 32 pixels.")
    image.thumbnail((512, 512))
    rgb = np.asarray(image, dtype=np.float32)
    h, w, _ = rgb.shape

    # Estimate foreground against the median colour around the image border.
    border = np.concatenate((rgb[0, :, :], rgb[-1, :, :], rgb[:, 0, :], rgb[:, -1, :]), axis=0)
    background = np.median(border, axis=0)
    distance = np.sqrt(np.sum((rgb - background) ** 2, axis=2))
    saturation = rgb.max(axis=2) - rgb.min(axis=2)
    green_dominant = (rgb[:, :, 1] > rgb[:, :, 0] * 1.04) & (rgb[:, :, 1] > rgb[:, :, 2] * 1.02)

    if part in ("leaf", "stem"):
        mask = (distance > 24) & (saturation > 18)
        if part == "leaf":
            mask = mask & (green_dominant | (saturation > 55))
    else:
        mask = (distance > 28) & (saturation > 24)
    # Avoid empty masks and masks that classify nearly the entire photo as object.
    if int(mask.sum()) < max(20, int(mask.size * 0.002)) or float(mask.mean()) > 0.97:
        mask = distance > 35
    ys, xs = np.where(mask)
    if len(xs) == 0:
        xs = np.array([0, w - 1]); ys = np.array([0, h - 1])
        mask = np.ones((h, w), dtype=bool)

    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    box_w, box_h = x1 - x0 + 1, y1 - y0 + 1
    pixels = rgb[mask]
    mean_rgb = tuple(float(x) for x in pixels.mean(axis=0))
    channel_spread = pixels.max(axis=1) - pixels.min(axis=1)
    mean_sat = float(channel_spread.mean())
    brightness = float(pixels.mean())
    aspect = round(box_w / max(box_h, 1), 3)
    area_ratio = round(float(mask.mean()) * 100, 2)

    # Broad colour proportions and simple texture/shape descriptors. These are
    # image statistics, not botanical classifications or calibrated measurements.
    pr, pg, pb = pixels[:, 0], pixels[:, 1], pixels[:, 2]
    green_px = (pg > pr * 1.04) & (pg > pb * 1.02)
    red_px = (pr > pg * 1.18) & (pr > pb * 1.12)
    yellow_px = (pr > 150) & (pg > 115) & (pb < 115)
    purple_px = (pb > pr * 1.12) & (pb > pg * 1.05)
    colour_distribution = {
        "green_percent": round(float(green_px.mean()) * 100, 1),
        "red_pink_percent": round(float(red_px.mean()) * 100, 1),
        "yellow_orange_percent": round(float(yellow_px.mean()) * 100, 1),
        "blue_purple_percent": round(float(purple_px.mean()) * 100, 1),
        "other_percent": round(float((~(green_px | red_px | yellow_px | purple_px)).mean()) * 100, 1),
    }
    gray = rgb.mean(axis=2)
    object_gray = gray[mask]
    texture_std = float(object_gray.std())
    # Approximate 4-neighbour boundary count in the binary foreground mask.
    padded = np.pad(mask, 1, mode="constant", constant_values=False)
    boundary = ((padded[1:-1, 1:-1] != padded[:-2, 1:-1]) |
                (padded[1:-1, 1:-1] != padded[2:, 1:-1]) |
                (padded[1:-1, 1:-1] != padded[1:-1, :-2]) |
                (padded[1:-1, 1:-1] != padded[1:-1, 2:])) & mask
    perimeter_est = int(boundary.sum())
    shape_compactness = round(float(4 * np.pi * int(mask.sum()) / max(perimeter_est ** 2, 1)), 4)
    bbox_area = max(box_w * box_h, 1)
    shape_extent = round(float(mask.sum()) / bbox_area, 4)

    # Pixel-space descriptors only; no physical scale can be inferred without a reference.
    traits = {
        "image_width_px": original_width,
        "image_height_px": original_height,
        "estimated_object_bbox_px": {"width": box_w, "height": box_h},
        "estimated_object_area_px": int(mask.sum()),
        "estimated_object_area_percent": area_ratio,
        "object_aspect_ratio_width_height": aspect,
        "dominant_colour": _colour_name(mean_rgb),
        "mean_rgb": {"red": round(mean_rgb[0]), "green": round(mean_rgb[1]), "blue": round(mean_rgb[2])},
        "mean_saturation_0_255": round(mean_sat, 1),
        "mean_brightness_0_255": round(brightness, 1),
        "colour_distribution_percent": colour_distribution,
        "green_pixel_percent": colour_distribution["green_percent"],
        "texture_intensity_std_0_255": round(texture_std, 1),
        "shape_extent_0_to_1": shape_extent,
        "shape_compactness_estimate": shape_compactness,
        "estimated_boundary_pixels": perimeter_est,
    }

    part_notes = {
        "leaf": "Pixel colour and silhouette descriptors can support visual leaf screening; leaf area and shape are approximate until segmentation is reviewed.",
        "stem": "The bounding-box ratio is a 2-D image descriptor, not calibrated stem length or thickness.",
        "flower": "Colour and silhouette are image-derived; petal count and floral structures are not reliably counted by this basic analyzer.",
        "fruit": "Colour and 2-D silhouette are image-derived; ripeness and physical size require validation and a scale reference.",
        "root": "Root colour and visible 2-D silhouette are image-derived; hidden root architecture and root length are not measured.",
    }
    return {
        "plant_part": part,
        "analysis_type": "classical_computer_vision_heuristic",
        "traits": traits,
        "interpretation": part_notes[part],
        "limitations": [
            "These are approximate measurements from the photograph, not a trained AI phenotype model.",
            "Pixel measurements are not centimetres or millimetres; include a ruler/reference object for future calibrated sizing.",
            "Lighting, background, camera angle, overlapping organs and image segmentation affect the estimates.",
            "Colour percentages and texture statistics describe the selected image region, not validated botanical traits.",
            "This analysis does not identify the plant species or diagnose a disease.",
        ],
        "image_quality": {"width_px": original_width, "height_px": original_height, "foreground_mask_percent": area_ratio},
    }
