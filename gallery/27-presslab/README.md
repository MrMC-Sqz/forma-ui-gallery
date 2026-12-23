# 27 · 按钮实验室｜Presslab

[打开实验室](index.html)。先点橙色按钮，观察文字从「导出文件」变为「处理中」和「已完成」时，周围的位置有没有改变。再点「按下」，让手指离开屏幕，切换样式。这样能同时比较实体键的行程、扁平按钮的缩放、硬阴影的消失方向。

## 选样式时先看周围

[Carbon 的按钮使用指南](https://carbondesignsystem.com/components/button/usage/) 对主操作、次操作和危险操作做了区分。[Apple 按钮指南](https://developer.apple.com/design/human-interface-guidelines/buttons) 建议用样式区分一组选择中的优先项。试着把实验室里的八款按钮都改成「保存更改」，先看哪个能从内容中被找到，再看它会不会盖过内容。

| 样式 | 适合放在哪里 | 需要检查的细节 |
| --- | --- | --- |
| 01 立体键帽 | 录制、领取、打印等单一动作 | 下沉后热区保持不动，侧边和投影一起缩短 |
| 02 实色胶囊 | 开始试用、提交订单 | 先遮住图标，文字能否独立说明动作 |
| 03 光晕渐变 | 深色创作区的生成入口 | 检查亮边和白字之间的底色，等待时还要有文字 |
| 04 磨砂玻璃 | 叠在封面上的播放键 | 在最亮和最暗的照片上都读一次，关闭模糊再读一次 |
| 05 硬边撞色 | 挑战、促销等轻松场景 | 影子向右下，键面也向右下压，避免反向滑动 |
| 06 浅色填充 | 同一工作区内重复的新建和整理操作 | 浅底仍需深字，别和禁用态混淆 |
| 07 编辑风格 | 展开摘要、查看样章 | 保留足够的热区。若跳转到新地址，请用带 `href` 的链接 |
| 08 警示描边 | 明确标有后果的移除操作 | 可撤销和不可恢复的操作要分别设计，参考 [31 影像档案](../31-archive/index.html) |

实操以外的六项会保持指定画面，方便逐款比较。「焦点」只展示外圈。用 Tab 真正移动焦点，再按空格或回车验证功能。「等待」「成功」「禁用」处于锁定预览时不能提交，点「实操」可随时恢复。切换样式会保留每一款刚才的修改，恢复默认只重置当前款式。手机上可以横滑样式库。

## 从输入到反馈

1. [Josh W. Comeau 的立体按钮实验](https://www.joshwcomeau.com/animation/3d-button/) 把交互区域和可移动的表面拆开。[Codrops 的悬停实验](https://tympanus.net/codrops/2021/02/17/ideas-for-css-button-hover-animations/) 展示了不同的装饰层变化。这里让 `button` 接收输入，`.pl-face` 和内部图标分别移动。悬停只给支持悬停的设备，键盘通过 `:focus-visible` 保留外圈。按下过渡 48ms，释放 160ms，都是本例的选择。
2. [WAI 按钮模式](https://www.w3.org/WAI/ARIA/apg/patterns/button/) 说明激活按键与切换按钮的状态。[React Aria 的 useButton](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/button/useButton.ts) 对原生按钮和其他元素分别设置属性，再合并焦点和按压处理。实验室直接用 `button type="button"` 接收 `click`。在键盘事件里再写一次提交容易重复执行。
3. [MUI 的 Button 源码](https://github.com/mui/material-ui/blob/master/packages/mui-material/src/Button/Button.js) 把 `loading` 和 `disabled` 合并传给底层按钮，并按位置放置进度标记。[React Aria 的等待示例](https://react-aria.adobe.com/Button) 在等待期间保留焦点。本例的 `setPhase()` 为等待设置 `aria-busy` 与 `aria-disabled`，同时由 `connect()` 检查并拦截再次激活。单独设置 ARIA 属性不能阻止点击。真正不可用时用原生 `disabled`。
4. `markup()` 把三个文案放进同一个网格单元，用 `visibility` 切换，最长的一项一直参与计算。按钮外另放 `role="status"` 报告进度，不用抢焦点。[状态消息指引](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) 解释了为什么需要让辅助技术读到这些变化。

## 带回项目

点「获取代码」，选择组合片段、单独的 CSS 或 HTML。组合片段可直接放入普通页面，含图标和交互样式。实际请求由业务接管。等待时同时设置 `aria-busy="true"` 和 `aria-disabled="true"` 并拦截重复执行。完成时移除忙碌状态，短暂添加 `data-done`，允许重试前再解除锁定。多个同款按钮若需不同参数，为每一份样式和 HTML 更换匹配的类名。

「下载网页」生成一个离线可运行的 HTML，包含本例的模拟反馈。放大倍率只影响预览，显示的宽高来自未缩放的按钮，窄屏会自动降低倍率。高度调节范围 44–64 CSS 像素，文案上限 8 个 UTF-16 单元。请在目标背景和实际语言下重新核对对比度、断行和外圈，特别是玻璃和相邻透明背景。

所有款式共用 920ms 模拟等待和 1400ms 结果展示。按钮中的导出、生成和删除仅展示状态，实验室右上角的「获取代码」才会提供真正的下载。刷新后参数重置。完整的失败处理见 [28 部署控制台](../28-relay/index.html)。

## 复用提示词

参考 27 号 Presslab 的 02 实色胶囊做主按钮，06 浅色填充做次操作。两者等高，长文案切换时位置稳定，按下后移出可取消，键盘焦点清晰。提交接入真实请求，等待时拦住重复输入，失败后保留信息并给出下一步，减少动态效果时仍显示完整文字。
