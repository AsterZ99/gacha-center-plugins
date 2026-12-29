import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bstarEntryCollector, fetchGagetherEvents, pluginModule } from '../lib/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'src/index.ts'), 'utf8');
const NOW = Date.parse('2026-11-30T00:00:00Z');

function fakeFetch(url) {
  const u = String(url);
  if (u.includes('pagelatestlist')) {
    const rows = u.includes('page=2') ? [] : [
      { id: '1', title: '观测活动', type: '卡池', startTime: 1 },
      { id: '2', title: '普通活动', type: '活动', startTime: 1 },
    ];
    return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { rows } }) });
  }
  if (u.includes('getdetail')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { contentUrl: 'https://example.test/content' } }) });
  return Promise.resolve({ ok: true, text: async () => '<p>2026年12月1日 10:00 - 2026年12月10日 23:59</p>' });
}

describe('plugin-bstar 官方包', () => {
  it('manifest 是整区服 bstar，source 指向 SDK entry collector', () => {
    assert.equal(pluginModule.plugin.id, 'bstar');
    assert.equal(pluginModule.plugin.servers[0].id, 'bstar-cn');
    assert.deepEqual(pluginModule.entryCollectors.map((c) => c.id), ['custom-bstar']);
    assert.ok(pluginModule.plugin.sources.every((s) => s.collector.ref === 'custom-bstar'));
    assert.equal(pluginModule.plugin.sources.find((s) => s.id === 'bstar-cn:event').trust, 'community');
  });
  it('EntryCollector 只依赖 SDK context，返回两侧纯数据；主题资源随包', async () => {
    const result = await bstarEntryCollector.collect({ fetch: fakeFetch, now: () => NOW });
    assert.equal(result.gacha.length, 1);
    assert.equal(result.events.length, 1);
    assert.equal(result.gacha[0].title, '观测活动');
    assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
    assert.equal(src.includes('@gacha-center/plugin-registry'), false);
    assert.equal(existsSync(join(ROOT, 'assets/game-icons/bstar.png')), true);
    assert.match(pluginModule.plugin.theme.iconUrl, /^\/api\/v1\/plugin-assets\/bstar\//);
  });
  it('GAGETHER 社区请求失败时 event=down，官方卡池仍 ok', async () => {
    const noEventFetch = (url) => {
      const u = String(url);
      if (u.includes('pagelatestlist')) {
        const rows = u.includes('page=2') ? [] : [{ id: '1', title: '观测活动', type: '卡池', startTime: 1 }];
        return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { rows } }) });
      }
      if (u.includes('getdetail')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { contentUrl: 'https://example.test/content' } }) });
      if (u.includes('gagether.wiki')) return Promise.reject(new Error('gagether-network-error'));
      return Promise.resolve({ ok: true, text: async () => '<p>2026年12月1日 10:00 - 2026年12月10日 23:59</p>' });
    };
    const result = await bstarEntryCollector.collect({ fetch: noEventFetch, now: () => NOW });
    assert.equal(result.gacha.length, 1);
    assert.equal(result.events.length, 0);
    assert.equal(result.eventFail.kind, 'down');
  });

  it('GAGETHER 列表成功但详情 503 → event=down', async () => {
    const browse = '<h2><a href="/zh/games/azur-promilia/items/foo">活动A</a></h2><p>desc</p>';
    const detailFailFetch = (url) => {
      const u = String(url);
      if (u.includes('pagelatestlist')) {
        const rows = u.includes('page=2') ? [] : [{ id: '1', title: '观测活动', type: '卡池', startTime: 1 }];
        return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { rows } }) });
      }
      if (u.includes('getdetail')) return Promise.resolve({ ok: true, json: async () => ({ code: 0, data: { contentUrl: 'https://example.test/content' } }) });
      if (u.includes('gagether.wiki') && u.includes('/browse')) return Promise.resolve({ ok: true, text: async () => browse });
      if (u.includes('gagether.wiki')) return Promise.resolve({ ok: false, status: 503, text: async () => '' });
      return Promise.resolve({ ok: true, text: async () => '<p>2026年12月1日 10:00 - 2026年12月10日 23:59</p>' });
    };
    const result = await bstarEntryCollector.collect({ fetch: detailFailFetch, now: () => NOW });
    assert.equal(result.gacha.length, 1);
    assert.equal(result.events.length, 0);
    assert.equal(result.eventFail.kind, 'down');
  });

  it('GAGETHER 只取活动窗口，不把页面发布时刻当开始', async () => {
    const browse = '<h2><a href="/zh/games/azur-promilia/items/foo">活动A</a></h2><p>desc</p>';
    const page = `<time dateTime="2026-12-10T06:00:00.000Z">发布</time>
<dl class="document-dates"><time dateTime="2026-12-14T04:00:00+08:00">12/14 04:00</time> — <time dateTime="2027-01-05T03:59:00+08:00">1/5 03:59</time></dl>`;
    const fetchEvent = (url) => {
      const u = String(url);
      if (u.includes('/browse')) return Promise.resolve({ ok: true, text: async () => browse });
      return Promise.resolve({ ok: true, text: async () => page });
    };
    const events = await fetchGagetherEvents(fetchEvent);
    assert.equal(events.length, 1);
    assert.equal(events[0].startTs, Date.parse('2026-12-14T04:00:00+08:00'));
    assert.equal(events[0].endTs, Date.parse('2027-01-05T03:59:00+08:00'));
  });

});
