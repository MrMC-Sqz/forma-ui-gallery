# 13 · Atelier Neri 建筑光影手记

打开 [index.html](index.html)，缓慢下滚半屏，停下后往回滚一小段。画框会沿原路缩回，照片和文字分别回到当时的位置。点右上角 Index 可直接进入任一章。Atelier Neri 是虚构工作室，这三座建筑是它观察的对象。

## 参考与取舍

[Norm Architects](https://normcph.com/) 用项目名和简短的空间描述组织建筑作品。这里借鉴它的叙述尺度，每张照片只解释一个可以从图中找到的细节，例如立柱边缘的光带。暖白底、衬线标题、画框展开和三章顺序是本地设计。

[Motion 的滚动文档](https://motion.dev/docs/scroll) 区分页面进度与目标元素的局部进度。[track.ts](https://github.com/motiondivision/motion/blob/95c12c662dafdc03a923567d930a132b33e585f4/packages/framer-motion/src/render/dom/scroll/track.ts) 把读取布局和通知订阅者拆成两个阶段，[offsets/index.ts](https://github.com/motiondivision/motion/blob/95c12c662dafdc03a923567d930a132b33e585f4/packages/framer-motion/src/render/dom/scroll/offsets/index.ts) 将滚动位置映射到分段进度并限制范围。本例用原生事件和 CSS 变量实现单个场景。

## 把距离分给三个动作

[style.css](style.css) 中外层高度为 215svh，粘性舞台占 100svh，两者之差就是转场距离。视口高 800px 时，可用距离为 920px。[app.js](app.js) 的 render 读取外层顶边离开视口的距离，除以这段行程，再约束到 0 至 1。进度由滚动位置决定，停下不会继续播放。

- 0% 到 28% 时，标题上移，底部图注下移，两者淡出。
- 3.5% 到 81% 时，clip-path 的四边内缩量归零。照片从 1.16 倍回到原尺寸，画框展开时露出更多环境。横屏焦点从纵向 26% 移到 45%，竖屏固定在 45%，保留柱廊。
- 55% 到 90% 时，左侧遮罩和第一章文字一起出现。最后 10% 让观众读完画面，再进入下一章。后两章的图片预留 15% 放大量，单侧最多平移 6%，避免边缘露白。

## 迁移与排错

phase 先截断每段进度，再用平滑曲线缓和端点。测量时只读未变形的外层，避免缩放改变自己的进度。滚动事件每帧只安排一次更新。不要给这些进度再叠加 CSS 延时，否则快速往返会拖尾。

章节使用真实锚点。淡出的控件通过 inert 退出键盘导航，目录使用原生对话框，可按 Esc 关闭。开启减少动态效果时，封面与首章改为顺序阅读，关闭粘滞、缩放和视差。换图后检查手机裁切、亮部文字对比度，以及在半程反向滚动能否复原。

## 复用提示词

> 参考 13-atelier 的结构，把我的项目做成可以随时停读的图片手记。每章给出一个观察重点。使用原生滚动、分段开框和可直达的目录，按素材重定横竖屏焦点，保留键盘操作和静态阅读模式。

## 摄影与字体

三张照片按 [Unsplash License](https://unsplash.com/license) 保存于本地。作者、原片与建筑依次为 [Kto.to. Radek · Walden 7](https://unsplash.com/photos/concrete-pillars-in-modern-courtyard-eSrbOAR2AXs)、[Claudio Poggio · Château La Coste](https://unsplash.com/photos/modern-concrete-hallway-with-sunlight-and-shadows-203mSK3x9BI)、[たかひろ にしぞの · 兵库县立美术馆](https://unsplash.com/photos/curving-concrete-staircase-with-modern-architecture-V9uNLXjc9cI)。后两处可查阅[艺术中心介绍](https://chateau-la-coste.com/en/art-architecture/tadao-ando-art-centre.html)和[美术馆建筑介绍](https://www.artm.pref.hyogo.jp/eng/access/archtect/gallery/index.html)。[Cormorant Garamond](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond) 的授权见 [OFL.txt](OFL.txt)。
