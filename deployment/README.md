# viaim 设计工具部署

- 网站：https://design.viaim.cn/tools/
- 源码与独立版本：visiondesignlab/viaim-icons-ui。
- 发布宿主：visiondesignlab/vision-lib 的 GitHub Pages，在 `/tools/` 挂载固定版本静态产物。
- 独立 OSS 前缀：`viaim-design/design-tools/product-ui/`。
- 原站前缀 `vision-lib/assets/` 不属于本项目上传或清理范围。

## 域名与存储

复用现有 `design.viaim.cn` DNS、HTTPS 和 OSS CORS，无需新增子域或跨域规则。原图直接读取 OSS；列表与普通预览优先读取随 Pages 发布的缩略图缓存，失败后回退至 OSS。源码、素材清单与工具站版本独立维护。

`storage.json` 中的 `siteUrl` 是带路径的正式地址；发送给 OSS 的 Origin 只包含 `https://design.viaim.cn`，不能包含 `/tools/`。现有本地允许来源是 `http://127.0.0.1:8787`、`http://localhost:8787`。

## 上传与构建

安装 Python 依赖 `oss2`。通过环境变量 `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET`，或本机 CSV、JSON 配置提供凭据；不得提交凭据文件。

```sh
python scripts/deploy/sync_oss.py --credentials-config /absolute/path/to/local-oss-config.json
python scripts/deploy/sync_oss.py --verify-only --check-cors
python scripts/deploy/build.py
python scripts/deploy/check_build.py
python scripts/deploy/package.py
```

本机 JSON 只需含 `credentialsCsv` 字段，指向包含 `AccessKey ID` 与 `AccessKey Secret` 列的 CSV。现有对象复用，缺失对象增量上传；匿名下载并核验内容 SHA-256 后才写入 `oss-assets.json`。脚本不删除对象。本次部署不运行 `--configure-cors`。

`build.py` 检查素材与独立清单的一致性，将截图清单与校样中的地址替换为 OSS 地址，生成带内容版本号的 HTML 和运行脚本。`dist/` 只含网站运行文件、许可证、明确提供的 SVG 下载包与来源映射，不包含本机凭据、发布脚本或测试截图。

`package.py` 生成可重复的 ZIP、ZIP SHA-256 和发布记录。ZIP 根目录就是应用目录，宿主将其挂载到 `/tools/`，不含 CNAME 或主站配置。`release.json` 记录源码提交、应用版本和素材前缀。只有源码提交后重新构建的产物才可作为正式发布版本。

## 发布顺序

1. 本地浏览器验证产品界面、图标导出、菜单展开、明暗主题和窄屏；核对独立 OSS 清单与匿名读取。
2. 提交源码与清单，推送并通过 release workflow；创建带固定 ZIP 和校验值的 GitHub Release。
3. 由主站固定版本 URL、ZIP SHA-256 和源码提交，验证并挂载到 `/tools/`。首次发布保留旧产品界面功能。
4. 使用实际 `https://design.viaim.cn/tools/` 验证版本、图片请求、原生 PNG 字节、机模合成、ZIP、图标导出和反向入口。
5. 仅在线上验收通过后，通知「查看产品界面功能」会话发布旧功能移除与旧地址兼容。

主站原有 `/tools/ai-nav`、`/tools/ai-models`、`/tools/image-slicer`、`/tools/playground` 等工具路由须保留。挂载产物不能删除整个主站 `tools/` 目录或覆盖这些应用。两个应用使用普通链接跳转，主站 SPA 不接管工具站内部页面。

测试脚本通过 `PREVIEW_URL` 指向候选构建或生产站。若使用现有允许的本地 8787 端口，先检查占用情况，不得停止其他项目的服务。

## 回滚

源码、发布 ZIP 和 OSS 清单按版本保留。主站回退固定的工具产物版本并重新构建即可恢复；截图以内容哈希命名，回滚不需要覆盖或删除 OSS 文件。旧功能移除与工具站首次发布是两次独立的主站发布，可分别回滚。远端对象删除不属于此发布流程。

本地导入截图继续仅在当前标签页处理，未增加云端个人上传功能。


## Capture V7 全量图库

从已审核 CSV 导入完整来源记录，SHA-256 去重仅作用于物理文件。页面组来自评估 CSV 的「页面组」字段，语言、地区、用途分别保留。原始文件保持不变；本地发布素材为被 Git 忽略的硬链接。

```sh
python scripts/deploy/import_v7.py --originals /absolute/path/to/originals --review /absolute/path/to/review
python scripts/deploy/sync_oss_batch.py --credentials-config /absolute/path/to/local-config.json
```

批量上传使用官方 OSS SDK 签名与 curl 连接池，签名只通过 stdin 传递；拒绝覆盖已有对象，匿名下载后核验全部文件的 SHA-256 与生产 Origin CORS。成功项记在本机 `.deploy/oss-verified.jsonl`，可续传。所有文件通过后才更新发布清单。CI 使用匿名 HEAD 核对全部对象大小、可读性和 CORS，不重复下载约 6 GB 原图；全字节核验在上传阶段完成。

旧样片与模拟截图不进入新清单或发布包，远端历史版本对象保留，避免破坏已发布旧版本。需要本地原图时重新执行导入，仓库只保存来源元数据与资源清单。


## 缩略图加载与缓存

`deployment/thumbnail-cache.json` 固定只含缩略图的公开 Release ZIP、字节数和 SHA-256。构建从本机已导入素材或该固定 ZIP 获取 10,010 个 WebP，逐个按来源清单核验后放到 `assets/product-ui/thumb-cache/`。原图和 OSS 清单保持不变，浏览器只请求当前视口附近的缩略图，不下载整份缓存包。

列表最多并行加载 6 张；离开视口、翻页和导航会取消旧请求并释放队列。同源缩略图超时 8 秒后回退到 OSS；仍失败则结束加载并允许单张重试。搜索/筛选区在桌面和手机滚动时固定于导航栏下方。

验证：`PREVIEW_URL=http://localhost:8787/tools/ node scripts/dev320/product-loading-qa.cjs` 覆盖 OSS 不可达、前两张请求悬挂、翻页取消、失败重试，以及吸顶状态下所有筛选菜单实际展开、键盘与回焦。`product-library-qa.cjs` 继续验证原图、导出和大图功能。
