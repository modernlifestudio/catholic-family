"""Draw the Catholic Family mark: ivory ground, navy disc, gold Latin cross."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1] / "assets"
IVORY = (244, 239, 228, 255)
NAVY = (27, 42, 74, 255)
GOLD = (231, 215, 184, 255)
GOLD_DEEP = (140, 106, 50, 255)


def cross(draw: ImageDraw.ImageDraw, cx: int, cy: int, scale: float, color) -> None:
    thickness = max(8, int(28 * scale))
    height = int(250 * scale)
    width = int(168 * scale)
    top = cy - int(height * 0.48)
    draw.rounded_rectangle(
        [cx - thickness // 2, top, cx + thickness // 2, top + height],
        radius=thickness // 2,
        fill=color,
    )
    arm_y = top + int(height * 0.30)
    draw.rounded_rectangle(
        [cx - width // 2, arm_y, cx + width // 2, arm_y + thickness],
        radius=thickness // 2,
        fill=color,
    )


def mark(size: int, background, disc=True) -> Image.Image:
    image = Image.new("RGBA", (size, size), background)
    draw = ImageDraw.Draw(image)
    if disc:
        pad = int(size * 0.12)
        draw.ellipse([pad, pad, size - pad, size - pad], fill=NAVY)
        ring = int(size * 0.035)
        draw.ellipse(
            [pad + ring, pad + ring, size - pad - ring, size - pad - ring],
            outline=GOLD,
            width=max(4, size // 80),
        )
        cross(draw, size // 2, size // 2 + int(size * 0.02), size / 1024, GOLD)
    else:
        cross(draw, size // 2, size // 2, size / 1024, GOLD_DEEP if background[3] else (255, 255, 255, 255))
    return image


def splash(size: int = 1024) -> Image.Image:
    image = Image.new("RGBA", (size, size), IVORY)
    icon = mark(int(size * 0.46), (0, 0, 0, 0))
    # Rebuild a disc mark on transparent by compositing the full icon's disc area.
    disc = mark(int(size * 0.46), (0, 0, 0, 0))
    # mark() with transparent bg still draws a disc because disc=True fills navy.
    image.paste(disc, ((size - disc.width) // 2, int(size * 0.16)), disc)
    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
    font = ImageFont.truetype(font_path, 72) if Path(font_path).exists() else ImageFont.load_default()
    draw = ImageDraw.Draw(image)
    text = "Catholic Family"
    box = draw.textbbox((0, 0), text, font=font)
    width = box[2] - box[0]
    draw.text(((size - width) / 2, int(size * 0.72)), text, fill=NAVY, font=font)
    return image


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    mark(1024, IVORY).save(ROOT / "icon.png")
    mark(1024, IVORY).save(ROOT / "android-icon-background.png")
    # Foreground keeps the disc inside the safe zone with extra padding.
    foreground = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    inner = mark(680, (0, 0, 0, 0))
    foreground.paste(inner, ((1024 - 680) // 2, (1024 - 680) // 2), inner)
    foreground.save(ROOT / "android-icon-foreground.png")
    mono = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    draw = ImageDraw.Draw(mono)
    cross(draw, 512, 512, 0.7, (255, 255, 255, 255))
    mono.save(ROOT / "android-icon-monochrome.png")
    splash().save(ROOT / "splash-icon.png")
    mark(48, IVORY).resize((48, 48), Image.Resampling.LANCZOS).save(ROOT / "favicon.png")
    print("icons written")


if __name__ == "__main__":
    main()
