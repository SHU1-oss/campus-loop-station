# 循归 LOOPBACK · 校园循环资源模块化分类收纳站

“循归 LOOPBACK”是一套面向校园的模块化循环资源分类收纳站。整站以 **600 mm** 为标准模数，由瓶罐（V01）、纸箱（P01）、书物（B01）、电子小件（E01）与智能终端（S01）五个独立模块组成，采用**正面投递、背面取用**的双面流线：纸箱压扁投入后可在背面免费回取，书籍取一放一，形成“投—存—取—再投”的闭环。

整站 **3000 × 900 × 2200 mm**，有效容积约 **980 L**，4 人 2 小时可完成组装，目标成本 **8600 元 / 站**。

> 参赛作品：“AI 想 AI 创”2026 年计算机 AI 设计大赛 · 赛道八 数媒静态设计（产品设计）

## 在线展示

- 三维交互展示：<https://shu1-oss.github.io/campus-loop-station/>
- 设计说明书（PDF）：[docs/design-book.pdf](docs/design-book.pdf)

展示页支持鼠标拖拽旋转、滚轮缩放、模块点击聚焦、结构爆炸、正视图、夜景模式与移动端触控。

## 本地运行

本项目为纯静态页面，无需构建。由于使用 ES Module，请通过本地 HTTP 服务打开，而不是直接双击 `index.html`：

```bash
python -m http.server 8000
```

然后访问 <http://localhost:8000/>。

## 目录结构

```text
.
├── index.html              # 展示页
├── css/style.css           # 版式与响应式样式
├── js/station.js           # 参数化几何、材质、程序化纹理
├── js/app.js               # Three.js 场景、相机、交互、标注
├── vendor/                 # Three.js r160 及官方示例模块（MIT）
├── assets/                 # favicon、流线示意图
├── docs/design-book.pdf    # 设计说明书
└── tools/                  # 截图、图纸、文档与视频生成脚本
```

## 技术栈

- [Three.js](https://threejs.org/) r160（MIT）
- 原生 JavaScript / CSS，无框架、无构建步骤
- GitHub Pages 托管

三维模型全部由代码按真实尺寸参数化生成（1 单位 = 1 米），不是图片贴图。所有开孔、门板、内胆、书架、屏幕、光伏板与连接节点均由 `js/station.js` 计算。

## 截图模式

展示页内置出图参数，便于复现效果图与细节图：

```text
?shot=1&view=render          主视角
?shot=1&view=explode         结构爆炸
?shot=1&view=front|side|top  三视图
?shot=1&view=night           夜景
?shot=1&view=detail-inlet|detail-back|detail-screen|detail-joint
```

## 许可证

源代码以 [MIT License](LICENSE) 开源。第三方组件许可见 [THIRD_PARTY_LICENSES.pdf](THIRD_PARTY_LICENSES.pdf)。

## 团队

湘潭理工学院 · 计算机学院 · 计科 2409 班

何利书、胡锦、杨芳霞　　指导教师：胡舟
