# 31 · Archive 影像档案

双击 `index.html`，把第一张作品移至回收站，再切去看第三张。点浮层上的「撤销」，原作会回到第一位。接着再移除一次，打开回收站，点「永久删除」并按 Escape，检查作品是否保留，以及键盘焦点落在哪里。

页面只在内存里改变照片的展示状态，没有删除本地文件的能力。刷新后恢复初始六张作品，所有照片移除后还可以重置演示。

## 为什么两次删除要区别对待

[W3C 的数据误操作说明](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) 给出了可逆操作和事前确认等选择。[Apple 照片的删除与恢复流程](https://support.apple.com/en-us/104967) 也把最近删除的项目单独保留，允许用户找回。本例只借鉴分阶段处理的方式，不模拟云同步或到期清理。

- **日常整理。** 黑色主按钮写明「移至回收站」，点击后直接移入。浮层显示具体名称并提供撤销，键盘可按 Command+Z 或 Ctrl+Z。浮层在关闭、下一次移除或选择集合后消失，之前的作品依然能从回收站恢复。
- **最后一步。** 只有进入回收站后才出现「永久删除」。[GOV.UK 的警示按钮指南](https://design-system.service.gov.uk/components/button/) 和 [Carbon 的确认弹窗指南](https://carbondesignsystem.com/components/modal/usage/) 强调根据后果区分动作。这里用红色实心按钮标记最终确认，同时展示缩略图、作品名和作用范围。
- **安全退出。** [W3C 模态对话框模式](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) 说明了初始焦点和退出时的处理。打开弹窗后先聚焦「取消」，避免用户连续按回车误删。取消或 Escape 回到原入口，确认后把焦点放到下一张的恢复操作。回收站已空时，则落到空状态里的可用按钮。

## 从源码学到什么

[Radix AlertDialog](https://github.com/radix-ui/primitives/blob/main/packages/react/alert-dialog/src/alert-dialog.tsx) 在打开弹窗时引用取消按钮并主动聚焦。[Dialog](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) 在关闭时处理触发器的焦点恢复。本地直接用原生 `dialog`，在 `cancelRemoval()` 里统一处理点击取消和按 Escape。只有确认按钮的事件处理函数能改变最终移除集合。

[Radix Toast](https://github.com/radix-ui/primitives/blob/main/packages/react/toast/src/toast.tsx) 会在悬停和聚焦时暂停倒计时。Archive 的单次撤销没有倒计时。`lastMove` 保存被移走的作品编号，`pending` 锁定正在确认的对象，二者都不依赖后来选中的照片。恢复时只改变编号集合，重新按原始记录筛选，因而原顺序不变。

## 迁移与资源

主图的纸白边框和窄衬线标题模拟画册展签，底部胶片条让用户始终看得见相邻作品。迁移到批量删除时，确认框应列出数量和足以识别的对象，服务端返回结果后再更新集合。若涉及共享相册，还须说明其他成员会受到什么影响。

页面以相对路径复用 `../23-lumen/` 的照片，依照 [Unsplash License](https://unsplash.com/license) 使用。移出画廊时需保留对应文件或同步改写路径。

- [Marek Piwnicki · 多洛米蒂山脉](https://unsplash.com/photos/jagged-mountain-peaks-bathed-in-warm-sunset-light-TB1IaqcYNyM) · alps.webp
- [Job Savelsberg · 维克海岸](https://unsplash.com/photos/a-beach-with-waves-crashing-on-it-3AztZicWH_4) · coast.webp
- [Simon Schwyter · 科罗拉多沙丘](https://unsplash.com/photos/vast-sand-dunes-under-a-clear-blue-sky-egSgOK5gug8) · dunes.webp
- [Andrew Svk · 梦莲湖](https://unsplash.com/photos/a-blue-lake-surrounded-by-mountains-and-trees-00VPCxkLBbo) · moraine.webp
- [Austin Schmid · 瓦胡岛](https://unsplash.com/photos/an-aerial-view-of-the-coastline-of-a-tropical-island-GVgg_oMyWEQ) · oahu.webp
- [Ben Wicks · 弗拉克斯塔](https://unsplash.com/photos/lake-beside-mountain-covered-with-snow-under-aurora-borealis-B3nIwF01mx4) · flakstad.webp

英文标题使用 [Instrument Serif](https://github.com/Instrument/instrument-serif)，字体文件位于 `../01-trails/InstrumentSerif-Regular.ttf`，同时保留 [OFL 许可](../01-trails/OFL.txt)。

## 复用提示词

读取本目录的 HTML、CSS 和脚本，采用 31 号 Archive 的浅色画册布局，保留大图、展签和胶片条。常规移除允许撤销并可在回收站恢复，最终删除前明确对象和影响范围，默认聚焦取消。逐一验证换图后撤销、关闭提示后恢复、Escape、焦点回归及最后一张作品移除后的状态。
