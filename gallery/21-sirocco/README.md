# 21 · Sirocco 沙丘暮光

打开 [index.html](index.html)，将 18:10 拖到 19:40，再拖回原位。观察太阳、山脊和天空的相对位置。点播放可以把两小时压缩到 12 秒，方向键每次走一分钟，Home、End 到达两个端点。打开 Field notes 或切到后台会暂停。时间和地貌是艺术设定。

## 光线不断变化时，首屏标题放在哪里？

[MotionSites 教程](https://www.motionsites.ai/lesson/build-animated-website-with-motionsites) 值得借鉴的是分开看场景、覆盖层和可读内容。观察 [Lithos](https://motionsites.ai/design/interactive-discovery) 的地质主题与标题关系，再看 [Craftwork](https://motionsites.ai/design/atelier-unit) 中背景画面和前景导航的分工。把背景暂停，先确定画面最亮处和字之间有足够距离，再确定哪些内容需要随时间变化。

在这张首屏里，太阳占据右侧，左侧只有地名和两行说明。沿左侧与底边分别压暗，太阳附近保留亮度。标题、操作区、说明都用普通 HTML，画布仅作背景。窄屏把光源移到标题下方，时间轴独占一行。若直接把横版等比放大铺满手机，太阳或文字会被切掉。页面默认静止，播放由用户启动。

## 对照源码和实现

另读了 three.js 的 [ImprovedNoise](https://github.com/mrdoob/three.js/blob/r178/examples/jsm/math/ImprovedNoise.js) 和 [lensflares 示例](https://github.com/mrdoob/three.js/blob/r178/examples/webgl_lensflares.html)。前者在格点间平滑插值，后者按光源组织光晕。它们是独立的技术参考，不能据此判断 MotionSites 的内部实现。

1. [app.js](app.js) 的 noise 在一维随机序列上平滑插值。ranges 把五种尺度的起伏叠加成山脊，长波决定走势，短波只影响边缘。七条轮廓缓存在 Path2D 中，换尺寸才重建。drawDune 用三次曲线分别切出亮面和背光面。
2. 读数 18:10 距起点 30 分钟，因此 p = 30 / 120 = 0.25。横屏太阳中心在宽度的 74.4%、高度的 36.25%。竖屏把高度移到 50.75%。paintSky 用同一个位置布置日轮和光晕，星点与颗粒使用固定随机种子，倒拖不会闪烁。
3. 直接拖动更新 slider，手一按下即取消播放。播放时 tick 按实际经过的毫秒计算位置，用小数绘图，整分钟才改变读数。播放到头会停，再点播放从起点开始。页面不接管滚轮或全局键盘。
4. 画布分辨率按设备像素比设置，并限制在 1920 × 1600 内。若用于长期运行的背景，应先在目标设备检查耗电和帧耗时。这里只在播放、输入和尺寸变化时绘制。

## 可复制提示词

> 借鉴 21 号 Sirocco。给专题页安排一个大尺度主体、一处主标题和一个直接控制场景的操作。按实际图像亮度做局部遮罩，移动端重新定位主体，保证静态第一帧完整可读。保留暂停、反向拖动、键盘操作和明确的数值反馈。

地貌、标志和交互均在本地独立绘制或编写，未打包参考站的模板、视频或提示词。[Instrument Serif](https://github.com/Instrument/instrument-serif) 的许可见 [OFL.txt](OFL.txt)。采用第三方模板前可查看 [MotionSites 条款](https://www.motionsites.ai/terms)。
