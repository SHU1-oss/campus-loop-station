import pathlib
import shutil
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
IMG = ROOT / "03_效果图"
STRUCT = ROOT / "04_结构图"


def autocrop(path, pad=70, thresh=178):
    im = Image.open(path).convert("RGB")
    g = im.convert("L")
    mask = g.point(lambda v: 255 if v < thresh else 0)
    box = mask.getbbox()
    if not box:
        return
    x0, y0, x1, y1 = box
    box = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad))
    im.crop(box).save(path)
    print("CROP", path.name, box, im.crop(box).size)


def main():
    autocrop(IMG / "01_主效果图_全景.png", 80)
    autocrop(STRUCT / "结构爆炸图_模块分解.png", 90)
    hero = Image.open(IMG / "01_主效果图_全景.png").convert("RGB")
    hero.crop((250, 0, 2160, min(hero.height, 1290))).save(IMG / "01_主效果图_全景.png")
    print("CROP hero manual", (250, 0, 2160, 1290))
    ex = Image.open(STRUCT / "结构爆炸图_模块分解.png").convert("RGB")
    ex.crop((560, 30, 1700, min(ex.height, 1040))).save(STRUCT / "结构爆炸图_模块分解.png")
    print("CROP explode manual", (560, 30, 1700, 1040))

    night = Image.open(IMG / "05_夜景效果图.png").convert("RGB")
    night.crop((360, 150, 1720, 1120)).save(IMG / "05_夜景效果图.png")
    print("CROP night", (360, 150, 1720, 1120))

    mapping = {
        "_detail-inlet.png": "03_细节图_投口.png",
        "_detail-back.png": "04_细节图_共享取箱.png",
        "_detail-screen.png": "05_细节图_智能终端.png",
        "_detail-joint.png": "06_细节图_连接节点.png",
    }
    for src, dst in mapping.items():
        s = IMG / src
        if s.exists():
            shutil.copyfile(s, IMG / dst)
            print("COPY", dst)


if __name__ == "__main__":
    main()
