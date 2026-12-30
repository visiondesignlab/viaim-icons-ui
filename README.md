# viaim Design

线上站点部署目标为 **https://design.viaim.cn/tools/**。工具应用独立构建和版本管理，由 [设计平台](https://design.viaim.cn/) 托管发布产物。上线步骤、OSS 隔离目录与回滚说明见 [部署文档](deployment/README.md)。实际发布状态以线上 `release.json` 和部署记录为准。

[图标](index.html) · [文档](docs.html) · [圆角实验室](corner-lab.html) · [产品界面](product-ui.html)

解压后在 Chrome 打开 [index.html](index.html?style=line)。图标的浏览、预览和导出可直接离线使用。产品界面需要在解压目录运行 `python3 scripts/dev320/serve.py`，然后打开 [本地产品界面](http://127.0.0.1:43127/product-ui.html)。访问 Skill 和 Kubai Icons 等外部链接需要联网。

[线性图标库](index.html?style=line) · [viaim 业务图标](index.html?style=line&category=business) · [24 px 线性基准](index.html?style=line&variant=line&size=24&stroke=2&color=%23343731&look=100,100,100,round&point=0) · [资源工作台](studio.html?view=dev320-24)

[本次新增 120 枚](index.html?category=new&style=line) · [新增图标清单](design/dev320/新增图标清单.csv)

本次补充 66 枚业务图标、54 枚通用图标，覆盖双设备配对、录音分组、转写优化、耳听翻译、批量文件操作等。仅借用原清单的名称和功能定义，来源中仅有实心或带角标版本的独立功能也重新绘制了基础图形。品牌、选中、禁用、纯状态和角标变体均未单独入库。

## 浏览与交付

[使用文档](docs.html)支持搜索正文、按章节跳转和复制 SVG 示例。图标页搜索框旁可在「浏览」和「工作台」之间切换，两种模式共用当前关键词。「Skill」和「鸣谢 Kubai Icons」在图标库左栏底部，手机端从「更多」进入。

1. 434 枚基础图标分为 18 类。展开「图标合集」可按录音与转写、会议效率等 9 个场景选用。按 `/` 搜索中文名、英文 ID、用途或原资源名。在任意分类、合集或收藏中搜索都会检索全库。清空关键词或按 Esc 可回到原分类。手机从底部打开分类。展开后 30 个入口使用图库里的 18 px 图标，随风格和配色变化。亮度不足时，分类图标会单独调整明度。
2. 主图标库初始为 32 px 线性图标，线宽 1.75，默认颜色 `#64748B`。切到分层或双色时首次默认用混合色，手动选色后三种样式沿用所选颜色。点色板末尾的加号可输入 viaim 橙 `#FF3B0F`。浏览器在本地记录选择。
3. 「风格引擎」可在圆润、中性、利落、锐利之间连续调节，也可展开分别设置圆角、曲率、间距和端点。点「应用风格」复制当前绘制参数，或恢复初始样式。预览链接使用本机工作台地址，不是公开网址。
4. 点击图标查看 16、24、32、48 px 预览。复制 SVG 按钮旁的箭头提供五种下载格式。详情内单独试调的参数只作用于当前预览及单图导出。
5. 右上角的下载菜单打包**当前筛选结果**。使用图标数量右侧的「多选」或收藏后，底部「下载」打包**已收藏图标**。两个入口均使用图库当前的样式、大小和颜色。要拿到三种样式的基准文件，选择「全量三种样式」。
6. [工作台](studio.html)提供图标编辑和单图导出。[圆角实验室](corner-lab.html)可选择 12 个闭合图形和 6 个开放路径，在调整半径时查看 24 px 实际尺寸。可以拖动滑块，也可以直接输入半径、线宽、补偿比例或内角，按回车确认，按 Esc 撤销当前输入。

## 产品界面

在顶部进入 [产品界面](product-ui.html)，窄屏从右上角「更多」进入。搜索页面编号、名称或所属模块，点图片进入大图。放大后可拖动，支持双指缩放、滚轮、加减键和数字 0 复位。按 Esc 返回。主面板与大图同步设置。复制链接能保存页面、搜索词、机型、视角、颜色、语言、样式和倍率，勾选与底色仅在当前标签页内保留。

- Capture V7 完整图库包含 10,097 条来源记录、10,040 张去重后的原图和 1,496 个页面组，覆盖 8 种语言、4 款来源设备、7 种屏幕尺寸，以及国内、海外和应用市场素材。
- 卡片默认显示语言、机型、视角、地区和用途标签，自动换行；查看版本按钮在卡片底部整行对齐。默认按页面归组；点击「查看全部版本」展开来源记录，也可切换「全部截图」。仅字节完全相同的 PNG 共用一份 OSS 文件，保留每个来源节点和状态，不按视觉相似度删除记录。
- 支持语言、机型、视角、地区、用途和页面名/节点编号搜索。每页最多 24 张卡片，翻页替换 DOM；预生成 WebP 缩略图用于列表和普通预览，优先读取同站点缓存；放大或下载时才读取 OSS 原图。搜索和筛选在滚动时固定于顶部。
- 默认使用「原始截图 · 无机模」。原图倍率由来源决定（iPad 为 @2x，其余为 @3x），该倍率下载与原文件逐字节一致。选择其他倍率可缩放导出；机模合成保持完整画面、等比适配，避免 Pixel 和 Duo 尺寸差异导致拉伸。
- 图库截图锁定来源机型与方向，可选择该机型同方向的外框颜色和可用阴影。切换到另一张真实来源截图时才更新机型/方向；混合机型 ZIP 逐张保持各自配置。图库内不再使用旧 3.1.0 样片或自动重排模拟截图。
- 收藏按来源节点保存。「选择本页」只选择当前最多 24 张代表截图，批量 ZIP 每次最多 24 张；页面组中的其他版本需展开后选择，避免万张图在浏览器内一次打包。
- 「上传截图」、拖放和粘贴保留，可单独调整机模及语言标注。导入文件仅在当前标签页处理，刷新或关闭后清除，不写入 OSS。
- 本地清单见 [catalog.json](assets/product-ui/catalog.json)。V7 原图和缩略图不进入 Git，存放于独立 OSS 前缀；发布包附带经过校验的缩略图缓存。导入命令与发布步骤见 [部署说明](deployment/README.md)。
- 运行 `node scripts/dev320/product-library-qa.cjs` 验证完整图库、分页、参数兼容、原图字节、ZIP 与真实菜单；用 `PREVIEW_URL` 指向候选或线上地址。早期基于六页样片的测试与排版脚本仅供历史参考，不再用于 V7 发布。

## 国内 3.2.0 全量图标

[打开工作台](studio.html) · [下载静态 SVG 合集](review/viaim-dev320-24px.zip) · [查看来源映射](design/dev320/映射清单.csv)

来源为国内 iOS 分支 `dev_inland_3_2_0` 提交 `8b1f0e97`。当前功能图标对应 445 个本地资源名、458 条跨端记录，另有 235 个 SF Symbols 名称和 54 个 Swift 组件。工作台也收录了原盘点附录里的 31 条 H5 图形记录、1 条补充原生图标和 40 条动效来源记录。设备照片、引导插画、骨架屏与整段演示动效在原始盘点中单列。在线下发的图片和运行时文本由调用端提供。

共用语义合并后，该视图展示 86 个业务图形和 348 个通用图形。图标支持搜索原资源名、SF Symbols 名、Swift 组件名及中文用途。[资源工作台](studio.html?view=dev320-24)详情里的「3.2.0 来源」列出调用关系，组合组件可切换关联图形。业务清单仅提供名称及功能定义，绘制入口使用 Kubai Skill。

本轮使用本机 Kubai Skill 提交 `2c814abb9264`。434 个基础图标各有一份 24 单位矢量母稿。三种样式共用主体轮廓与部件位置。双色面性使用 Kubai 16 单位网格，分层动态使用 Kubai 分层渲染器。编号使用 Inter 数字轮廓，许可见 [Inter OFL](vendor/inter/LICENSE.txt)。图库和交付包只收录基础功能与内容类型。SVG 合集含标准图形及按原名排列的线性资源，默认 24 px、2 px 线宽。单个图形也可直接从工作台导出。

## 24 px 视觉复查

原有图标共 314 枚，其中 87 枚调整了轮廓、字形或部件间距。[查看 87 枚调整前后](review/original-optical-pass.png)。原有图标的八张分层动作校样可用 `ICON_GROUP=original node scripts/dev320/review-motion.cjs` 重新生成。

[第 1–40 枚](review/original/motion-1.png) · [第 41–80 枚](review/original/motion-2.png) · [第 81–120 枚](review/original/motion-3.png) · [第 121–160 枚](review/original/motion-4.png) · [第 161–200 枚](review/original/motion-5.png) · [第 201–240 枚](review/original/motion-6.png) · [第 241–280 枚](review/original/motion-7.png) · [第 281–314 枚](review/original/motion-8.png)

新增 120 枚的首轮复查中，65 枚调整了轮廓或部件位置。这一轮另校正了查找耳机、AI 播放、桌面智能体和视频播放的内部线条。[查看调整前后](review/new-optical-pass.png)。分层动作校样包含静止、约 17%、33%、50% 四个时刻，并附深色背景预览。后半程沿原路径返回。运行 `node scripts/dev320/review-motion.cjs` 可以重新生成三张校样。

[第 1–40 枚](review/motion/motion-1.png) · [第 41–80 枚](review/motion/motion-2.png) · [第 81–120 枚](review/motion/motion-3.png)

新增图标 [1](review/new-styles-1.png) / [2](review/new-styles-2.png) · [调整前后](review/optical-pass.png) · [业务图标](review/dev320-styles.png) · 通用图标 [1](review/common-styles-1.png) / [2](review/common-styles-2.png) / [3](review/common-styles-3.png) / [4](review/common-styles-4.png) / [5](review/common-styles-5.png) · [分层动作](review/layered-outline.png) · [字典](review/dictionary-styles.png)

预览按原尺寸查看。线性主线与分层外轮廓均以 24 px 下 2 px 为基准。层次主要通过填充明度区分。字典字形使用 1.6 px 内笔画，文件扩展名使用 1–1.1 px 字笔画，避免小字号下的字母粘连。调粗线性主线时，文件扩展名的笔画上限为 1.18 px。

## 参数与导出

- [24 px 业务线稿视图](index.html?view=business-line-24) 展示业务图标。此视图保留 24 px、2 px 的单色线性。
- 业务和通用图标均提供分层动态、双色面性、线性，线性提供单色和双色线。旧链接或本地偏好中的实心和填充预设自动切回单色线性。所有样式均使用无阴影 SVG。浏览尺寸可在 16–64 px 之间调节，切回 24 px 可核对实际大小。
- 新版可调尺寸 16–64 px、线宽 0.25–3、十六进制颜色与动效时长 400–1800 ms。分层外描边以 24 px 为基准固定为 2 px，按显示尺寸等比缩放。缩放动作逐帧补偿线宽。详情左侧提供放大预览和四档实际尺寸。工作台可调至 128 px。
- SVG 输出当前参数的静止矢量，PNG 输出相同尺寸的透明位图。动态 SVG 自带逐帧矢量与 CSS，能够在支持 SVG 动画的浏览器内独立循环播放。启用减少动态效果时显示静止帧。
- React 和 Vue 下载自包含组件。它们内嵌所选参数的动态 SVG，支持运行时传入 `size` 和 `alt`。代码区另提供 Svelte、Solid、HTML、JS、SwiftUI 片段和两种 SVG 源码。SwiftUI 示例使用同名静态 SVG 资产，先将下载文件加入 Xcode 资产目录。
- 设计工具使用静态 SVG。图标按钮的可访问名称由业务界面提供。分层缩放时应在最终使用尺寸上检查电平、键位与文字行之间的留白。

## 重建 3.2.0 资源

在项目根目录运行 `python scripts/dev320/build.py "/path/to/图标盘点目录"`。构建使用包含 `产品图标清单.xlsx` 的原始盘点目录、本机安装的 Kubai Skill 和 Python 3。构建脚本更新图标名称、分类和来源映射。新增定义保存在 `design/dev320/extra-*.json`，每条引用指向原工作簿的表号和原始标识，母稿对应 `src/glyphs-extra-*.js`。业务母稿见 [glyphs-viaim.js](src/glyphs-viaim.js)，通用母稿分布在 [A–E](src/glyphs-a-e.js)、[E–M](src/glyphs-e-m.js) 和 [M–Z](src/glyphs-m-z.js)。

安装 esbuild 后运行 `node scripts/dev320/bundle-styles.mjs` 更新离线渲染器。安装 Playwright 和 Chrome 后，执行 `node scripts/dev320/check-layered.cjs` 检查分层描边，执行 `node scripts/dev320/export.cjs /tmp/viaim-svg` 生成静态图形，执行 `node scripts/dev320/proofs.cjs /tmp/viaim-svg` 从导出文件生成 24 px 校样，用 `node scripts/dev320/review-details.cjs` 更新字典和分层细节图，最后运行 `python scripts/dev320/pack.py /tmp/viaim-svg` 更新交付包和本地 SVG。运行 `python scripts/dev320/pack-browser.py` 更新离线工作台。

在本地站点运行期间，使用 `node scripts/dev320/browser-qa.cjs` 检查搜索和菜单，用 `node scripts/dev320/navigation-qa.cjs` 检查侧栏、手机分类、旧参数和录音线稿。运行 `node scripts/dev320/components-qa.cjs` 检查明暗主题、输入框和浮层，运行 `node scripts/dev320/saved-qa.cjs` 检查两类收藏的标签位置、卡片、切换与同步。可通过环境变量 `PREVIEW_URL` 指定站点地址。

## 初版引擎与来源

业务名称与用途在 [产品定义](src/product-definitions.js)，图标清单和来源在 [构建脚本](scripts/dev320/build.py)。

- 上游 [Kubai Icons Skill](https://icons.kubai.design/zh/skill/) 与 [源码](https://github.com/kubai087/kubai-icons/tree/9cb01bb87cfa5dce1c79c2a9f6254148b514f5dd)。锁定提交 9cb01bb87cfa5dce1c79c2a9f6254148b514f5dd。
- [Skill 许可证](vendor/kubai/LICENSE) 适用于分层引擎与 Skill 使用范围，允许针对 viaim 品牌或组织的设计系统。公开发行时须保持产品专属范围。[通用图形与线性运行时代码许可](vendor/kubai/LICENSE-ICONS)。
- 产品语义依据本地 viaim 知识库 KB-04 的录音、转写和记录详情流程。图标与 Web 规则使用本机 viaim Design Skills 的 06、38 两章，源码提交 8f049b43d531161c902089dfc27a0352e1ebfa5f。


## 工作台实现

主界面使用 [Kubai 图标页](https://icons.kubai.design/zh/icons/?style=line)的授权页面设计，图标数据使用 viaim 产品目录。导航、收藏、导出与底部资料入口面向本地工作台，不依赖上游服务。控件图形见 [Kubai 图标授权](vendor/kubai/LICENSE-ICONS)，本地字体见 [Geist OFL](vendor/geist/LICENSE)，批量压缩见 [fflate MIT](vendor/fflate/LICENSE)。

安装 Playwright 和 Chrome 后可在根目录运行 `python3 scripts/dev320/serve.py`。该预览服务对 HTML、CSS 和脚本使用 `no-store`，避免再次进入时使用过期页面。运行 `node scripts/dev320/corner-lab-qa.cjs` 核对从首页进入与直接打开的页面，测试共享组件、18 个图形和窄屏布局。使用 `node scripts/dev320/browser-qa.cjs` 测试桌面、窄屏、触屏、菜单、参数和返回焦点。设置 `PREVIEW_URL` 切换本机地址，`PLAYWRIGHT_MODULE` 可传入本机 Playwright 的绝对路径。

### 本地导航与加载

通过 `python3 scripts/dev320/serve.py` 启动后，图标库、文档、工作台、圆角实验室和产品界面在同一标签页内保留各自的编辑状态与滚动位置。直接从磁盘打开 HTML 时，页面使用普通链接。

预览服务启动和离线打包时都自动合并图标数据和绘制脚本。修改 `scripts/dev320/build_bundle.py` 列出的源文件后，在项目根目录运行 `python3 scripts/dev320/build_bundle.py` 并重新载入页面。使用 `node scripts/dev320/tabs-qa.cjs` 检查导航、参数保留和 README 编码。
