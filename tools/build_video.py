# -*- coding: utf-8 -*-
"""生成“循归 LOOPBACK”演示视频：幻灯片 + 即梦旁白 + ffmpeg 合成。

用法：
    python tools/build_video.py --slides-only   # 只渲染幻灯片
    python tools/build_video.py                 # 渲染并合成 mp4
"""
import argparse
import math
import pathlib
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
IMG = ROOT / "03_效果图"
STRUCT = ROOT / "04_结构图"
DIM = ROOT / "05_尺寸图"
OUT = ROOT / "06_演示视频"
SLIDES = OUT / "_slides"
AUDIO = OUT / "_audio"
FFMPEG = r"D:\ai自主进行的环境配置和应用程序安装\tools\node_modules\@ffmpeg-installer\win32-x64\ffmpeg.exe"

W, H = 2400, 1350
M = 140

INK = (15, 43, 37)
GREEN = (20, 58, 49)
GREEN2 = (42, 90, 76)
GREEN3 = (52, 112, 95)
LIME = (217, 242, 107)
PAPER = (247, 245, 239)
WOOD = (168, 144, 116)
WHITE = (255, 255, 255)
MUTED = (124, 139, 133)
MUTED_L = (176, 194, 186)
RUST = (138, 90, 60)
BLUE = (58, 94, 115)

FONT_R = r"C:\Windows\Fonts\msyh.ttc"
FONT_B = r"C:\Windows\Fonts\msyhbd.ttc"
FONT_M = r"C:\Windows\Fonts\consola.ttf"
FONT_MB = r"C:\Windows\Fonts\consolab.ttf"

_cache = {}


def F(size, bold=False, mono=False):
    key = (size, bold, mono)
    if key not in _cache:
        path = FONT_MB if mono and bold else FONT_M if mono else FONT_B if bold else FONT_R
        _cache[key] = ImageFont.truetype(path, size)
    return _cache[key]


def text(d, xy, s, size=32, color=INK, bold=False, mono=False, anchor="la", tracking=0):
    f = F(size, bold, mono)
    if tracking:
        x, y = xy
        for ch in s:
            d.text((x, y), ch, font=f, fill=color, anchor=anchor)
            x += d.textlength(ch, font=f) + tracking
        return
    d.text(xy, s, font=f, fill=color, anchor=anchor)


def wrap(s, size, max_w, bold=False):
    f = F(size, bold)
    lines, cur = [], ""
    for ch in s:
        if ch == "\n":
            lines.append(cur)
            cur = ""
            continue
        if f.getlength(cur + ch) > max_w and cur:
            lines.append(cur)
            cur = ch
        else:
            cur += ch
    if cur:
        lines.append(cur)
    return lines


def paragraph(d, xy, s, size=30, color=MUTED, bold=False, max_w=800, lh=1.7):
    x, y = xy
    for line in wrap(s, size, max_w, bold):
        d.text((x, y), line, font=F(size, bold), fill=color)
        y += int(size * lh)
    return y


def cover(im, w, h):
    r = max(w / im.width, h / im.height)
    nw, nh = int(im.width * r + 0.5), int(im.height * r + 0.5)
    im = im.resize((nw, nh), Image.LANCZOS)
    left = (nw - w) // 2
    top = (nh - h) // 2
    return im.crop((left, top, left + w, top + h))


