# Forma · 前端风格画廊

31 个可以动手操作的前端样例，19 段交互演示，134 份可检索的设计规范。每个样例都附有中文设计笔记、可读源码和复用提示词。页面使用本地资源，下载后可离线体验。

**[下载完整项目 ZIP](https://github.com/MrMC-Sqz/forma-ui-gallery/archive/refs/heads/main.zip)**　·　[全部样例与操作方法](gallery/README.md)　·　[交互设计手记](gallery/交互设计手记.md)　·　[跨项目复用手册](gallery/复用手册.md)

[![交互专题中的按钮实验室与预览列表](gallery/motion-overview.webp)](gallery/README.md)

## 开始体验

解压后双击根目录的 `index.html`。也可以通过 Git 获取全部文件。

```sh
git clone https://github.com/MrMC-Sqz/forma-ui-gallery.git
cd forma-ui-gallery
```

| 本地入口 | 可以做什么 |
| --- | --- |
| [风格画廊](gallery/index.html) | 搜索编号、场景或风格。点缩略图体验样例，点「笔记」查看设计判断与源码 |
| [交互专题](gallery/motion.html) | 暂停、拖动进度条或切到四分之一速，观察同一个动作的细节 |
| [设计风格索引](design-index.html) | 按行业和品牌找配色、排版与组件规范，复制使用本地文件的提示词 |

在 GitHub 仓库中点击 HTML 文件会看到源码。运行页面时请保留目录结构，无需安装 Node.js。想先看效果，可以下载[交互演示合集](gallery/interaction-reel.mp4)或[按钮专题短片](gallery/preview-27-28-29-30-31.mp4)。

## 从一个动作开始

| [26 · 光的旅程](gallery/26-optics/) | [27 · 按钮实验室](gallery/27-presslab/) |
| --- | --- |
| [![相机产品滚动叙事](gallery/26-optics/preview.webp)](gallery/26-optics/) | [![八款按钮与状态预览](gallery/27-presslab/preview.webp)](gallery/27-presslab/) |
| 滚动旋转机身，拆解镜组。展开时间轴查看角度、距离、取景和文字透明度 | 试按八款按钮，锁定悬停、焦点和等待等状态，修改参数后导出 HTML 和 CSS |
| **[29 · 花砖拼贴工作室](gallery/29-palette/)** | **[30 · 好心情贴纸机](gallery/30-punch/)** |
| [![花砖拼贴编辑器](gallery/29-palette/preview.webp)](gallery/29-palette/) | [![机械贴纸打印机](gallery/30-punch/preview.webp)](gallery/30-punch/) |
| 用印章拖过几格，一次撤销整笔。切换图案和配色，导出 PNG 或 SVG | 按下红键后移出取消，松手出纸，从贴纸册保存作品 |

还可以去 [17 动效实验室](gallery/17-tempo/) 拖动缓动曲线，在 [28 部署控制台](gallery/28-relay/) 模拟失败与重试，或在 [31 影像档案](gallery/31-archive/) 试试撤销和删除确认。支付、部署、删除等操作均在浏览器内模拟。

## 复用与维护

- 选一款样例，阅读相应目录的 `README.md`。打开画廊复制提示词，补充自己的业务、技术栈和内容。跨设备使用时请在目标设备上重新复制，文件路径会随项目位置改变。
- [画廊维护说明](gallery/README.md#更新与检查) 包括生成预览、更新离线源码、运行浏览器检查与录制短片的命令。修改样例后请同步构建 `gallery/library.js`。
- 134 份设计规范来自 [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md)，来源版本和 MIT 许可见[资料目录](references/)。品牌名称用于说明研究对象。字体、图片、三维库及原作者信息见[素材与代码来源](CREDITS.md)。
