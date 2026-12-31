# 维护与发布说明

面向维护者：本仓库是 Gacha Center 官方插件包的公开源码与发布载体。日常流程如下。

## 目录结构

```
.
├─ LICENSE                  MIT（Copyright © 2026 Gacha Center Plugins Contributors）
├─ README.md                仓库说明与快速开始
├─ CONTRIBUTING.md          贡献指南与禁止事项
├─ assets.sha256            102 个占位图的 sha256 清单
├─ docs/
│  ├─ assets.md             占位图许可、规格、生成与自有素材替换
│  ├─ maintenance.md        本文件
│  └─ migration.md          迁移记录与对外发布约定
├─ packages/plugin-<id>/    51 个插件包（src / test / assets / LICENSE / README）
├─ scripts/
│  ├─ generate-assets.py    确定性占位图生成器 + --check / --hashes
│  ├─ pack-official.mjs     打包 51 个 tarball 到 dist/official-plugins
│  └─ verify-plugin-assets.mjs  资产/契约一致性校验（CI 前置检查）
├─ vendor/                  @gacha-center/plugin-sdk 的本地 tarball（开发依赖）
└─ .github/workflows/ci.yml typecheck / build / test / 资产校验 / 打包
```

## 发布前检查清单

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm test
python3 scripts/generate-assets.py --check --check-hashes assets.sha256
node scripts/verify-plugin-assets.mjs
node scripts/pack-official.mjs --clean
```

- 后台/本地可能没有运行 `pnpm` 的依赖安装环境时，先 `pnpm install`；不要提交
  `node_modules/` 与 `dist/`（均已在 `.gitignore`）。
- 本仓库负责插件包、占位图与其构建/打包脚本；核心应用与其它内部仓库不在本仓库
  维护范围内。不要把本仓库的资产替换、打包产物或私有来源清单写回其它仓库，除非
  维护者明确要求。
- 不要在 CI 或脚本里配置任何远程发布/推送；tarball 只写到本仓库 `dist/official-plugins`。

## 版本与兼容性

- `packages/*/package.json` 的 `version`（当前 `0.1.0-phase1`，`plugin-azur-lane`
  为 `0.1.0-phase1c`，`plugin-hsr` 为 `0.1.0-phase1c`）与 `peerDependencies["@gacha-center/plugin-sdk"]` 由维护者
  统一决定，**不要顺手升级**。
- 主题资源路径（`assets/game-icons/*`、`assets/game-themes/*`）与 `theme.iconUrl`
  / `theme.backgroundUrl` 是核心的接口；改名或改目录必须同步核心，否则属于破坏性变更。
- 采集契约（`server.id`、`source.id`、区服时区、`trust`、采集 URL）不得因公开化
  而改写；这些是业务样本字段。

## 资产变更流程

1. 修改 `scripts/generate-assets.py`（或替换为经维护者批准的原创图）；
2. 运行 `python3 scripts/generate-assets.py` 重新生成；
3. 更新哈希清单：`python3 scripts/generate-assets.py --hashes assets.sha256`
   （不要手改图片而不更新清单）；
4. 运行 `--check --check-hashes assets.sha256` 与 `node scripts/verify-plugin-assets.mjs`；
5. 在 PR 描述写清生成器版本（`GENERATOR_VERSION`）与受影响包列表。

注意：PNG/JPEG 字节依赖 Pillow / zlib / libjpeg 版本。`assets.sha256` 是在
Python 3.14 + Pillow 13.0.0 + 系统 libjpeg 6.2 上生成的；换到不同编码器的机器上，
`--check`（重新渲染并比对字节）可能报差异，即使几何完全相同——这是预期行为。
因此：

- CI 不跑 `--check` 的字节复现，只跑 `--check-hashes assets.sha256`（比对已入库文件
  与清单）+ `node scripts/verify-plugin-assets.mjs`（路径/格式/尺寸契约，与编码器无关）；
- 本机的 `--check` 仍用于同一编码环境下“生成器改动后是否需要重新生成”的判断；
- 需要更新清单时，在决定作为发布基准的那台机器（或固定镜像）上重新生成并重算
  `assets.sha256`，不要逐张手改图片，也不要在不同编码器之间混用清单。

## CI

`.github/workflows/ci.yml`：

1. `pnpm install --frozen-lockfile`；
2. `pnpm typecheck`、`pnpm build`、`pnpm test`；
3. `python3 scripts/generate-assets.py --check-hashes assets.sha256`（比对入库文件，
   不跨编码器强制字节复现）；
4. `node scripts/verify-plugin-assets.mjs`（路径/格式/尺寸契约，与编码器无关）；
5. `node scripts/pack-official.mjs --clean`；
6. 上传 `dist/official-plugins/*.tgz` 为构建产物（artifact，保留 14 天）。

Node 版本由 `.nvmrc`（26）决定，与核心仓库一致；`package.json` 的 `engines.node`
为 `>=26`。Python 仅用于资产校验，用 `actions/setup-python` 的 3.12。

工作流只读仓库内容，不含任何发布或远程推送步骤。

## 故障排查

- **`pnpm test` 失败**：看具体包的 `test/plugin.test.mjs`；测试不触网，失败通常是
  manifest 字段或解析函数回归。
- **`generate-assets.py --check` 失败**：说明磁盘图片与生成器不一致；重新运行生成器。
  如果只是 Pillow 版本差异导致字节不同，先确认生成环境（见上）再决定是否接受变化。
- **`pack-official.mjs` 失败**：先确认 `pnpm build` 通过，且 `package.json` 的
  `main`（`./lib/index.js`）存在；安装包元数据里 `files` 必须包含 `lib`、`assets`、
  `README.md`，`LICENSE` 会被 npm 自动带入。
- **`verify-plugin-assets.mjs` 失败**：说明某个 `theme.iconUrl` / `backgroundUrl`
  指向的文件不在对应包里，或存在未引用的多余图片；按报错路径修正。