def rounded_image(base, im, box, radius=26, shadow=True):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    im = cover(im, w, h)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w, h), radius, fill=255)
    if shadow:
        sh = Image.new("RGBA", base.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.rounded_rectangle((x0 + 4, y0 + 18, x1 + 4, y1 + 18), radius, fill=(0, 0, 0, 90))
        sh = sh.filter(ImageFilter.GaussianBlur(26))
        base.alpha_composite(sh)
    base.paste(im, (x0, y0), mask)


def gradient(size, stops, direction="h"):
    """stops: [(pos 0-1, (r,g,b,a)), ...]"""
    w, h = size
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    n = w if direction == "h" else h
    for i in range(n):
        t = i / max(n - 1, 1)
        for j in range(len(stops) - 1):
            p0, c0 = stops[j]
            p1, c1 = stops[j + 1]
            if p0 <= t <= p1:
                k = (t - p0) / max(p1 - p0, 1e-6)
                c = tuple(int(c0[q] + (c1[q] - c0[q]) * k) for q in range(4))
                break
        else:
            c = stops[-1][1]
        if direction == "h":
            d.line([(i, 0), (i, h)], fill=c)
        else:
            d.line([(0, i), (w, i)], fill=c)
    return layer


def chrome(img, idx, dark=False, label="赛道八 · 数媒静态设计（产品设计）"):
    d = ImageDraw.Draw(img)
    main = WHITE if dark else INK
    sub = MUTED_L if dark else MUTED
    acc = LIME if dark else GREEN2
    text(d, (M, 56), "循归", 34, main, True)
    text(d, (M + 82, 64), "LOOPBACK", 24, acc, False, True, tracking=3)
    text(d, (M + 268, 64), "校园循环资源模块化分类收纳站", 22, sub)
    text(d, (W - M, 62), label, 22, acc, anchor="ra")
    d.line([(M, 116), (W - M, 116)], fill=(255, 255, 255, 26) if dark else (20, 58, 49, 26), width=1)
    text(d, (M, H - 66), "“AI 想 AI 创”2026 年计算机 AI 设计大赛", 20, sub)
    text(d, (W - M, H - 68), f"{idx:02d} / 08", 22, acc, mono=True, anchor="ra")


def heading(img, kicker, title, sub=None, dark=False, y=190, title_size=78, sub_w=1500):
    d = ImageDraw.Draw(img)
    acc = LIME if dark else GREEN2
    text(d, (M, y), kicker, 22, acc, True, tracking=4)
    text(d, (M, y + 52), title, title_size, WHITE if dark else INK, True)
    if sub:
        paragraph(d, (M, y + 52 + int(title_size * 1.48)), sub, 28, MUTED_L if dark else MUTED, max_w=sub_w, lh=1.5)


def chip(d, xy, s, fg=WHITE, bg=None, border=None, size=26, pad=26, radius=14):
    x, y = xy
    f = F(size)
    w = int(d.textlength(s, font=f)) + pad * 2
    h = size + pad
    if bg:
        d.rounded_rectangle((x, y, x + w, y + h), radius, fill=bg)
    if border:
        d.rounded_rectangle((x, y, x + w, y + h), radius, outline=border, width=2)
    d.text((x + pad, y + h / 2), s, font=f, fill=fg, anchor="lm")
    return x + w


def base_light():
    img = Image.new("RGBA", (W, H), PAPER + (255,))
    d = ImageDraw.Draw(img)
    # 极淡网格
    for x in range(0, W, 120):
        d.line([(x, 0), (x, H)], fill=(20, 58, 49, 5))
    for y in range(0, H, 120):
        d.line([(0, y), (W, y)], fill=(20, 58, 49, 5))
    return img


def base_dark():
    img = Image.new("RGBA", (W, H), INK + (255,))
    d = ImageDraw.Draw(img)
    for x in range(0, W, 160):
        d.line([(x, 0), (x, H)], fill=(217, 242, 107, 5))
    for y in range(0, H, 160):
        d.line([(0, y), (W, y)], fill=(217, 242, 107, 5))
    return img


# ---------------------------------------------------------------- slides


def s1():
    bg = Image.open(IMG / "02_概念氛围图_即梦.png").convert("RGB")
    img = Image.new("RGBA", (W, H))
    img.paste(cover(bg, W, H), (0, 0))
    img.alpha_composite(gradient((W, H), [
        (0.0, (9, 26, 22, 250)),
        (0.38, (9, 26, 22, 215)),
        (0.62, (9, 26, 22, 90)),
        (1.0, (9, 26, 22, 20)),
    ]))
    img.alpha_composite(gradient((W, H), [
        (0.0, (9, 26, 22, 0)),
        (0.75, (9, 26, 22, 0)),
        (1.0, (9, 26, 22, 160)),
    ], "v"))
    chrome(img, 1, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (M, 332), "CAMPUS  CIRCULAR  RESOURCE  STATION", 24, LIME, tracking=5)
    text(d, (M - 8, 386), "循 归", 176, WHITE, True)
    text(d, (M + 4, 636), "LOOPBACK", 62, LIME, False, True, tracking=12)
    d.line([(M + 4, 744), (M + 470, 744)], fill=LIME + (255,), width=4)
    text(d, (M + 4, 786), "校园循环资源模块化分类收纳站", 52, WHITE, True)
    text(d, (M + 4, 878), "让校园的废弃物，重新开始流动。", 34, (207, 224, 216))
    text(d, (M + 4, 1002), "湘潭理工学院 · 计算机学院　|　计科 2409 班　|　何利书　胡锦　杨芳霞", 24, (207, 224, 216))
    text(d, (M + 4, 1048), "指导教师：胡舟", 24, (207, 224, 216))
    text(d, (W - M, H - 118), "首屏概念氛围图由即梦 Seedream 5.5 生成，产品以三维模型为准", 18,
         (150, 168, 160), anchor="ra")
    return img


def s2():
    img = base_light()
    chrome(img, 2)
    heading(img, "PROBLEM / 问题", "分类，停在桶口",
            "三个断点，让可回收物失去下一次被使用的机会。")
    d = ImageDraw.Draw(img)
    rows = [
        ("01", "行为断点", "投口没有品类约束，投完即走，没有称重、没有反馈。"),
        ("02", "信息断点", "满溢、清运、去向都不可见，维护只能靠人巡。"),
        ("03", "循环断点", "纸箱与书籍进入混合收运，再也回不到下一次使用。"),
    ]
    y = 520
    for num, t, desc in rows:
        d.rounded_rectangle((M, y, M + 96, y + 96), 18, outline=GREEN2 + (255,), width=2)
        text(d, (M + 48, y + 46), num, 34, GREEN2, True, mono=True, anchor="mm")
        text(d, (M + 136, y), t, 38, INK, True)
        paragraph(d, (M + 136, y + 62), desc, 26, MUTED, max_w=880, lh=1.5)
        y += 178
    # 右侧引言
    d.rounded_rectangle((1520, 392, 2260, 1092), 30, fill=GREEN + (255,))
    d.rounded_rectangle((1520, 392, 2260, 1092), 30, outline=(217, 242, 107, 60), width=2)
    text(d, (1584, 452), "DESIGN NOTE", 22, LIME, tracking=4)
    text(d, (1584, 528), "我们", 58, WHITE)
    text(d, (1584, 602), "不缺一只桶，", 58, WHITE)
    text(d, (1584, 676), "缺的是一条", 58, WHITE)
    text(d, (1584, 750), "流线。", 58, LIME, True)
    d.line([(1584, 862), (1700, 862)], fill=LIME + (255,), width=3)
    paragraph(d, (1584, 900), "把“投放—清运—去向”重新连起来，分类才有意义。", 26, MUTED_L, max_w=600, lh=1.6)
    return img


def arrow(d, x0, y, x1, color, width=7, head=22):
    d.line([(x0, y), (x1, y)], fill=color, width=width)
    s = 1 if x1 > x0 else -1
    d.polygon([(x1, y), (x1 - s * head, y - head * 0.62), (x1 - s * head, y + head * 0.62)], fill=color)


def dashed(d, pts, color, width=4, dash=20, gap=14):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        length = math.hypot(x1 - x0, y1 - y0)
        if length == 0:
            continue
        ux, uy = (x1 - x0) / length, (y1 - y0) / length
        pos = 0.0
        while pos < length:
            end = min(pos + dash, length)
            d.line([(x0 + ux * pos, y0 + uy * pos), (x0 + ux * end, y0 + uy * end)],
                   fill=color, width=width)
            pos = end + gap


def s3():
    img = base_dark()
    chrome(img, 3, dark=True)
    heading(img, "TWO-SIDED FLOW / 双面流线", "正面投递，背面取用",
            "同一座站，两个方向：一面把废弃物交回来，一面把资源取走。", dark=True)
    d = ImageDraw.Draw(img)
    x0, x1, y0, y1 = 560, 1840, 560, 840
    # 雨棚
    d.rounded_rectangle((x0 - 60, y0 - 104, x1 + 60, y0 - 62), 12, fill=GREEN2 + (255,))
    text(d, ((x0 + x1) / 2, y0 - 83), "光伏雨棚  /  300 W  ·  阴天续航 3 天", 20, LIME, anchor="mm")
    # 模块
    cols = [("V01", "瓶罐", GREEN3), ("P01", "纸箱", WOOD), ("B01", "书物", (46, 96, 82)),
            ("E01", "电子", RUST), ("S01", "终端", BLUE)]
    gap = 8
    bw = (x1 - x0 - gap * 4) / 5
    for i, (code, name, col) in enumerate(cols):
        bx = x0 + i * (bw + gap)
        d.rounded_rectangle((bx, y0, bx + bw, y1), 8, fill=col + (255,))
        text(d, (bx + bw / 2, y0 + 42), code, 30, WHITE, True, mono=True, anchor="mm")
        text(d, (bx + bw / 2, y0 + 86), name, 24, WHITE, anchor="mm")
        if code == "V01":
            d.ellipse((bx + bw / 2 - 30, y0 + 128, bx + bw / 2 + 30, y0 + 188), outline=LIME, width=5)
        elif code == "P01":
            d.rounded_rectangle((bx + 34, y0 + 140, bx + bw - 34, y0 + 186), 6, outline=LIME, width=4)
        elif code == "B01":
            for k in range(4):
                d.line([(bx + 34, y0 + 132 + k * 22), (bx + bw - 34, y0 + 132 + k * 22)], fill=(217, 242, 107, 150), width=3)
        elif code == "E01":
            d.rounded_rectangle((bx + 52, y0 + 136, bx + bw - 52, y0 + 196), 6, fill=(255, 255, 255, 20), outline=LIME, width=3)
        else:
            d.rounded_rectangle((bx + 34, y0 + 126, bx + bw - 34, y0 + 224), 6, fill=(12, 30, 26, 255), outline=(150, 200, 230), width=3)
    # 投递 / 取用箭头
    arrow(d, 300, 640, 520, LIME, 8)
    text(d, (300, 592), "正面 · 投递", 30, WHITE, True)
    text(d, (300, 676), "DROP-OFF", 20, MUTED_L, tracking=2)
    arrow(d, 1880, 790, 2100, LIME, 8)
    text(d, (2100, 742), "背面 · 取用", 30, WHITE, True, anchor="ra")
    text(d, (2100, 826), "PICK-UP", 20, MUTED_L, tracking=2, anchor="ra")
    # 返回虚线（右侧取走后，回到纸箱模块）
    dashed(d, [(1810, 852), (1810, 958), (1000, 958), (1000, 884)],
           (217, 242, 107, 210), width=4, dash=22, gap=14)
    d.polygon([(1000, 868), (986, 898), (1014, 898)], fill=LIME)
    text(d, (1405, 1014), "纸箱回取  ·  书籍漂流  ·  投—存—取—再投", 25, LIME, anchor="mm")
    # 底部 chip
    x = M
    for s in ["纸箱压扁投入，背面免费取走寄件", "书籍取一放一，让闲置继续流动", "模块独立，坏一个换一个"]:
        x = chip(d, (x, 1128), s, fg=(207, 224, 216), border=(217, 242, 107, 70), size=23) + 18
    return img


def s4():
    img = base_light()
    chrome(img, 4)
    heading(img, "SYSTEM / 模块系统", "五个模块，一套模数",
            "600 mm 标准模数，像积木一样组合；每个模块都能单独拆下、清运、更换。")
    d = ImageDraw.Draw(img)
    cards = [
        ("V01", "瓶罐回收", "160 L", "Ø140 投口 · 压扁防满", GREEN3),
        ("P01", "纸箱循环", "300 L", "500×130 投口 · 背面共享取箱", WOOD),
        ("B01", "书物漂流", "4 层", "开放书架 · 取一放一", (46, 96, 82)),
        ("E01", "电子小件", "6 格", "防火内衬 · 锁闭抽屉", RUST),
        ("S01", "智能终端", "21.5″", "称重计量 · 积分反馈", BLUE),
    ]
    cw, gap = 412, 22
    y0, y1 = 470, 1000
    for i, (code, name, big, desc, col) in enumerate(cards):
        x = M + i * (cw + gap)
        d.rounded_rectangle((x, y0, x + cw, y1), 18, fill=WHITE + (255,))
        d.rounded_rectangle((x, y0, x + cw, y0 + 12), 6, fill=col + (255,))
        d.rounded_rectangle((x, y0, x + cw, y1), 18, outline=(20, 58, 49, 20), width=2)
        text(d, (x + 32, y0 + 54), code, 46, col, True, mono=True)
        text(d, (x + 32, y0 + 120), name, 32, INK, True)
        text(d, (x + 32, y0 + 196), big, 56, INK, True)
        paragraph(d, (x + 32, y0 + 292), desc, 24, MUTED, max_w=cw - 64, lh=1.55)
        d.line([(x + 32, y1 - 86), (x + cw - 32, y1 - 86)], fill=(20, 58, 49, 26), width=2)
        text(d, (x + 32, y1 - 66), ["回收", "回取", "漂流", "安全", "记账"][i], 22, col)
    text(d, (M, 1082), "单模块 ≤ 45 kg，两人可抬；燕尾卡扣干连接，现场零焊接。", 28, GREEN2, True)
    return img


def s5():
    img = base_light()
    chrome(img, 5)
    heading(img, "STRUCTURE / 结构与工艺", "四个人，两小时，零焊接",
            "骨架、围护、内胆三层分离，干连接节点让维护像换抽屉一样简单。",
            title_size=64, sub_w=820)
    d = ImageDraw.Draw(img)
    specs = [
        ("骨架", "40×40×2.0 mm 镀锌方管", "螺栓 + 燕尾卡扣，现场免焊"),
        ("围护", "8 mm 共挤木塑外挂板", "耐候、免漆，可拆下翻新"),
        ("内胆", "2 mm 再生 HDPE", "一体滚塑，提手 + 称重底"),
        ("节点", "燕尾卡扣 + M10 螺栓", "单点失效不扩散，可单换"),
    ]
    y = 520
    for k, v, note in specs:
        d.rounded_rectangle((M, y + 6, M + 12, y + 78), 6, fill=LIME + (255,))
        text(d, (M + 40, y), k, 26, GREEN2, True)
        text(d, (M + 130, y - 4), v, 34, INK, True)
        text(d, (M + 130, y + 52), note, 23, MUTED)
        y += 138
    d.rounded_rectangle((M, 1030, M + 700, 1150), 18, fill=GREEN + (255,))
    text(d, (M + 32, 1052), "4 人 · 2 小时 · 0 焊接", 40, LIME, True)
    text(d, (M + 34, 1106), "目标成本 8600 元 / 站　·　材料回收率 92%", 24, MUTED_L)
    ex = Image.open(STRUCT / "结构爆炸图_模块分解.png").convert("RGB")
    ex = ex.crop((0, 0, ex.width, int(ex.height * 0.76)))
    rounded_image(img, ex, (1060, 330, 2290, 1010), radius=24)
    text(d, (1060, 1032), "结构爆炸图 / 顶棚上移、模块左右分离、基座下移", 22, MUTED)
    return img


def s6():
    img = base_light()
    chrome(img, 6)
    heading(img, "DIMENSION / 尺寸与组合", "三米，一个校园的尺度", title_size=58)
    d = ImageDraw.Draw(img)
    stats = [
        ("3000 × 900 × 2200", "mm　整站（含雨棚 3200×1100）"),
        ("980", "L　有效容积"),
        ("600", "mm　标准模数，5 个模块"),
        ("3", "种组合　单列 / 岛式 / 长廊"),
    ]
    y = 400
    for big, small in stats:
        text(d, (M, y), big, 46, GREEN, True)
        text(d, (M + 6, y + 62), small, 24, MUTED)
        y += 168
    dim = Image.open(DIM / "整站三视图_尺寸标注.png").convert("RGB")
    rounded_image(img, dim, (770, 300, 2270, 1160), radius=8, shadow=False)
    d.rounded_rectangle((770, 300, 2270, 1160), 8, outline=(20, 58, 49, 40), width=2)
    text(d, (770, 1178), "图号 LB-GA-01　比例 1:20　单位 mm", 22, MUTED)
    return img


def s7():
    bg = Image.open(IMG / "05_夜景效果图.png").convert("RGB")
    img = base_dark()
    img.paste(cover(bg, 1300, H), (0, 0))
    img.alpha_composite(gradient((W, H), [
        (0.0, (9, 26, 22, 40)),
        (0.40, (9, 26, 22, 60)),
        (0.50, (9, 26, 22, 150)),
        (0.56, (15, 43, 37, 255)),
        (1.0, (15, 43, 37, 255)),
    ]))
    img.alpha_composite(gradient((W, H), [
        (0.0, (9, 26, 22, 215)),
        (0.16, (9, 26, 22, 0)),
        (1.0, (9, 26, 22, 0)),
    ]))
    chrome(img, 7, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (1400, 300), "NIGHT / 夜间模式", 22, LIME, True, tracking=4)
    text(d, (1400, 356), "夜里，", 68, WHITE, True)
    text(d, (1400, 442), "也看得见的循环", 68, WHITE, True)
    items = [
        ("灯带引导", "投口与地面同步亮起，夜里也能快速找到品类"),
        ("称重计量", "每一次投放都有重量，积分即时到账"),
        ("满溢传感", "清运从“巡”变成“派单”，路线更短"),
        ("碳账本", "班级、楼层、站点三级核算，数据可公示"),
    ]
    y = 576
    for k, v in items:
        d.ellipse((1404, y + 12, 1424, y + 32), fill=LIME)
        text(d, (1450, y), k, 32, WHITE, True)
        paragraph(d, (1450, y + 46), v, 22, MUTED_L, max_w=760, lh=1.5)
        y += 146
    return img


def s8():
    img = base_dark()
    chrome(img, 8, dark=True)
    d = ImageDraw.Draw(img)
    text(d, (M, 300), "让校园的", 92, WHITE, True)
    text(d, (M, 410), "废弃物，", 92, WHITE, True)
    text(d, (M, 520), "重新开始流动。", 92, LIME, True)
    d.line([(M + 4, 676), (M + 520, 676)], fill=LIME + (255,), width=3)
    text(d, (M + 4, 712), "循归 LOOPBACK　·　校园循环资源模块化分类收纳站", 34, WHITE)
    text(d, (M + 4, 790), "湘潭理工学院　计算机学院　计科 2409 班", 24, MUTED_L)
    text(d, (M + 4, 834), "何利书　胡锦　杨芳霞　　指导教师：胡舟", 24, MUTED_L)
    text(d, (M + 4, 900), "在线三维模型", 22, LIME)
    text(d, (M + 4 + 150, 900), "shu1-oss.github.io/campus-loop-station", 22, LIME, mono=True)
    # 二维码
    try:
        import qrcode
        qr = qrcode.QRCode(border=1, box_size=10)
        qr.add_data("https://shu1-oss.github.io/campus-loop-station/")
        qr.make(fit=True)
        qi = qr.make_image(fill_color=(15, 43, 37), back_color="white").convert("RGB")
        qi = qi.resize((260, 260), Image.NEAREST)
        d.rounded_rectangle((1990, 880, 2300, 1190), 16, fill=WHITE + (255,))
        img.paste(qi, (2015, 899))
        text(d, (2145, 1172), "扫码看三维模型", 20, MUTED, anchor="ma")
    except Exception as exc:  # noqa: BLE001
        print("QR skipped:", exc)
    return img


SLIDE_FUNCS = [s1, s2, s3, s4, s5, s6, s7, s8]


def render_slides():
    SLIDES.mkdir(parents=True, exist_ok=True)
    paths = []
    for i, fn in enumerate(SLIDE_FUNCS, start=1):
        img = fn().convert("RGB")
        p = SLIDES / f"s{i}.png"
        img.save(p)
        paths.append(p)
        print("SLIDE", p.name)
    return paths


def trimmed_voice(i):
    """去掉 TTS 平台自动追加在结尾的“该音频由 AI 生成”声明。"""
    src = AUDIO / f"s{i}.mp3"
    dst = AUDIO / f"s{i}_voice.mp3"
    if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
        return dst

    probe = subprocess.run([FFMPEG, "-hide_banner", "-i", str(src)],
                           capture_output=True, text=True, errors="replace").stderr
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", probe)
    total = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0

    detect = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(src), "-af", "silencedetect=n=-38dB:d=0.4",
         "-f", "null", "-"],
        capture_output=True, text=True, errors="replace").stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", detect)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", detect)]

    cut = total
    if starts and ends:
        tail = total - ends[-1]
        # 结尾 1.0~2.2 秒的独立语音即平台声明，切在最后一段静音之后
        if 1.0 < tail < 2.2:
            cut = starts[-1] + 0.3

    subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
                    "-i", str(src), "-t", f"{cut:.2f}",
                    "-c:a", "libmp3lame", "-b:a", "192k", str(dst)], check=True)
    print("VOICE", dst.name, "cut", round(cut, 2), "/", round(total, 2))
    return dst


