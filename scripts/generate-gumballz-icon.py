from pathlib import Path
from struct import pack
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1] / "desktop" / "assets"
S = 4
SIZE = 1024
INK = "#19384A"
BLUE = "#286FA5"
MID = "#5E94B9"
PALE = "#ACCFDA"
LIGHT = "#CEDDE3"

SVG = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="52" y="60" width="920" height="920" rx="224" fill="{INK}" opacity=".14"/>
  <rect x="44" y="44" width="912" height="912" rx="220" fill="{BLUE}" stroke="{INK}" stroke-width="28"/>
  <rect x="88" y="88" width="824" height="824" rx="178" fill="{LIGHT}" stroke="{INK}" stroke-width="12"/>
  <path d="M 706 330 A 276 276 0 1 0 706 694 L 710 540 L 515 540" fill="none" stroke="{INK}" stroke-width="112" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 706 330 A 276 276 0 1 0 706 694 L 710 540 L 515 540" fill="none" stroke="{BLUE}" stroke-width="82" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 440 420 L 440 624 L 616 522 Z" fill="{MID}" stroke="{INK}" stroke-width="18" stroke-linejoin="round"/>
  <path d="M 804 190 L 820 228 L 858 244 L 820 260 L 804 298 L 788 260 L 750 244 L 788 228 Z" fill="{PALE}" stroke="{INK}" stroke-width="10" stroke-linejoin="round"/>
  <circle cx="240" cy="768" r="24" fill="{MID}" stroke="{INK}" stroke-width="10"/>
</svg>'''

def px(value):
    return int(round(value * S))

def box(values):
    return tuple(px(v) for v in values)

def star_points(cx, cy, outer, inner, count=4):
    import math
    points = []
    for i in range(count * 2):
        angle = -math.pi / 2 + i * math.pi / count
        radius = outer if i % 2 == 0 else inner
        points.append((px(cx + math.cos(angle) * radius), px(cy + math.sin(angle) * radius)))
    return points

canvas = Image.new("RGBA", (px(SIZE), px(SIZE)), (0, 0, 0, 0))
shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
sd = ImageDraw.Draw(shadow)
sd.rounded_rectangle(box((52, 60, 972, 980)), radius=px(224), fill=(25, 56, 74, 38))
shadow = shadow.filter(ImageFilter.GaussianBlur(px(11)))
canvas.alpha_composite(shadow)
draw = ImageDraw.Draw(canvas)
draw.rounded_rectangle(box((44, 44, 956, 956)), radius=px(220), fill=BLUE, outline=INK, width=px(28))
draw.rounded_rectangle(box((88, 88, 912, 912)), radius=px(178), fill=LIGHT, outline=INK, width=px(12))

arc = box((236, 224, 788, 776))
draw.arc(arc, start=45, end=315, fill=INK, width=px(112))
draw.arc(arc, start=45, end=315, fill=BLUE, width=px(82))
draw.line([(px(515), px(540)), (px(710), px(540))], fill=INK, width=px(112))
draw.line([(px(515), px(540)), (px(710), px(540))], fill=BLUE, width=px(82))
triangle = [(px(452), px(435)), (px(452), px(605)), (px(600), px(520))]
draw.polygon(triangle, fill=MID, outline=INK, width=px(18))
draw.polygon(star_points(804, 244, 52, 20), fill=PALE, outline=INK)
draw.ellipse(box((216, 744, 264, 792)), fill=MID, outline=INK, width=px(10))

icon = canvas.resize((SIZE, SIZE), Image.Resampling.LANCZOS)
ROOT.mkdir(parents=True, exist_ok=True)
icon.save(ROOT / "icon.png", optimize=True)
icon.resize((512, 512), Image.Resampling.LANCZOS).save(ROOT / "gumballz-ai-logo.png", optimize=True)
icon.save(ROOT / "icon.ico", format="ICO", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
(ROOT / "icon.svg").write_text(SVG + "\n", encoding="utf-8")

chunks = []
for size, chunk_type in ((128, b"ic07"), (256, b"ic08"), (512, b"ic09"), (1024, b"ic10")):
    image = icon.resize((size, size), Image.Resampling.LANCZOS)
    from io import BytesIO
    output = BytesIO()
    image.save(output, format="PNG", optimize=True)
    data = output.getvalue()
    chunks.append(chunk_type + pack(">I", len(data) + 8) + data)
body = b"".join(chunks)
(ROOT / "icon.icns").write_bytes(b"icns" + pack(">I", len(body) + 8) + body)
print(f"Wrote GumballZ icon assets to {ROOT}")
