// P9 官方插件包：夜幕之下（纯 core 采集器复用）。
// 本文件只 import @gacha-center/plugin-sdk，不依赖核心源码。
import { definePluginModule, type GamePlugin } from '@gacha-center/plugin-sdk';

export const plugin: GamePlugin = {
  "id": "pengpeng",
  "contractVersion": 1,
  "games": [
    {
      "id": "pengpeng",
      "title": "夜幕之下"
    }
  ],
  "servers": [
    {
      "id": "pengpeng",
      "gameId": "pengpeng",
      "regionLabel": "国服",
      "timezone": "Asia/Shanghai"
    }
  ],
  "sources": [
    {
      "id": "pengpeng:event",
      "serverId": "pengpeng",
      "kind": "community",
      "trust": "third_party",
      "label": "TapTap",
      "collector": {
        "kind": "core",
        "ref": "gacha-calendar-core"
      },
      "url": "https://wiki.biligame.com/pengpeng/api.php?action=query&generator=allpages&gapprefix=%E5%85%AC%E5%91%8A%2F&gaplimit=100&format=json&formatversion=2"
    }
  ],
  "config": [
    {
      "id": "source:pengpeng:event",
      "label": "采集 TapTap（pengpeng:event）",
      "type": "boolean",
      "defaultValue": true,
      "description": "来源开关（服务端偏好）；关闭只影响入库"
    }
  ],
  "theme": {
    "iconUrl": "/api/v1/plugin-assets/pengpeng/game-icons/pengpeng.png",
    "backgroundUrl": "/api/v1/plugin-assets/pengpeng/game-themes/pengpeng.jpg",
    "brandColor": "#8A7A2E"
  }
};

export const pluginModule = definePluginModule({ plugin });
