# 主页维护指南

## 最简单的修改方法

1. 打开 https://github.com/Songyue-Guo/Songyue-Guo.github.io/edit/main/_data/homepage.json 。
2. 修改文字；新增论文或动态时复制一条现有记录，改好后放在对应数组最前面。
3. 点 **Commit changes**，提交到 **main**，等待 GitHub Pages 自动更新。若未更新，查看仓库 Actions 是否为绿色。

日常只需修改这个文件。保留双引号、括号和逗号；数组最后一条后不加逗号。

## 日常更新

在 GitHub 网页上编辑 `_data/homepage.json` 即可更新个人信息、论文、动态、教育和奖励。提交到 main 后沿用仓库原有的 Jekyll / GitHub Pages 构建。无需 Node、React 或数据库。

- `name` / `chinese_name`：姓名；中文名默认留空，请自行填写。
- `email`：统一联系邮箱，当前为 `sguo349@connect.hkust-gz.edu.cn`；首页按钮及页底邮箱自动同步。
- `portrait`：头像路径；当前沿用旧站图片。
- `bio` / `background` / `headline`：简介、背景、首页研究标语。
- `people_links`：老师姓名与主页地址；简介、背景、教育经历和论文作者中的对应姓名自动变成链接。
- `topics`：研究方向，每项包括 `title` 和 `text`。
- `publications`：按展示顺序排列。新增条目复制现有记录，填写 `short`、`venue`、`topic`、`title`、`authors`、`summary`、`links`。主题筛选自动从 `topic` 生成。没有论文或代码链接就不添加对应链接。
- `news`：新消息放数组开头；日期以字符串形式填写。
- `education` / `awards` / `talks` / `experience`：对应栏目。

JSON 要求双引号；最后一项后面不加逗号。可运行 `python3 -m json.tool _data/homepage.json` 检查格式。

## 设计修改

`assets/css/research.css` 顶部定义浅色与深色配色变量。调整 `--accent` 可改变强调色，调整 `--bg` 可改变背景。

页面结构位于 `_layouts/research.html`。`_pages/about.md` 仍负责 `/` 路由和旧 `/about/`、`/about.html` 跳转。全部正文由 Jekyll 生成静态 HTML，关闭 JavaScript 仍然可读；JavaScript 提供主题切换、论文筛选、一次性滚动进入动画和阅读进度。

旧模板、旧图片和原有 Scholar 爬虫均保留。回滚本次 PR 即可恢复原主页。

## 发布前内容核对

1. 确认邮箱、头像和英文简介。
2. 补充博士入学年月及硕士毕业年月；当前使用不依赖未知日期的描述。
3. 补充近期论文完整题名、作者顺序、公开链接与会议信息。
4. 确认研究经历结束时间；旧站只有起始日期的条目保留起始时间，不声称仍在任职。

FQora 元数据来源：HKUST Research Portal，https://researchportal.hkust.edu.hk/en/publications/fqora-towards-fair-and-quality-based-online-data-marketplace/ 。其他历史记录来自原主页。本次没有加入未公开稿件、匿名审稿链接或未核实的录用条目。

## 本地验证

沿用原项目环境执行 `bundle exec jekyll serve`，访问输出地址。检查桌面与手机宽度、主题按钮和论文筛选。此次修改环境没有安装 Jekyll，完整构建仍需在原环境或 GitHub Pages 上检查。

## 设计来源

参考 Owen Ye 的研究条目层级、Frank Dou 的学术内容组织、Sixiang Chen 的个人介绍与研究分区。页面的布局、配色、装饰图形和实现代码重新设计编写，没有复制其源代码或图片。

## 动画维护（2026-10-19）

- 不需要额外动画库。滚动动画使用 IntersectionObserver 和浏览器原生 Web Animations API。
- 进入动画的时长为 640 ms，位移为 22 px，逐项间隔 65 ms（最多延迟 195 ms），在 `assets/js/research.js` 的 `reveal` 中修改。CSS 的 `.reveal-pending` 位移与之对应。
- 悬停、链接下划线、头像边框及短暂的数据流效果位于 CSS 末尾的 Motion 段。数据流只播放三轮。
- 新增论文、研究方向和动态会自动参加动画，无需逐条设置。
- 系统开启“减少动态效果”时停用动画；无 JavaScript、缺少浏览器动画支持或打印时正文仍可见。键盘焦点会立即显示对应条目。
- 内容仍然由 Jekyll 一次生成完整静态 HTML，动画只是阅读时逐项显现，不额外请求论文数据。
- News 可选填 `url`，自动成为可点击消息。
- `_layouts/research.html` 的 CSS / JS URL 使用版本参数，修改资源后可更新此参数避免旧缓存。

## 论文信息核对（2026-10-19）

