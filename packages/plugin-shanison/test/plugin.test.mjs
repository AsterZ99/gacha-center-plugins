import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pluginModule } from '../lib/index.js';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const src=readFileSync(join(ROOT,'src/index.ts'),'utf8');
describe('偶像大师 闪耀色彩 Song for Prism 官方插件包',()=>{it('manifest + 资源 + 无核心 import',()=>{
  assert.equal(pluginModule.plugin.id,"shanison");
  assert.equal(pluginModule.collectors, undefined);
  assert.equal(pluginModule.plugin.sources.every((s)=>s.collector?.kind==='core'), true);
  assert.equal(src.includes('@gacha-center/calendar-adapter'), false);
  assert.equal(src.includes('@gacha-center/plugin-registry'), false);
  assert.equal(existsSync(join(ROOT,'assets')), true);
  assert.match(pluginModule.plugin.theme.iconUrl, new RegExp('^/api/v1/plugin-assets/shanison/'));
});});
