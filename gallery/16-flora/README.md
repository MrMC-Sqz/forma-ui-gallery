# 16 · 花影画室｜Florilegium

先看一个细节，再决定是否展开整幅作品。把鼠标停在缩略图上，或用左右键换画。点击画面开启放大镜，拖动手指、移动鼠标或按方向键查看笔触。选择「欣赏全画」对照原始构图。

## 从哪里学

- 荷兰国立博物馆的 [Closer to Johannes Vermeer](https://www.rijksmuseum.nl/en/story/closer-to-johannes-vermeer) 把多幅画作编成一次观看体验。这里借用导览思路，把四件作品按年份排好，每幅只给一个观察任务。
- Codrops 的[菜单悬停案例](https://tympanus.net/codrops/2020/07/01/creating-a-menu-image-animation-on-hover/)讨论了追随指针的插值，[预览转场](https://tympanus.net/codrops/2022/11/01/unreveal-effects-for-content-previews/)用遮罩逐步交代新内容。[另一组悬停源码](https://github.com/codrops/ImageRevealHover/blob/master/js/demo.js)将进入、移动、离开分别处理，并在新动作前终止旧补间。
- [OpenSeadragon 的 zoomTo](https://github.com/openseadragon/openseadragon/blob/v5.0.1/src/viewport.js) 接受缩放参考点，可以立即到达或按弹簧过渡。本地画面尺寸有限，只需要复制同一幅图，并让裁切圆心和放大原点读同一组百分比。没有使用图像瓦片或外部查看器。

## UI 的主次

拱形图框和上方窄字构成展厅入口。粗细反差较大的 Instrument Serif 配合暗褐底，把花瓣里的暖色留给斜体和细线。标题、作者、操作共用左边线。画面拥挤时，先撤掉侧边编号，再把展签移到图下。首屏裁图强调笔触，阅读窗口用 contain 还原全画，避免把策展裁切当成原构图。

## 三处关键反馈

1. **防止路过时误触。** 鼠标停留 120ms 才预览，移开取消等待。点击和键盘立即响应。缩略图的细线与画题同步更新，用户不必等画面完全展开才知道选择是否生效。
2. **连续切换不闪底。** select 在上一张上方叠加新图，用 690ms 的圆形遮罩揭开。标题只移 10px，在 420ms 内到位。中途连续操作时，只有最新图层能执行清理。进入放大模式立即结束揭幕，避免看到两张作品的不同细节。
3. **镜片与指针不脱节。** 画框、镜片的底图使用相同的 1.12 倍裁切和焦点。再围绕手指位置把内层放大 2.35 倍。若只对同一张图修改缩放中心，边缘细节会错位。镜片出现后移动不加缓动。键盘每次移 6 个百分点。只有开启检查模式才接管画面上的拖动。

系统偏好减少动态时，移除遮罩、位移和延时预览，保留主动点击、键盘选画与查看细节。换到珠宝或材质库时，保留选中边线和全图入口，重新校准每张图的焦点。多图集应只预载当前及相邻作品。

## 复用提示词

> 请参考 16 Florilegium 为我的项目实现可检查细节的作品目录。保留定位稳定的图框、可打断的切换、以指针为中心的放大镜和完整原图入口。配色从素材中取，保证触屏和键盘都能完成同一任务。

## 资源

纽约大都会艺术博物馆在以下四幅藏品页标注 Public Domain。[Haverman · A Vase of Flowers](https://www.metmuseum.org/art/collection/search/436634)、[Manet · Peonies](https://www.metmuseum.org/art/collection/search/436961)、[Fantin-Latour · Roses in a Bowl](https://www.metmuseum.org/art/collection/search/437995)、[Van Gogh · Irises](https://www.metmuseum.org/art/collection/search/436528)。图版已压缩为本地 WebP。字体使用 [Instrument Serif](https://github.com/Instrument/instrument-serif)，许可见 [OFL.txt](OFL.txt)。
