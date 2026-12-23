# 23 · Lumen 光影相册

打开 [index.html](index.html)，点左上角 Lumen 回到网格，选择一张极光照片。左右滑动后回到网格，观察最后看的那张图落在哪里。轻点照片隐藏或恢复控件，按方向键换图，Esc 依次退出详情、纯净浏览和大图。收藏仅保留在本次页面中，刷新后清空。

## 先确定照片和控件的关系

[Apple 的材料指南](https://developer.apple.com/design/human-interface-guidelines/materials) 把 Liquid Glass 定位在内容上方的导航和操作层。[Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/?time=631) 解释了如何通过局部压暗提高浅色控件的可读性。[照片浏览说明](https://support.apple.com/en-gb/guide/iphone/iph3d267610/26/ios/26) 提供了三种不同的观看动作，滑动照片前后浏览、用缩略图跳转、轻点隐藏控件。

本例的 [style.css](style.css) 只给返回、操作组和胶片条等控件加玻璃。19px 的背景模糊保留了湖水和极光的主色，饱和度调至 155%，再叠加暗底和边缘高光。鼠标经过时，小范围高光随指针移动。这里采用网页近似效果，未调用系统的折射材质。系统要求增强对比或降低透明度时，工具组改用实色底和高对比边界。

## 照片为什么能回到原位

[PhotoSwipe 的缩略图测量](https://github.com/dimsemenov/PhotoSwipe/blob/cd41cb587a460634e4cae53134f3d01d06e284a6/src/js/slide/get-thumb-bounds.js) 区分了可见裁切框和完整图像的投影边界。[opener.js](https://github.com/dimsemenov/PhotoSwipe/blob/cd41cb587a460634e4cae53134f3d01d06e284a6/src/js/opener.js) 管理开合状态、缩放及退化路径。[drag-handler.js](https://github.com/dimsemenov/PhotoSwipe/blob/cd41cb587a460634e4cae53134f3d01d06e284a6/src/js/gestures/drag-handler.js) 则把上下拖动退出和水平换片区分开。

- 本地 [app.js](app.js) 用一个 current 指向稳定的照片编号。收藏筛选只改变可浏览的编号集合。切换后用该编号找到网格目标，先把它滚回可视区，再读 getBoundingClientRect。不能一直记住最早点击的格子。
- transition 临时隐藏原缩略图，让同图的大图层在 480ms 内从测得的四边位置展开，回收用 410ms。照片保持居中裁切，先看到照片再出现工具栏。回到网格时把焦点还给目标。选择适应全图可以看清竖屏时裁掉的部分，返回网格会恢复填满模式。
- 滑动超过 40px 且横向距离更大时换片，向下超过 70px 可回到网格。操作手势用指针捕获，在手指离开画面后仍能收尾。按键、箭头与缩略图共用 change。减少动态效果时直接切到目标状态。

## 迁移和检查

先用明亮的雪山、暗夜和细碎的树林测试控件可读性。新图库若有几百张图，应将缩略图和原片拆开，预先解码相邻照片。当前九张图共用本地 WebP 文件。详情列出摄影师和分辨率，可另开标签页查看本地文件。

## 复用提示词

> 参考 23-lumen 做一个以照片为主的相册。只给导航和操作组加局部玻璃材质。按最后查看的照片定位回收目标，保持缩略图、收藏、键盘焦点和信息面板同步，支持轻点隐藏、触摸切图、减少动态效果和高对比模式。

## 摄影来源

全部按 [Unsplash License](https://unsplash.com/license) 使用。按相册顺序列出摄影师与原图。

1. [Andrew Svk · Moraine Lake](https://unsplash.com/photos/a-blue-lake-surrounded-by-mountains-and-trees-00VPCxkLBbo)
2. [Ben Wicks · Flakstad](https://unsplash.com/photos/lake-beside-mountain-covered-with-snow-under-aurora-borealis-B3nIwF01mx4)
3. [Simon Schwyter · Great Dunes](https://unsplash.com/photos/vast-sand-dunes-under-a-clear-blue-sky-egSgOK5gug8)
4. [Job Savelsberg · Vík](https://unsplash.com/photos/a-beach-with-waves-crashing-on-it-3AztZicWH_4)
5. [Marek Piwnicki · Dolomites](https://unsplash.com/photos/jagged-mountain-peaks-bathed-in-warm-sunset-light-TB1IaqcYNyM)
6. [Stefan Szankowski · Kvaløya](https://unsplash.com/photos/green-aurora-borealis-over-a-calm-lake-and-mountains-Pws2-4rSBQ0)
7. [Austin Schmid · Oʻahu](https://unsplash.com/photos/an-aerial-view-of-the-coastline-of-a-tropical-island-GVgg_oMyWEQ)
8. [Jacob Postuma · Valley of Ten Peaks](https://unsplash.com/photos/turquoise-lake-surrounded-by-mountains-with-logs-in-foreground-9p5lUMsIRtE)
9. [Jake Hinds · Lofoten](https://unsplash.com/photos/a-green-and-purple-aurora-over-a-snowy-mountain-range-hVQgJ6wXNpM)
