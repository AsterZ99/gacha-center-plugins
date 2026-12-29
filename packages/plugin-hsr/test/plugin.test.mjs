import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchHsrEventItems, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');

const wikiHtml = `<p>活动时间</p><p>4.8版本更新后~</p><p>2027/02/01 05:59</p><p>「列车贪吃派对（测试版）」</p><p>额外活动</p>
<p>2026/12/11 04:00~</p><p>2026/12/23 03:59</p><p>「异器盈界」第十三期</p><p>特殊活动</p>`;

function fakeFetch() {
  return Promise.resolve({ ok: true, json: async () => ({ parse: { text: wikiHtml } }) });
}

describe('崩坏：星穹铁道 官方插件包', () => {
  it('manifest + gacha core + event BWiki collector + 资源', () => {
    assert.equal(pluginModule.plugin.id, 'hsr');
    assert.deepEqual(pluginModule.collectors.map((c) => c.id), ['hsr-bwiki-event']);
    const gacha = pluginModule.plugin.sources.find((s) => s.id === 'hsr:gacha');
    const event = pluginModule.plugin.sources.find((s) => s.id === 'hsr:event');
    assert.equal(gacha.collector.kind, 'core');
    assert.equal(event.collector.ref, 'hsr-bwiki-event');
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets')), true);
    assert.match(pluginModule.plugin.theme.iconUrl, new RegExp('^/api/v1/plugin-assets/hsr/'));
  });

  it('解析 BWiki 活动行：版本更新后开始 unknown，结束 exact', async () => {
    const items = await fetchHsrEventItems(fakeFetch, Date.parse('2026-12-01T00:00:00+08:00'));
    assert.equal(items.length, 2);
    const target = items.find((item) => item.title === '「异器盈界」第十三期');
    assert.ok(target);
    assert.equal(target.startTs, Date.parse('2026-12-11T04:00:00+08:00'));
    assert.equal(target.endsConfidence, 'exact');
    assert.equal(target.noticeId, null);
    assert.equal(target.itemId, null);
  });
});
