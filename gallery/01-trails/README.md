# 01 · 沉浸式摄影专题｜Further

把同一条山脊分别放在大屏和手机上，先看山峰，再读地名，最后进入手记。适合旅行专题、作品封面和以一张照片开场的品牌故事。若一屏要比较十条路线，换成列表会更合适。

## 看了什么

- 在 [Patagonia Stories](https://www.patagonia.com/stories/) 可以按题材、运动或媒介找故事。系列先有目录，点进单篇再展开内容。这里压缩成三篇地貌札记，首屏只留一个阅读入口。
- [Embla 8.6 的 ScrollTarget.ts](https://github.com/davidjerleke/embla-carousel/blob/v8.6.0/packages/embla-carousel/src/components/ScrollTarget.ts) 区分按序号和按距离定位。循环时，shortcut 会比较相隔一段内容总长度的候选距离。这个机制适合有惯性和吸附的连续轨道。
- 本地只在静止照片间淡入淡出。app.js 的 select 把目标序号折回有效范围，用一个 current 同步图片、标题、序号、缩略图和弹窗。没有引入轮播依赖，也没有模仿原站的内部实现。

## 为什么这样排

1. 在 style.css 的 .scenes 里固定满幅图片层，用 object-fit: cover 填满可用区域。遮罩上下较暗，中心让岩面保留暖色。换浅色照片时，先检查最亮处的小字，再调整遮罩。
2. h1 用本地 Instrument Serif，字号同时受视口宽和高限制。地名很大，地区名却只有 13px。地区名拉开字距，左右短线给眼睛一个稳定的中心。窄体拉丁字换成方块汉字时应重新按字数限制宽度。
3. 主区用三行网格，页脚中间列包住缩略图，两侧各分等宽空间。手机隐藏期号和计数，保留前后按钮。图像裁切时要检验主体是否还在画面内。

## 交互与迁移

左右方向键、横向拖动、缩略图和目录都进入 select。纵向滚动时不触发换图，打开手记后也不会误切背景。减少动态效果偏好会关闭缩放。拿去做摄影集时，把照片、替代文本、署名和手记一起替换，并同步检查缩略图与总数。超过几张大图时，应只预载首张和相邻图。

## 可复制提示词

> 参考 01 Further 的 index.html、style.css 和 app.js，把当前项目的精选内容做成全屏摄影目录。沿用居中大字、分区遮罩、单一阅读入口和缩略图导航，根据实际素材重新设定焦点，保留方向键和手机操作。

## 资源

照片来自 [Marek Piwnicki · 意大利](https://unsplash.com/photos/jagged-mountain-peaks-bathed-in-warm-sunset-light-TB1IaqcYNyM)、[Job Savelsberg · 冰岛](https://unsplash.com/photos/a-beach-with-waves-crashing-on-it-3AztZicWH_4) 与 [Simon Schwyter · 科罗拉多](https://unsplash.com/photos/vast-sand-dunes-under-a-clear-blue-sky-egSgOK5gug8)，依照 [Unsplash License](https://unsplash.com/license) 使用。英文手记为本地创作。[Instrument Serif](https://github.com/Instrument/instrument-serif) 的许可随附在 [OFL.txt](OFL.txt)。
