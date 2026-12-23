# 08 · Pulse 荧光监控仪表盘

打开 [index.html](index.html)，点右上角暂停，再在 5m、15m、1h 之间切换。此时末端读数保持一致，历史覆盖范围和采样间距随之变化。鼠标划过、触屏轻点，或聚焦折线图后按方向键可以查看样本。所有数据均为模拟值，每三秒更新一次，不能用于判断实际 NPU 的性能或功耗。

## 设计依据

- [Grafana 时间序列文档](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/time-series/)解释了时间轴、数值轴和多个数值字段的对应关系。每个时刻有多项测量，用户需要能在同一个时刻比较它们。
- [TimeSeriesPanel 源码](https://github.com/grafana/grafana/blob/main/public/app/plugins/panel/timeseries/TimeSeriesPanel.tsx)先接收数据和时间范围，再调用 `prepareGraphableFields` 整理可绘制的字段，并对带时间偏移的比较数据判断是否需要对齐。这个分层能避免把查询逻辑塞进画线函数。
- 本例省去数据源和插件，用原生 SVG 表达趋势和分段仪表。黑绿配色、仪表角度、分段数和设备负载模型都是本地选择。

## 拆解与迁移

[style.css](style.css) 使用低亮度绿灰网格，荧光黄绿和青色只突出数据。仪表和折线承担主要信息，标题压至 17 像素。数字采用等宽字形或等宽数字特性，更新时列宽保持稳定。小屏把四个摘要改成两列，仪表移到折线下方，隐藏部分时间刻度，保持数据点数量。

[app.js](app.js) 的 `sample()` 把时间映射成一组读数，`render()` 按选定时间窗取 121 个等距样本，`inspect()` 直接按样本索引读取两条曲线。主图纵轴固定 0 至 100%，适合比较两个利用率。摘要小图单独缩放，只用于观察近期趋势。分段表盘用 `pathLength` 把圆弧映射到 60 格。

改做推理服务监控时，吞吐和延迟的单位不同，宜分开展示并共享时间轴。真实采样出现空缺时应保留断点。若时间间隔不均匀，要按时间戳决定横坐标和最近点，不能直接沿用本例的等距索引。

## 复用提示词

参考 08 Pulse 的 README.md、style.css 与 app.js，按摘要、趋势、设备明细组织性能数据。保留克制的网格和高对比度曲线，明确指标单位、时间窗、采样口径和数据来源，并支持暂停、触屏与键盘查值。
