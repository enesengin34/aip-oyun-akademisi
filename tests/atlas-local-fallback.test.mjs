import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../atlas-local.js',import.meta.url),'utf8');
function setup(statuses){const urls=[];const ctx=vm.createContext({AbortSignal,fetch:async url=>{urls.push(url);const status=statuses.shift();return {ok:status===200,status,json:async()=>({type:'FeatureCollection',features:[]})};}});vm.runInContext(source,ctx);return {api:vm.runInContext('AIPLocalAtlas',ctx),urls};}
test('403 CDN falls back to same dataset on raw GitHub',async()=>{const {api,urls}=setup([404,403,200]);assert.equal((await api.getJSON('24/123.geojson')).type,'FeatureCollection');assert.equal(urls.length,3);assert.equal(urls[2],'https://raw.githubusercontent.com/topografya/veri/yayin/mahalle/24/123.geojson');});
test('local success avoids external requests',async()=>{const {api,urls}=setup([200]);await api.getJSON('24/123.geojson');assert.equal(urls.length,1);});
test('failure includes exact path and all source statuses',async()=>{const {api}=setup([404,403,404]);await assert.rejects(api.getJSON('24/123.geojson'),/24\/123\.geojson.*Yerel: HTTP 404.*CDN: HTTP 403.*GitHub: HTTP 404/);});