FQora 保留已核实的完整题名和作者顺序，论文入口更新为用户提供的 ACM 页面。
Less Evidence, Better Answering: Gain-Aware Minimal Evidence Subset Selection for Medical QA 的完整题名由用户于 2026-11-10 确认，保留用户提供的 NeurIPS 2026 官方会议链接。作者顺序已按用户于 2026-11-11 提供的名单更新为 Songyue Guo、Zhao Chen、Caleb Chen Cao、Lei Chen。Project Page 指向 [MEGA 项目主页](https://mega-evidenceqa.github.io/)，Code 和 Data 使用该主页提供的仓库及数据目录链接。设置 `link_buttons: true` 可将论文的 `links` 显示为按钮，首项为主按钮。方法说明来自用户提供的 pipeline 图。

## 论文动画缩略图（2026-11-10）

这篇医学问答论文使用独立的 HTML / SVG 动画，无第三方动画库。日常数据仍在 `_data/homepage.json`：

- `"animation": "mega"`：使用当前证据选择动画（`mega` 仅为兼容旧代码保留的内部标识，不是论文名称）；删除这一字段即恢复原来的文字方框。
- `"animation_duration": 8000`：动画时长（毫秒），默认 8 秒。全部阶段按比例缩放。
- `highlights`：可选的方法要点数组，每项填写 `label`（短标题）和 `text`（说明）；页面自动显示在摘要下方。完整题名改 `title`，简述改 `summary`。
- 桌面端图文顶部对齐，右侧方法说明与配图并排；较窄屏幕自动改为上下排列，无需手动补空行。
- 动画进入视野自动播放一次，完成后保留完整的总结示意图；悬停可重播，也可用按钮暂停、继续和重播。
- 滚出视野或切换标签页时暂停；关闭 JavaScript 或启用“减少动态效果”时显示静态总结图。手机上图块放到论文文字上方。

实现文件：`_includes/paper-visuals/mega.html`（矢量场景）、`assets/css/paper-visuals.css`（尺寸与浅深色）、`assets/js/paper-visuals.js`（四幕时间线与播放控制）。

动画按提供的 pipeline 图展示候选证据、冻结 LLM 的中间隐藏层、四类 IGS 特征、FPTAS 证据子集选择及回答。A/B/C 和两个文档是互补覆盖关系的示意，不是数据集统计或新的算法保证；选择器仍标为 FPTAS，未改称 set-cover 算法。其余论文等待各自的方法图，再增加独立动画。

## 图文结合的论文展示（2026-11-11）

两篇近期论文均使用左侧 8 秒方法动画、右侧标题 / 作者 / 简述 / 方法要点与配图的结构。右侧图与文字并排展示，不再使用横跨整栏的白色图片框；点击配图仍可放大。

只需编辑 `_data/homepage.json`：
- `authors`：按顺序填写作者。已配置的老师姓名会自动带主页链接。
- `summary`：一句话介绍核心目标。
- `highlights`：两条简短方法说明，分别填写 `label` 和 `text`，配图自动排列在旁边。
- `figure`：`src`（图片路径）、`alt`（替代文字）、`width` / `height`（原图尺寸）和 `label`（查看入口文字）。删除该字段即可仅显示说明。
- `animation`：`mega` 对应医学问答动画，`fqora` 对应 FQora 市场动画。`animation_duration: 8000` 表示 8 秒。

FQora 动画与简化框架图按用户提供的 Figure 1 编写，展示 seller、arbiter、buyer、质量约束查询、价格锚点及 BPO 效用平衡。效用条只表示调整过程，不是实验数据，也不声称双方效用数值相等。简化框架图是可编辑 SVG，位于 `assets/images/papers/fqora-framework.svg`。

FQora 动画位于 `_includes/paper-visuals/fqora.html`。两套动画共用 `assets/js/paper-visuals.js` 的暂停、重播、视野与减少动态效果设置；医学问答动画的四幕逻辑保持不变。

## FedGR 与 FedAIM（2026-11-27）

- 两篇论文均使用相同的图文布局和 8 秒播放控制。`animation` 分别填 `fedgr` 与 `fedaim`。
- FedGR 的动画按“双重不均衡 → 客户端 unbalanced softmax → 服务器 gravitation regularizer → 总结”展开。动态图表示特征 / 参数学习，不表示修改或均衡原始数据。
- FedGR 框架图来自用户指定的官方仓库： https://github.com/Guosy-wxy/FedGR/blob/main/images/framework.png 。该旧地址已重定向到 Songyue-Guo/FedGR；本地保存适合网页的 WebP 版本。
- FedAIM 的论文入口已更正为 https://crad.ict.ac.cn/cn/article/doi/10.7544/issn1000-1239.202111090 ，替换原先错误的 Scholar 条目。
- FedAIM 内容按期刊论文核对：EMD 衡量分布偏置并划分客户端，极偏与非极偏服务器分别处理，基于信息熵交互模型参数。动画和配套 SVG 是方法示意，没有把异常设备识别或未核实的贡献度评分写成论文功能。
- 新组件位于 `_includes/paper-visuals/fedgr.html` 与 `_includes/paper-visuals/fedaim.html`。时间线共用 `assets/js/paper-visuals.js`，均可通过数据文件调整总时长。

核对来源：FedGR 官方 README 与 Springer 论文摘要；FedAIM 期刊论文摘要与 2023 年第 60 卷第 6 期目录。FedAIM 官方 PDF： https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.202111090.pdf 。

## Tarot-SAM3

- 录用消息按 2026 年归档，会议为 ICLR 2027。作者列表中前四位姓名后的星号表示共同一作，说明文字由 `author_note` 提供。
- News 使用 `url: "#tarot-sam3"` 跳到对应论文。该值去掉 `#` 后要与论文的 `id` 一致。`link_label` 可单独设置跳转文字。若筛选条件隐藏了这篇论文，点击时会恢复全部论文。
- `animation: "tarot"` 使用 `_includes/paper-visuals/tarot.html`，由现有播放器控制。8 秒示例从“什么装着咖啡？”推断杯子，展示候选掩码、正负点修正和最终选区。动画和 `assets/images/papers/tarot-sam3.svg` 均为说明原理绘制的示意图。
- [方法与公开代码](https://github.com/weimingz996/Tarot-SAM3_Code)目前仅发布了候选掩码生成模块。[论文预印本](https://arxiv.org/abs/2604.07916)与 [OpenReview 条目](https://openreview.net/forum?id=3vGg3lBGz0)分别对应预印本和会议版本。
