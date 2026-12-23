# 19 · Nook 日夜阅读室

双击 `index.html`，把页首的小太阳切成月亮，再点亮阅读灯、放下百叶帘。按 Start the day 可依次恢复晨间设置。界面只模拟房间，不连接家电，刷新后恢复初始状态。

## 怎样让人看清开关状态和执行进度？

- [Galahhad 的日夜开关](https://uiverse.io/Galahhad/strong-squid-82) 把太阳、月亮、云和星星安放在同一条轨道里。[Galaxy 源码](https://github.com/uiverse-io/galaxy/blob/main/Toggle-switches/Galahhad_strong-squid-82.html) 用复选框的选中状态同时改变底色、圆盘位置和天空中的景物。这个例子最值得借鉴的是分层。Nook 将这一思路扩大到整间屋子，天体移动、墙面变暗和窗外景深都受一个夜景开关控制。
- [Praashoo7 的机械开关](https://uiverse.io/Praashoo7/witty-dodo-51) 用两层伪元素分别表现滑块和翻转的拨杆。[Galaxy 源码](https://github.com/uiverse-io/galaxy/blob/main/Toggle-switches/Praashoo7_witty-dodo-51.html) 为它们安排不同的位移和变换中心。这里将机械动作简化成手指压下时滑块变宽、松开时滑至另一端、圆点随后显现，节省小屏空间。
- [mobinkakei 收录的几何加载器](https://uiverse.io/mobinkakei/proud-ladybug-46) 标明原作者为 [Aaron Iker](https://codepen.io/aaroniker/pen/omvYNZ)。[Galaxy 源码](https://github.com/uiverse-io/galaxy/blob/main/loaders/mobinkakei_proud-ladybug-46.html) 让描边沿路径推进，并用关键帧配合圆点运动。Nook 的按钮保留一段弧线，借助 `pathLength="100"` 将路径长度归一化。改变虚线长度和偏移即可表现进度，无须转动整颗按钮。

[UIverse 首页](https://uiverse.io/) 页脚指向 [MIT 许可文本](https://opensource.org/license/mit)，[官方仓库许可文件](https://github.com/uiverse-io/galaxy/blob/main/LICENSE) 另列有版权声明。以上链接用于追溯学习来源。房间插图、交互脚本和控件样式均为本地原创。

## 从单个控件到整个场景

`app.js` 把夜景、阅读灯、百叶帘、风扇放在同一个 `room` 对象里。`paint()` 一次更新开关的 `aria-checked`、页面类名和启用数量。日夜是场景条件，计数时只统计三台设备。夜晚也能单独关闭灯，不会因为换了主题自动改掉设备状态。

`style.css` 把交互分成三种速度。按下只需 120 毫秒，滑块在 290 毫秒内移动 21 像素，室内光线用 760 毫秒过渡。SVG 里的天空、山景、家具和灯光独立绘制。窗帘沿竖直方向移动，使用拱窗轮廓裁切。扇叶停止时暂停动画，保留当下角度。

## 迁移与验证

一键作息从 0、160、290、370 毫秒依次切换场景、灯、风扇和窗帘。窗帘动画再用 820 毫秒，故按钮在 1190 毫秒时结束忙碌状态。期间手动点任一开关会取消余下步骤。试着在启动后立即切换风扇，确认稍后百叶帘不会被旧指令放下。启用减少动态效果后直接到达最终状态，风扇仍可通过开关位置和数量辨认。

迁移到真实设备时，用设备回执结束忙碌状态，单独处理离线与超时。界面上的动画时长只适用于本地演示。这里使用原生按钮，整行可点，Tab 聚焦后可用空格或回车切换。

## 复用提示词

阅读本目录的 HTML、CSS 和脚本，用 19 号 Nook 风格制作我的场景控制页。每个开关都要有明确的视觉后果。保留分层插图、快按压与慢环境反馈、可打断的一键动作，并验证连续切换、键盘和减少动态效果。
