# 贡献指南

感谢你愿意改进 Gacha Center 官方插件包！本文件说明本地校验、改动范围与提交流程。
维护与发布流程见 [`docs/maintenance.md`](docs/maintenance.md)。

## 环境要求

- Node.js 26（见 `.nvmrc`，与核心一致）、pnpm 11.5.2（`package.json` 的 `packageManager` 已锁定版本）；
- Python 3.10+ 与 Pillow（仅重新生成占位图时用到）：
  `python3 -m pip install pillow`；
- 不需要任何数据库、账号或网络凭据；单测全部用 fake fetch，**不访问外网**。

## 本地校验（提交前必须全绿）

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test
python3 scripts/generate-assets.py --check-hashes assets.sha256
node scripts/verify-plugin-assets.mjs
node scripts/pack-official.mjs --clean
```

CI 执行同样的步骤，并把 51 个 tarball 作为 artifact 上传。`pnpm test` 的 fail 数必须为 0。

## 可以改什么

- **插件采集/解析逻辑**：在对应 `packages/plugin-<id>/src/index.ts` 内修改；解析函数
  尽量保持纯函数，便于单测。
- **测试**：在 `packages/plugin-<id>/test/plugin.test.mjs` 增加覆盖；不要写会触网的
  用例（用 fake fetch / 固定时间）。
- **README 与文档**：包括本文件、`docs/*.md`。
- **占位图生成器**：`scripts/generate-assets.py`（改了生成逻辑就要重新跑生成与
  `--hashes`，并提交 `assets.sha256`）。

## 不要改什么

- **版本号**：`packages/*/package.json` 的 `version` 与 `peerDependencies`
  `@gacha-center/plugin-sdk` 的版本由维护者决定，不要自行升级。
- **主题资源路径与文件名**：`assets/game-icons/*.png`、`assets/game-themes/*.jpg`
  以及 `theme.iconUrl` / `theme.backgroundUrl` 是核心接口；不要改目录、后缀或文件名
  （例如 `plugin-azur-lane` 用的是 `hl.png` / `hl.jpg`）。
- **采集样本字段**：`server.id`、`source.id`、区服时区、`trust`、采集 URL 等是插件
  与核心的业务契约，不要为了“公开化”而删改。
- **不要提交**：第三方游戏图片/版权素材、私有素材来源清单、真实账号/凭据/Cookie、
  `.env*`、数据库导出、`dist/`、`node_modules/`。需要主题图请走“自有素材替换”
  （见 [`docs/assets.md`](docs/assets.md)），不要往仓库里提交原游戏的官方或同人图。

## 新增一个插件包

1. 复制一个结构相同的 `packages/plugin-<id>/`，修改 `package.json` 的 `name`、
   `description`、`gachaCenter.pluginId`、`files`；
2. 在 `src/index.ts` 写 manifest 与 `definePluginModule`；只 import
   `@gacha-center/plugin-sdk`，不要 import 核心内部包；
3. 确认 `theme.iconUrl` / `theme.backgroundUrl` 指向
   `/api/v1/plugin-assets/<pluginId>/game-icons/<name>.png` 与
   `/api/v1/plugin-assets/<pluginId>/game-themes/<name>.jpg`；
4. 带上 `LICENSE`（复制根目录的 MIT 文本）与 `README.md`；
5. 运行 `python3 scripts/generate-assets.py` 生成占位图，再跑上述全部校验与打包。

## 提交与 PR

- 分支命名：`feat/<scope>-<short>`、`fix/<scope>-<short>`、`docs/<short>`；
- 提交信息：`<type>(<scope>): <一句话>`（type: `feat` / `fix` / `docs` / `test` /
  `chore` / `refactor`）；
- 一个 PR 只做一件事；PR 描述写清楚：改了什么、为什么、跑了哪些校验（贴命令与结果）、
  是否涉及资产路径/采集契约变化（涉及就要说明兼容性）；
- 资产变化需说明生成器版本与 `--check-hashes` 结果；不要手改 PNG/JPEG 而不更新
  `assets.sha256`。注意字节受 Pillow / zlib / libjpeg 版本影响，清单需在同一编码器
  环境的机器上重算（见 `docs/assets.md`）。

## 资产贡献

- 如果你要贡献自己的主题图：确保拥有分发权，并在 PR 中说明许可；路径、比例要与
  现有槽位一致（图标 1:1，主题 16:9）；如替换了占位图，请重新生成
  `assets.sha256`；
- 不接受把游戏官方素材或来源不明图片提交到仓库；这类内容请放在部署方自己的覆盖
  目录，不要进公共仓库。
