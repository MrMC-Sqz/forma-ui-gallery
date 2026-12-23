# 02 · Orbit 暗色工程看板

打开 [index.html](index.html)，按 `/` 搜索 `webhook`，点开唯一的任务，把状态从 Done 改成 Todo 并保存。进度从 30% 变为 20%，看板回到全部任务，并定位刚编辑的卡片。切换 List，状态仍然一致。数据仅在本次页面中生效，刷新恢复十条初始任务。My issues 对应 Maya Lin。

## 设计依据

- [Linear 的看板说明](https://linear.app/docs/board-layout)介绍了默认按状态分组、看板和列表共享排序以及按列创建任务。值得学习的是用户切换查看方式时，同一条任务仍有稳定的编号和状态。
- [Plane 分组表头源码](https://github.com/makeplane/plane/blob/8e60acef02337b41659a244d151deef742535de1/apps/web/components/issues/issue-layouts/kanban/headers/group-by-card.tsx)将标题、计数、折叠状态和新任务预设值分开传入。[任务卡源码](https://github.com/makeplane/plane/blob/8e60acef02337b41659a244d151deef742535de1/apps/web/components/issues/issue-layouts/kanban/block.tsx)分别处理任务标识、属性、快捷操作和拖放。
- 本地保留三列和任务编辑框，省去拖放和多人同步。用表单移动任务可以同时覆盖触屏和键盘。顶部紫色波形由本例的 SVG 曲线生成，品牌、数据和尺寸均为原创。

## 拆解与迁移

[style.css](style.css) 把层次压在三档深色里。底面用 `#111118`，导航稍亮，卡片抬到 `#1c1c27`。细边框分隔相邻任务。紫色只承担主操作、当前选择和周期识别，分类颜色收成 7 像素的点。扫读顺序依次是状态、标题、标签和负责人，因此标题用 14 像素，编号与标签用 11 像素。

[app.js](app.js) 的 `paint()` 从同一份 `issues` 推导结果。列计数跟随筛选，周期进度始终用全部任务作分母。列表仅切换布局类。1020 像素以下侧栏变抽屉，740 像素以下状态列纵排。任务标题允许长单词换行，避免编号或长路径撑开栅格。

迁到故障跟踪页时，用待分诊、处理中、已恢复替换三列，保留编号、严重度、负责人和进度口径。先定义恢复率分母，再决定列表筛选规则。给整张卡铺告警色容易淹没真正紧急的事项。

## 复用提示词

请读取 02 Orbit 的 README.md、style.css 和 app.js，把当前项目的流程做成暗靛色工作台。保持状态分组、编号对齐、全局进度与局部筛选分离，支持键盘编辑和手机纵排，沿用当前项目的数据与品牌。
