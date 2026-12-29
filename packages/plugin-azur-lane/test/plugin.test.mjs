import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hlGachaCollector, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');
const NOW = Date.parse('2026-11-30T00:00:00Z');

function fakeFetch() {
  return Promise.resolve({
    ok: true,
    json: async () => ({ parse: { wikitext: '\n{{建造模拟器/限时建造/存档区|2026.11.24-2026.12.10}}\n{{建造模拟器/限时建造/存档区|角色A|2}}\n{{建造模拟器/限时建造/存档区|角色B|2}}\n' } }),
  });
}

describe('plugin-azur-lane 官方包', () => {
  it('hl + hl-jp 同插件；gacha 是 SDK side collector，event 走 core', () => {
    assert.equal(pluginModule.plugin.id, 'azur-lane');
    assert.deepEqual(pluginModule.plugin.servers.map((s) => s.id).sort(), ['hl', 'hl-jp']);
    assert.deepEqual(pluginModule.collectors.map((c) => c.id), ['hl-gacha-override']);
    const gacha = pluginModule.plugin.sources.find((s) => s.id === 'hl:gacha');
    assert.equal(gacha.collector.kind, 'custom');
    assert.equal(gacha.collector.ref, 'hl-gacha-override');
  });
  it('collect 只依赖 SDK context；主题资源随包', async () => {
    const result = await hlGachaCollector.collect({ fetch: fakeFetch, now: () => NOW });
    assert.equal(result.items.length, 1);
    assert.match(result.items[0].title, /角色A/);
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/hl.png')), true);
    assert.match(pluginModule.plugin.theme.backgroundUrl, /^\/api\/v1\/plugin-assets\/azur-lane\//);
  });
});
