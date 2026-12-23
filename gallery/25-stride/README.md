# 25 · Stride 运动概览

双击 `index.html`。点周二，再点周三，观察三条弧线、数值和高亮柱如何同时变化。回到周六，选择 Edit goals，将 Active time 连减两次，预览会从达成一项变成两项。按 Save 才会更新主图。

页面使用虚构的一周数据，不连接设备或健康服务。目标数字只为检验交互而设，刷新后恢复默认值。

## 怎样让三项进度一眼可辨

[Apple Watch 的圆环介绍](https://www.apple.com/watch/close-your-rings/) 用固定的颜色和位置帮助用户快速识别三项进度。[iPhone 健身目标说明](https://support.apple.com/guide/iphone/adjust-your-activity-ring-goals-iph9a08e004e/ios) 则区分当天、每天及分日计划。Stride 只保留一周共用的每日目标，在编辑器底部标明生效范围，避免用户误解。

[Apple HIG 的 Activity rings 章节](https://developer.apple.com/design/human-interface-guidelines/activity-rings) 对官方组件的用途、数据含义和留白都有特定要求。Stride 是独立的 Web 图表练习。步数、活动时间和楼层分别使用青柠、珊瑚、亮蓝，图标与图表均为本地绘制。若在原生应用中展示 Apple 的健身记录，应回到官方组件及其使用指南。

## 为什么三幅小柱图要放在一起

[HIG Charts](https://developer.apple.com/design/human-interface-guidelines/charts) 和 [Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data) 讨论了图形标记、刻度、上下文和无障碍标签。在这里，圆环回答当天距目标还有多远，柱图回答这一周哪天最多。

- 圆环以各自目标为分母，显示到一整圈。超出目标时顶部箭头变为对勾，数字仍显示实际值。周六的 14 层对 12 层就是一个例子。
- 每行柱高按该项一周的最大值计算，只在同一行内比较。修改目标不会让历史柱高改变。三行的日期按列对齐，每一列都是整块可点的按钮，辅助技术可读出日期和三项数值。
- 手机改为上图下文，左右方向键、前后日期按钮与横拖大环都调用 `select()`。拖动每经过约五分之一图宽切换一天，最小间隔为 70 像素，纵向滚动留给浏览器。

## 圆环和动画的实现

[D3 的 arc 源码](https://github.com/d3/d3-shape/blob/main/src/arc.js) 把角度偏移四分之一圈，并单独处理整圈。这里的 `draw()` 从十二点方向起笔，用 Canvas 的锥形渐变沿弧线分配颜色。线宽 54，半径逐层减少 60，留下 6 个绘图单位的黑边。终点圆帽的阴影裁到前进方向，整圈达成后还能看出起点与终点的叠放关系。

[HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) 强调简短、有明确用途且不阻挡下一次操作的反馈。对照 [D3 的数值插值](https://github.com/d3/d3-interpolate/blob/main/src/number.js) 和 [立方缓动](https://github.com/d3/d3-ease/blob/main/src/cubic.js)，`painter()` 用 470 毫秒从当前画面过渡到目标值。连续切换会从中断那一帧接着画。首帧和减少动态效果模式直接呈现结果。

## 迁移与验证

编辑时复制目标数组到 `draft`，预览使用独立画布，取消或按 Escape 不更改正式值。移植到项目配额或学习时长页时，可沿用「实际值、目标、周趋势」三层数据关系，自定义更适合业务的图形和配色。用未达成、刚达成、超出及快速来回切换验证结果。

## 复用提示词

读取本目录的界面、样式与脚本，借鉴 Stride 的深色背景、单一大图、固定色序和等宽数字。每个图形都配精确文字，让日期选择同时更新图表与数值，编辑时可预览、取消与恢复。保留键盘和减少动态效果支持。