def render_zoom_segment(slide, dur, zoom_in, out_path):
    """逐帧亚像素裁切推拉，避免 ffmpeg zoompan 的整像素抖动。"""
    fps = 30
    n = max(2, int(round(dur * fps)))
    im = Image.open(slide).convert("RGB")
    sw, sh = im.size
    z0, z1 = (1.0, 1.055) if zoom_in else (1.055, 1.0)
    vf = (f"fade=t=in:st=0:d=0.45,"
          f"fade=t=out:st={max(0.0, dur - 0.55):.3f}:d=0.55,format=yuv420p")
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080",
        "-r", str(fps), "-i", "-",
        "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-tune", "stillimage",
        "-r", str(fps), "-pix_fmt", "yuv420p", str(out_path),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for k in range(n):
            z = z0 + (z1 - z0) * (k / (n - 1))
            w, h = sw / z, sh / z
            box = ((sw - w) / 2.0, (sh - h) / 2.0,
                   (sw + w) / 2.0, (sh + h) / 2.0)
            frame = im.resize((1920, 1080), Image.BICUBIC, box=box)
            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
        proc.wait()


def audio_durations():
    durs = []
    for i in range(1, 9):
        p = trimmed_voice(i)
        out = subprocess.run([FFMPEG, "-hide_banner", "-i", str(p)],
                             capture_output=True, text=True, errors="replace").stderr
        m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out)
        if not m:
            raise RuntimeError(f"读取时长失败: {p}")
        durs.append(int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)))
    return durs


