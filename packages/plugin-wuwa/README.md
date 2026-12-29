# @gacha-center/plugin-wuwa

官方插件包（P9 样板）：**鸣潮**。

- 只依赖 `@gacha-center/plugin-sdk`，不依赖核心仓库源码。
- 独立 event 采集器 `wuwa-event-override`（官方 entrypoint → zh-Hans，tag 3/5）；gacha 仍复用 core。
- 主题资源随包：`assets/game-icons/wuwa.png`、`assets/game-themes/wuwa.jpg`；
  由核心 `/api/v1/plugin-assets/wuwa/...` 提供。
