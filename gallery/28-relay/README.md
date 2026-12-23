# 28 · Relay 异步部署按钮

打开 `index.html`，修改项目名并选择测试环境，打开「模拟一次构建失败」。开始部署后连续点击两次，等到界面提示超时，再按回车重试。查看结果时应出现任务编号 `RLY-0002`，项目名、分支和环境仍是最初的选择。

## 从设计规范到实现

[Carbon 的行内加载指南](https://carbondesignsystem.com/components/inline-loading/usage/) 把处理、成功与失败放在发起动作的位置。[InlineLoading 源码](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/InlineLoading/InlineLoading.tsx) 依状态分别渲染旋转图标、完成标记或错误标记，并在成功之后安排回调。Relay 让成功状态持续到用户主动查看结果或修改配置，方便人离开屏幕后回来核对。

[React Aria 按钮文档](https://react-spectrum.adobe.com/react-aria/Button.html) 强调等待期间保留键盘焦点。[Button.tsx 源码](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/Button.tsx) 在等待时抑制交互、设置辅助技术可读的状态，并将提交按钮临时改成普通按钮，防止输入框回车触发隐式提交。本例的 `display()` 和表单提交处理函数分别承担界面反馈与请求拦截。

[GOV.UK 按钮设计指南](https://design-system.service.gov.uk/components/button/) 也讨论了重复点击。[对应实现](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/button/button.mjs) 允许在一秒内抑制重复操作。部署时长不固定，因此这里用整个任务是否仍在执行来判断能否再次提交。

## 按钮如何告诉用户下一步

- **开始。** 深色背景上只有一个高亮实心按钮。固定 54 像素的最小高度，为进度和错误文字留出空间，避免重试时点击位置突然变化。窄屏将示意图移到表单上方，按钮保持全宽。
- **等待。** 提交后先保存表单快照，禁用配置区。主按钮保留焦点，轮换显示校验、构建与发布。背景进度按阶段推进，右侧图形同步展开。打开减少动态效果后，按钮文字和各阶段状态仍会更新。
- **失败。** 显示失败环节、配置是否保留和可执行的动作。一次性故障开关自动复位，用户可以立刻重试。若输入本身无效，错误位置靠近输入框，并直接将焦点移回需要修改的字段。
- **成功。** 按钮变成「查看部署结果」，继续按回车只会打开结果弹窗。修改配置后才恢复「开始部署」。用 Escape 关闭弹窗，浏览器会将焦点还给触发按钮。

## 验证与边界

`check.cjs` 在等待时额外触发点击和 `requestSubmit()`，再检查重试编号，验证入口是否只接受了一次提交。示例以本地定时器模拟各阶段，进度仅作演示，不读取仓库、不上传配置、不发起云端部署。迁移到真实服务时应使用任务回执推进阶段，服务端还要识别重复请求。超时后先核实原任务状态，避免重复发布。

## 复用提示词

阅读本目录的 HTML、CSS 和脚本，沿用 28 号 Relay 的异步按钮机制。让主操作原位展示等待、失败、重试和结果，保留输入与键盘焦点。明确哪些错误需要修正输入，哪些允许直接重试。验证连按、回车、移动端及减少动态效果。
