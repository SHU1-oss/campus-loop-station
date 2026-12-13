"""生成整站三视图尺寸标注图（3400×2200 展示版）。"""
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "05_尺寸图"
OUT = SRC / "整站三视图_尺寸标注.png"

FONT = "C:/Windows/Fonts/msyh.ttc"
FONT_B = "C:/Windows/Fonts/msyhbd.ttc"

INK = (26, 42, 36)
GREEN = (42, 90, 76)
MUTED = (120, 136, 128)
LINE = (176, 188, 180)
BG = (251, 250, 245)


def f(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


class View:
    def __init__(self, path, ox, oy, target_h, kind="front"):
        img = Image.open(path).convert("RGB")
        ratio = target_h / img.height
        self.img = img.resize((round(img.width * ratio), target_h), Image.LANCZOS)
        self.ox, self.oy = ox, oy
        self.scale = target_h / 2.44 if kind != "top" else target_h / 1.55
        self.cx = self.img.width / 2
        self.cy = self.img.height / 2
        self.wy = 1.15 if kind != "top" else 0
        self.kind = kind

    def X(self, x):
        return self.ox + self.cx + x * self.scale

    def Y(self, y):
        if self.kind == "top":
            return self.oy + self.cy + y * self.scale
        return self.oy + self.cy - (y - self.wy) * self.scale


def arrow(d, x1, y1, x2, y2, color=GREEN, size=10):
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    for sign, px, py in ((1, x1, y1), (-1, x2, y2)):
        a1 = ang + (math.pi - 0.3) * sign
        a2 = ang - (math.pi - 0.3) * sign
        d.polygon(
            [(px, py), (px + size * math.cos(a1), py + size * math.sin(a1)),
             (px + size * math.cos(a2), py + size * math.sin(a2))],
            fill=color,
        )


def text_bg(d, x, y, s, font, fill=INK, bg=BG, pad=6):
    box = d.textbbox((0, 0), s, font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    d.rectangle([x - w / 2 - pad, y - h / 2 - pad, x + w / 2 + pad, y + h / 2 + pad], fill=bg)
    d.text((x - w / 2, y - h / 2 - box[1]), s, font=font, fill=fill)


def dim_h(d, x1, x2, y, s, ext=None, fs=26):
    d.line([(x1, y), (x2, y)], fill=GREEN, width=2)
    arrow(d, x1, y, x2, y)
    arrow(d, x2, y, x1, y)
    if ext is not None:
        for x in (x1, x2):
            d.line([(x, ext), (x, y)], fill=LINE, width=1)
    text_bg(d, (x1 + x2) / 2, y - 24, s, f(fs, True))


def dim_v(d, y1, y2, x, s, ext=None, fs=26):
    d.line([(x, y1), (x, y2)], fill=GREEN, width=2)
    arrow(d, x, y1, x, y2)
    arrow(d, x, y2, x, y1)
    if ext is not None:
        for y in (y1, y2):
            d.line([(ext, y), (x, y)], fill=LINE, width=1)
    text_bg(d, x - 46, (y1 + y2) / 2, s, f(fs, True))


def main():
    W, H = 3400, 2200
    sheet = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sheet)

    for x in range(0, W, 50):
        d.line([(x, 0), (x, H)], fill=(236, 233, 224), width=1)
    for y in range(0, H, 50):
        d.line([(0, y), (W, y)], fill=(236, 233, 224), width=1)

    front = View(SRC / "_front.png", 250, 280, 760, "front")
    side = View(SRC / "_side.png", 1980, 280, 760, "side")
    top = View(SRC / "_top3.png", 250, 1320, 520, "top")

    for v in (front, side, top):
        sheet.paste(v.img, (v.ox, v.oy))

    d.text((front.ox, 245), "正立面  FRONT ELEVATION", font=f(26, True), fill=GREEN)
    d.text((side.ox, 245), "侧立面  SIDE ELEVATION", font=f(26, True), fill=GREEN)
    d.text((top.ox, 1285), "俯视图  TOP VIEW", font=f(26, True), fill=GREEN)

    # 正立面
    dim_h(d, front.X(-1.6), front.X(1.6), 195, "3200", ext=front.oy + 6)
    dim_h(d, front.X(-1.5), front.X(1.5), 1090, "3000", ext=front.Y(0))
    for i in range(5):
        dim_h(d, front.X(-1.5 + i * 0.6), front.X(-0.9 + i * 0.6), 1140, "600", ext=1090, fs=20)
    dim_v(d, front.Y(0), front.Y(2.2), 130, "2200", ext=front.X(-1.6))
    dim_v(d, front.Y(0.1), front.Y(1.9), 210, "1800", ext=front.X(-1.5), fs=22)
    dim_v(d, front.Y(0), front.Y(0.1), 245, "100", ext=front.X(-1.5), fs=16)

    # 侧立面
    dim_h(d, side.X(-0.45), side.X(0.45), 1090, "900", ext=side.Y(0))
    dim_h(d, side.X(-0.55), side.X(0.55), 195, "1100", ext=side.oy + 6)
    dim_v(d, side.Y(0), side.Y(2.2), 2840, "2200", ext=side.X(0.55), fs=22)
    dim_h(d, side.X(0.45), side.X(0.55), 1010, "100", fs=16)

    # 俯视图
    dim_h(d, top.X(-1.5), top.X(1.5), 1905, "3000", ext=top.Y(0.45))
    dim_h(d, top.X(-1.6), top.X(1.6), 1950, "3200（雨棚）", ext=top.Y(0.55), fs=22)
    dim_v(d, top.Y(-0.45), top.Y(0.45), 210, "900", ext=top.X(-1.5))
    dim_v(d, top.Y(-0.55), top.Y(0.55), 110, "1100", ext=top.X(-1.6), fs=22)
    dim_v(d, top.Y(-0.45), top.Y(0.45), 1530, "900", ext=top.X(1.5))

    d.rectangle([40, 40, W - 40, H - 40], outline=INK, width=3)
    d.rectangle([58, 58, W - 58, H - 58], outline=(198, 204, 196), width=1)

    bx, by, bw, bh = 2280, 1580, 1000, 500
    d.rectangle([bx, by, bx + bw, by + bh], fill=(247, 246, 240), outline=INK, width=2)
    d.line([(bx, by + 98), (bx + bw, by + 98)], fill=INK, width=2)
    d.line([(bx + 520, by + 98), (bx + 520, by + bh)], fill=INK, width=2)
    d.line([(bx, by + 200), (bx + 520, by + 200)], fill=INK, width=1)
    d.text((bx + 26, by + 20), "循归 LOOPBACK", font=f(34, True), fill=INK)
    d.text((bx + 26, by + 62), "校园循环资源模块化分类收纳站", font=f(20), fill=GREEN)
    rows = [("图号", "LB-GA-01"), ("比例", "1 : 20"), ("单位", "mm"), ("日期", "2026-12")]
    for i, (k, v) in enumerate(rows):
        yy = by + 116 + i * 52
        d.text((bx + 24, yy), k, font=f(18), fill=MUTED)
        d.text((bx + 104, yy - 2), v, font=f(22, True), fill=INK)
    d.text((bx + 550, by + 120), "设计说明", font=f(18), fill=MUTED)
    notes = [
        "1. 整站 3000×900×2200 mm，五模块岛式。",
        "2. 标准模数 600 mm，模块可独立拆装。",
        "3. 顶棚 3200×1100 mm，光伏 300 W。",
        "4. 未注圆角 R5，未注公差 ±2 mm。",
        "5. 基础四点 M10 膨胀螺栓固定。",
    ]
    for i, s in enumerate(notes):
        d.text((bx + 550, by + 154 + i * 38), s, font=f(17), fill=INK)
    d.text((bx + 550, by + 462), "湘潭理工学院 · 计算机学院", font=f(16), fill=MUTED)

    sheet.save(OUT)
    print("SAVED", OUT, OUT.stat().st_size)


if __name__ == "__main__":
    main()
