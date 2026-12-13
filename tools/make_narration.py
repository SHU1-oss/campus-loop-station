# -*- coding: utf-8 -*-
"""批量生成演示视频旁白（即梦 TTS），并下载为 mp3。

用法：python tools/make_narration.py
"""
import json
import pathlib
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parents[2]
AUDIO_DIR = ROOT / "06_演示视频" / "_audio"
CLI = r"C:\Users\31622\bin\dreamina-canvas.exe"
PROJECT = "b042c1cf-47ac-4f40-b367-57db44a0fae7"
VOICE = "7595864392411910710"  # 文静学姐（适合旁白）

SCENES = [
    ("s1", "校园里的可回收物，从来不缺一只桶。缺的，是一条能被看见、被维持、被再次使用的流线。"),
    ("s2", "投放没有反馈，清运没有信息，资源没有去向。三个断点，让分类停在桶口。循归 LOOPBACK，把一只桶，变成一座资源站。"),
    ("s3", "正面投递，背面取用。纸箱压扁投入，转身就能免费取走寄件；书籍取一放一，让闲置重新流动。"),
    ("s4", "以六百毫米为标准模数，五个模块各司其职：瓶罐、纸箱、书物、电子小件与智能终端，像积木一样自由组合。"),
    ("s5", "四十毫米镀锌方管做骨架，木塑外挂板配再生内胆，燕尾卡扣干连接。四个人、两小时，不用焊接就能装好。"),
    ("s6", "整站三米乘九百，高两米二，有效容积九百八十升。单列、岛式、长廊，三种组合适配不同校园角落。"),
    ("s7", "夜间灯带引导，终端称重计量、积分反馈，让每一次投放，都进入可核算的校园碳账本。"),
    ("s8", "循归 LOOPBACK。让校园的废弃物，重新开始循环。"),
]


def run_json(args):
    out = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    raw = (out.stdout or "").strip().splitlines()
    for line in reversed(raw):
        line = line.strip()
        if line.startswith("{"):
            try:
                return json.loads(line)
            except json.JSONDecodeError:
                continue
    print("STDOUT:", out.stdout[-800:])
    print("STDERR:", out.stderr[-800:])
    raise RuntimeError("无法解析 CLI 输出")


def make(scene):
    key, text = scene
    mp3 = AUDIO_DIR / f"{key}.mp3"
    if mp3.exists() and mp3.stat().st_size > 20000:
        print(f"SKIP {key} 已存在")
        return key, "cached"
    data = run_json([
        CLI, "node", "create", "audio",
        "--project-id", PROJECT,
        "--mode", "tts",
        "--prompt", text,
        "--voice-id", VOICE,
        "--title", f"循归-旁白-{key}",
        "--run", "--yes", "--wait", "--timeout", "5m",
        "--format", "json",
    ])
    if not data.get("ok"):
        raise RuntimeError(f"{key} 失败: {data}")
    sub = data["data"]["submission"]
    rid = sub["resources"][0]["resourceId"]
    print(f"OK {key} resource={rid} state={sub['state']}")
    dl = run_json([
        CLI, "resource", "download", rid,
        "--project-id", PROJECT,
        "--output", str(mp3),
        "--format", "json",
    ])
    if not dl.get("ok"):
        raise RuntimeError(f"{key} 下载失败")
    return key, rid


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    results = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(make, s): s[0] for s in SCENES}
        for fut in futures:
            key = futures[fut]
            try:
                results[key] = fut.result()
                print("DONE", key, results[key])
            except Exception as exc:  # noqa: BLE001
                print("ERROR", key, exc)
                results[key] = None
    missing = [k for k, v in results.items() if v is None]
    if missing:
        sys.exit(f"缺少旁白: {missing}")
    print("ALL_OK")


if __name__ == "__main__":
    main()
