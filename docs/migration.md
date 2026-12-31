# 迁移记录

本仓库是 Gacha Center 官方插件包（51 个）的发布载体：每个包只依赖
`@gacha-center/plugin-sdk`，不依赖核心源码；核心通过
`/api/v1/plugin-assets/<pluginId>/...` 提供包内主题资源。

## 包构成

- **51 个包 = 45 个纯 core 采集器复用包 + 6 个含自定义采集器的包**；
- 45 个纯 core 复用包（含 `plugin-genshin`，按 gameId 一包）：来源全部走
  `collector.kind = "core"` / `ref = "gacha-calendar-core"`；
- 6 个含自定义采集器：
  - 单侧自定义：`plugin-wuwa`（`wuwa-event-override`，event 侧；gacha 侧仍 core）、
    `plugin-hsr`（星铁 event 侧 BWiki 解析 + 官方版本更新日锚点）、`plugin-azur-lane`
    （`hl-gacha-override` + `hl-event-override`；同包含 `hl` / `hl-jp` 两区服）；
  - 整区服自定义：`plugin-nte`（异环）、`plugin-bstar`（蓝色星原：旅谣）、
    `plugin-silver-palace`（白银之城）。
- 旧版“46 个纯 core + 4 个样板 + 白银之城”的分类不再准确：`plugin-genshin` 已归入
  45 个纯 core 包，`plugin-hsr` / `plugin-nte` 是自定义采集包。

## 对外发布约定（不可破坏）

- 包名、`version` 与 `peerDependencies` 的 `@gacha-center/plugin-sdk` 版本**不随本仓库
  改动**；版本升级由维护者单独决定。
- 主题资源路径（`assets/game-icons/*.png`、`assets/game-themes/*.jpg` 及其
  `theme.iconUrl` / `theme.backgroundUrl`）是核心的接口，改写时保持文件名与目录不变；
  `plugin-azur-lane` 仍沿用旧的 `hl.png` / `hl.jpg` 文件名（manifest 的 `theme.iconUrl`
  / `backgroundUrl` 指向它们）。
- 采集样本字段（`server.id` / `source.id` / 区服时区 / `trust` / 采集 URL）保持原样，
  不因公开化而删改；这些是插件与核心的业务契约。
- 核心以 `npm pack` 生成的 tarball（`vendor/official-plugins/*.tgz`）加载插件，
  tarball 内路径为 `package/...`。

## 公开版资产与许可

- 仓库内所有 `assets/game-icons/*.png` 与 `assets/game-themes/*.jpg` 均为
  **原创通用占位视觉**，由 `scripts/generate-assets.py` 确定性生成，不含任何原游戏
  图标、宣传插画或第三方图片。详见 [`docs/assets.md`](assets.md)。
- 仓库整体采用 MIT 许可（根目录 [`LICENSE`](../LICENSE)，Copyright © 2026 Gacha
  Center Plugins Contributors），每个包内附同一份 `LICENSE`，随 tarball 发布。
- 如需自有主题/图标，用户可自行替换（保持路径与比例），或保留占位图、按需改写配置；
  替换后的素材由替换者自行负责授权与许可兼容性。

## 不记录在公开仓库里的内容

- 任何第三方图片的来源页 / 图片 URL 清单、私有素材覆盖目录、内部机器路径、账号或凭据；
- 采集探测用的临时数据、数据库导出、`.env*` 文件。

## 构建与发布

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test
python3 scripts/generate-assets.py --check-hashes assets.sha256
node scripts/verify-plugin-assets.mjs
node scripts/pack-official.mjs --clean      # -> dist/official-plugins/*.tgz
```

CI（`.github/workflows/ci.yml`）执行同一组步骤并上传 51 个 tarball 作为 artifact。
