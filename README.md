# Gacha Center 官方插件包

Gacha Center 官方插件包的独立公开仓库：51 个游戏插件包（每个游戏一个
`@gacha-center/plugin-*` 包），以及随包发布的原创通用占位主题资源。

> 本仓库只包含插件代码、插件契约与程序化生成的占位图；**不包含任何游戏官方的
> 图标、插画、截图或第三方图片素材**。需要真实主题图时请自行替换（见
> [`docs/assets.md`](docs/assets.md#使用自有素材)）。

## 包构成

- **51 个插件包，其中 45 个为纯 core 采集器复用包**（含 `plugin-genshin`，按 gameId 一包）；
- **6 个包含自定义采集器**：
  - 单侧自定义：`plugin-wuwa`（`wuwa-event-override`，仅 event 侧）、
    `plugin-hsr`（星铁 event 侧 BWiki + 官方版本更新锚点）、`plugin-azur-lane`
    （`hl-gacha-override` + `hl-event-override`，含 `hl` / `hl-jp` 两区服）；
  - 整区服自定义：`plugin-nte`（异环）、`plugin-bstar`（蓝色星原：旅谣）、
    `plugin-silver-palace`（白银之城）。
- 45 个纯 core 复用包中包含 `plugin-genshin`，不再单列“样板”分类；旧文档里的
  “46 个纯 core + 4 个样板 + 白银之城”写法已作废。

每个包：

- 只依赖 `@gacha-center/plugin-sdk`（`peerDependencies`，开发期来自 `vendor/` 的 tarball）；
- 提供 `src/index.ts`、构建产物 `lib/`、`test/plugin.test.mjs`、`README.md`；
- 带 `assets/game-icons/*.png`（512×512）与 `assets/game-themes/*.jpg`（1600×900），
  由 `/api/v1/plugin-assets/<pluginId>/<path>` 提供；
- 不自带采集逻辑（除 6 个含自定义采集器的包：`wuwa` / `hsr` / `azur-lane` /
  `nte` / `bstar` / `silver-palace`）。

## 快速开始

```bash
pnpm install --frozen-lockfile
pnpm typecheck      # tsc --noEmit（51 包）
pnpm build          # tsc -p tsconfig.build.json -> lib/
pnpm test           # node --test；51 个包共 71 个用例
```

打包并生成发布 tarball：

```bash
node scripts/pack-official.mjs --clean   # -> dist/official-plugins/*.tgz（51 个）
node scripts/verify-plugin-assets.mjs    # 资产路径/格式/尺寸与 theme 契约校验
```

51 个 tarball 的清单（包名、版本、文件名、sha256）见
[`docs/tarballs.md`](docs/tarballs.md)。`dist/` 已被 `.gitignore` 忽略，构建产物不入库。

## 主题资源（占位图）

所有图标/主题图均为原创程序化占位视觉，可重复生成：

```bash
python3 -m pip install pillow
python3 scripts/generate-assets.py            # 重新生成 102 个文件
python3 scripts/generate-assets.py --check-hashes assets.sha256   # 校验入库文件与清单
python3 scripts/generate-assets.py --check    # 同编码器下校验生成器与磁盘字节一致
```

生成器只依据插件 `package.json` 的 `gachaCenter.pluginId` 与 `src/index.ts` 里
声明的 `theme.iconUrl` / `theme.backgroundUrl` 路径写文件，不会改文件名或接口。
细节、许可与替换素材方法见 [`docs/assets.md`](docs/assets.md)。

## 资产与许可

- 仓库整体以 **MIT License** 发布，见根目录 [`LICENSE`](LICENSE)
  （Copyright © 2026 Gacha Center Plugins Contributors）。
- 每个包根目录都附有同一份 `LICENSE`，`npm pack` 会把它打进 tarball；各包
  `package.json` 的 `license` 字段均为 `MIT`。
- 占位图的原创许可、来源说明与自有素材替换方式见
  [`docs/assets.md`](docs/assets.md)。
- 游戏名称、商标等归各自权利人所有；本项目与游戏厂商无关联，也未获其背书。

## 贡献与维护

- 提交流程、本地校验、资产与契约的维护约定见
  [`CONTRIBUTING.md`](CONTRIBUTING.md) 与 [`docs/maintenance.md`](docs/maintenance.md)。
- CI 在 `.github/workflows/ci.yml`（Node 版本取自 `.nvmrc`，为 26，与核心一致）：
  `pnpm install --frozen-lockfile` → `typecheck` → `build` → `test` →
  资产校验（`--check-hashes` + `verify-plugin-assets`）→ 打包 51 个 tarball 并上传 artifact。
  CI 不跨编码器强制 `--check` 字节复现，原因见 [`docs/assets.md`](docs/assets.md)。

## 版本约定

`package.json` 中的版本号（如 `0.1.0-phase1`）由维护者统一决定，贡献者**不要自行**
改版本，也不要改 `peerDependencies` 的 SDK 版本。新增/修改插件前先读
[`docs/migration.md`](docs/migration.md) 的对外发布约定。