def build_video():
    render_slides()
    durs = audio_durations()
    lead, tail = 0.45, 0.55
    scenes = []
    t = 0.0
    for i, dur in enumerate(durs, start=1):
        d = lead + dur + tail
        scenes.append({"idx": i, "start": t, "dur": d, "voice_dur": dur,
                       "audio": trimmed_voice(i)})
        t += d
    total = t
    print("TOTAL", round(total, 2), "s")

    segs = []
    for sc in scenes:
        i, d = sc["idx"], sc["dur"]
        seg = OUT / f"_seg{i}.mp4"
        zoom_in = i % 2 == 1
        render_zoom_segment(SLIDES / f"s{i}.png", d, zoom_in, seg)
        segs.append(seg)
        print("SEG", seg.name, round(d, 2))

    lst = OUT / "_concat.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in segs), encoding="utf-8")
    video = OUT / "_video.mp4"
    subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
                    "-f", "concat", "-safe", "0", "-i", str(lst),
                    "-c", "copy", str(video)], check=True)

    # 旁白混音
    inputs = [FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
              "-f", "lavfi", "-t", f"{total:.3f}", "-i", "anullsrc=r=44100:cl=stereo"]
    for sc in scenes:
        inputs += ["-i", str(sc["audio"])]
    filters = []
    for n, sc in enumerate(scenes, start=1):
        ms = int((sc["start"] + lead) * 1000)
        filters.append(
            f"[{n}:a]aresample=44100,"
            "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,"
            f"atrim=duration={sc['voice_dur']:.3f},asetpts=PTS-STARTPTS,"
            f"adelay={ms}|{ms}[a{n}]"
        )
    mix = "".join(f"[a{n}]" for n in range(1, 9))
    filters.append(
        f"[0:a]{mix}amix=inputs=9:duration=first:dropout_transition=0,volume=9,"
        f"loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st={total - 1.6:.2f}:d=1.6[aout]"
    )
    audio = OUT / "_audio.m4a"
    cmd = inputs + ["-filter_complex", ";".join(filters), "-map", "[aout]",
                    "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", str(audio)]
    subprocess.run(cmd, check=True)
    print("AUDIO OK")

    final = OUT / "循归LOOPBACK_演示视频.mp4"
    subprocess.run([FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
                    "-i", str(video), "-i", str(audio),
                    "-c:v", "copy", "-c:a", "copy",
                    "-movflags", "+faststart", "-shortest", str(final)], check=True)
    print("FINAL", final)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slides-only", action="store_true")
    args = ap.parse_args()
    if args.slides_only:
        render_slides()
    else:
        build_video()


if __name__ == "__main__":
    main()
