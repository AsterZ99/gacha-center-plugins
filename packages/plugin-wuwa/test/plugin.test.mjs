import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wuwaEventCollector, wuwaPluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');
const NOW = Date.parse('2026-11-30T00:00:00Z');
function fakeFetch(url) {
  return Promise.resolve({
    ok: true,
    json: async () => String(url).endsWith('entrypoint.json')
      ? { contentUrl: ['https://example.test/notice/'] }
      : { game: [{ id: '1', tag: 5, tabTitle: '活动', startTimeMs: NOW + 3600_000, endTimeMs: NOW + 86400_000 }] },
  });
}

describe('plugin-wuwa 独立包', () => {
  it('manifest + 独立 event collector；gacha 走 core', () => {
    assert.equal(wuwaPluginModule.plugin.id, 'wuwa');
    assert.deepEqual(wuwaPluginModule.collectors.map((c) => c.id), ['wuwa-event-override']);
    const gacha = wuwaPluginModule.plugin.sources.find((s) => s.id === 'wuwa:gacha');
    assert.equal(gacha.collector.kind, 'core');
  });
  it('collector 只用 SDK context 返回 CollectorItem[]；主题资源随包存在', async () => {
    const result = await wuwaEventCollector.collect({ fetch: fakeFetch, now: () => NOW });
    assert.equal(result.items[0].title, '活动');
    assert.equal(result.items[0].category, '限时活动');
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/wuwa.png')), true);
    assert.equal(existsSync(join(ROOT, 'assets/game-themes/wuwa.jpg')), true);
    assert.match(wuwaPluginModule.plugin.theme.iconUrl, /^\/api\/v1\/plugin-assets\/wuwa\//);
    assert.match(wuwaPluginModule.plugin.theme.backgroundUrl, /^\/api\/v1\/plugin-assets\/wuwa\//);
  });
});
