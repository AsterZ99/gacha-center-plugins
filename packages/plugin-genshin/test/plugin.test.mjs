import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { genshinPluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');

describe('plugin-genshin 独立包', () => {
  it('manifest 是原神，source 全部复用通用 core 采集器，无 collectors', () => {
    assert.equal(genshinPluginModule.plugin.id, 'genshin');
    assert.equal(genshinPluginModule.plugin.servers[0].id, 'genshin');
    assert.ok(genshinPluginModule.plugin.sources.every((s) => s.collector?.kind === 'core'));
    assert.equal(genshinPluginModule.collectors, undefined);
  });
  it('只 import SDK，不 import 核心源码；主题资源随包存在', () => {
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(src.includes('@gacha-center/database'), false);
    assert.equal(src.includes('@gacha-center/server'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/genshin.png')), true);
    assert.equal(existsSync(join(ROOT, 'assets/game-themes/genshin.jpg')), true);
    const theme = genshinPluginModule.plugin.theme;
    assert.match(theme.iconUrl, /^\/api\/v1\/plugin-assets\/genshin\//);
    assert.match(theme.backgroundUrl, /^\/api\/v1\/plugin-assets\/genshin\//);
  });
});
