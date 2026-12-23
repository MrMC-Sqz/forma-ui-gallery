# 22 · Aperture One 随身相机

打开 [index.html](index.html)，左右拖动相机，停在能看见拨轮的位置。换颜色时留意拨轮的位置。点「镜组」，再在镜片分开的过程中切换到「背面」。最后打开「选配」，换颜色和容量，试一次取消，再试一次完成。

## 怎么让人先看懂产品

对照 [AirPods Max 产品页](https://www.apple.com/airpods-max/) 和 [MacBook Air 产品页](https://www.apple.com.cn/macbook-air/)，先看产品名、短句和实物大图分别讲了什么，再看什么时候需要展开细节。进入[选购页](https://www.apple.com.cn/shop/buy-mac/macbook-air)之后，用户要比较具体配置，选项和结果就比宣传语重要。

这里把相机放在一整块浅底中。只留一行品名、一句用途和一个实物展示区。技术规格、存储容量按需打开。标题用系统字体，限制字号为视口宽度的 10%、短视口高度的 11% 和 124px 中最小的值。手机改用宽度的 13.4%。短拉丁品名收紧字距，中文只微调。参考 [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) 检查不同尺寸下的可读性。字号和间距是这张网页的取值。

在 [style.css](style.css) 中，分段控件外框总高 44px，内侧留 4px。内层选中条高 36px。两层胶囊的有效半径分别为 22 和 18px，左右端圆心重合。这个例子可以对照 [WWDC 的界面几何讲解](https://developer.apple.com/videos/play/wwdc2025/356/)。把外框高度改成 52px 试试，若仍留 4px，内层应该改多高？

## 哪些变化交给用户控制

- 切换视角时，[app.js](app.js) 的 show 从当前角度出发，利用 atan2(sin(a), cos(a)) 取两角之间的短路径。例如从 170° 转到 −170°，只走 20°。视角转动通常用 680ms，查看背面或大角度转动用 860ms。拖动会立刻接管水平方向，镜片仍能完成分离。再次选模式会取消上一段过渡。
- 选色只换机身材质，保留角度、展开程度和相机距离。在同一光线下，才容易比较颜色。进入「选配」时记录原始选项，弹窗内即刻预览。Esc 或关闭恢复之前的配置，「完成选配」才保留当前选择。
- 画面聚焦后，左右键旋转，按住 Shift 微调。Home 和 End 回到外观与背面。系统偏好减少动态效果时，视角直接切换。手指竖向动作留给页面。参考 [Motion](https://developer.apple.com/design/human-interface-guidelines/motion) 中关于可取消和可选动效的建议。

## 三维画面如何组成

[建筑手记](../13-atelier/index.html) 用已有影像安排镜头，这里用 [camera.js](camera.js) 从几何体搭出模型。外壳是圆角长方体，拨轮齿纹共用几何体和材质。镜组有四个可分离部件，各自沿镜头的局部轴移动。镜片反光、铭文、背屏图案都由 Canvas 绘制。

- [RoundedBoxGeometry](https://github.com/mrdoob/three.js/blob/r178/examples/jsm/geometries/RoundedBoxGeometry.js) 按面法线调整立方体边角并限制半径。先观察平面和边缘交接处的细亮线，能判断圆角是否足以接住光。
- [RoomEnvironment](https://github.com/mrdoob/three.js/blob/r178/examples/jsm/environments/RoomEnvironment.js) 用灯和明暗不同的面构造反射环境。给机身金属降低粗糙度时，观察条形高光如何收窄。换色比较时不要同时换灯。
- [按需渲染示例](https://github.com/mrdoob/three.js/blob/r178/manual/en/rendering-on-demand.html) 展示在有变化时请求绘制。本例由拖动、换色、视角过渡和尺寸变化触发，不闲置自转。WebGL 2 不可用或上下文丢失时，改用预先从模型导出的九张静态视图，可切换颜色和模式，不能自由旋转。

## 迁移与提示词

> 用 22 号的单品首屏布局做一页设备介绍。让产品占据中心，统一光源和镜头，换规格保留当前视角。提供细节视图、撤销选配、键盘控制和无 WebGL 时的静态图。使用实际产品的模型、规格和文案。

相机、参数、镜片组和示例价格为原创概念演示，不代表真实在售产品。页面不下单，刷新清空选配。随附 three.js r178 的离线构建，见 [入口](vendor/bundle.mjs) 和 [MIT 许可](vendor/THREE-LICENSE.txt)。仅在需要重建时，使用 three 0.178.0 和 esbuild 0.25.6，以 vendor/bundle.mjs 为入口，输出全局名 Studio 的 IIFE。改动模型后可运行 [静态预览工具](../tools/camera-views.cjs) 的 --render 选项。
