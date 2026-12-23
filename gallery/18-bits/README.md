# 18 · Phaseform 网点数字雕塑

打开 [index.html](index.html)，拖动蓝色三叶结，松手后切换 Dither 和 Smooth。对比高光与暗部交界处，观察连续的光照如何用五种颜色表示。底部可换成扭带或五瓣环。Save PNG 把当前角度导出为透明图，适合做工作室的海报素材。

## 怎样用五种颜色表现连续的明暗变化？

[React Bits Dither](https://reactbits.dev/backgrounds/dither) 展示把波场处理成不同网点的方式，支持调色板和指针响应。[Pixel Trail](https://reactbits.dev/animations/pixel-trail) 把注意力放在光标走过的路径，[ASCII Text](https://reactbits.dev/text-animations/ascii-text) 强调文字的波动。这里需要用户在同一角度比较光照，选取 Dither 的分层思路。

查阅 [DitherDemo.jsx](https://github.com/DavidHDev/react-bits/blob/7fe393495a743d9ffa48665818c5a60ff99b77bc/src/demo/Backgrounds/DitherDemo.jsx) 可看到预设、色板和控件如何组织。真正决定网点的代码在 [Dither.jsx 的着色器](https://github.com/DavidHDev/react-bits/blob/7fe393495a743d9ffa48665818c5a60ff99b77bc/src/content/Backgrounds/Dither/Dither.jsx#L95-L230)。先算连续亮度，再按单元格坐标取阈值并选色。[绘制循环](https://github.com/DavidHDev/react-bits/blob/7fe393495a743d9ffa48665818c5a60ff99b77bc/src/content/Backgrounds/Dither/Dither.jsx#L444-L487) 让 WebGL 2 先写入帧缓冲，再采样这张纹理输出最终颜色。这样可以改变印刷质感，同时保留原图的明暗结构。

## 本地怎样做出体积感

[form.js](form.js) 使用原生 Canvas 2D 和独立编写的软件渲染器。先沿闭合路径取 168 段，每个截面分成 32 份，连接相邻截面。旋转时同步变换顶点和法线。三角形内部插值深度及亮度，重叠位置只保留靠近观众的一面，因此三叶结转过半圈后，原本藏在后面的弧线会来到前方。

五色板按亮度排列。假设连续值落在第 2 色和第 3 色之间的四分之一处，Smooth 直接插值，Dither 在 4 × 4 的区域里让 4 格取第 3 色，另外 12 格取第 2 色。rank 根据格点坐标确定先亮哪一格，网点留在屏幕上，避免每帧重新随机产生闪烁。把这个步骤用于照片时，只需换掉亮度来源。

## 动作、性能与边界

- [app.js](app.js) 中，拖过画布宽度的四分之一对应约 1 弧度。按下就暂停，松开保留视角，不做惯性回弹。键盘每次旋转 0.13 弧度。重置恢复作品的起始角度，播放开关独立保留。
- 自动旋转限制在约 30 帧每秒。窗口进入后台或打开说明时停绘，系统偏好减少动态效果时默认静止。仅画布接管触摸，其他区域仍可滚动。
- 画面按 304 × 304 采样。导出 1216 × 1216 PNG 时，网点模式用整数倍放大，平滑模式允许插值。原始几何采样精度仍是 304 × 304。要印大幅作品，请提高渲染采样尺寸再输出。

## 复用提示词

> 参考 18-bits 给我的作品集做可旋转主视觉。把图形、光照和选色分离，给网点与连续色提供同角度对照。保留拖动停止、方向键、减少动态效果和透明图导出，并用作品自己的轮廓和色板。

## 来源与许可

[React Bits 许可原文](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) 为 MIT + Commons Clause，包含对单独再分发组件及其移植版的限制。本目录仅保留学习笔记与独立实现，未打包官方组件、导出物或素材。[Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk) 的许可随附在 [OFL.txt](OFL.txt)。
