import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const api=vm.runInNewContext(fs.readFileSync(new URL('../atlas-world-detail.js',import.meta.url),'utf8')+'\nAIPWorldDetail');
const feature={type:'Feature',properties:{shapeName:'Test',shapeISO:'XX-1'},geometry:{type:'Polygon',coordinates:[[[1,2],[2,2],[2,3],[1,2]]]}};
test('valid ISO codes',()=>{assert.equal(api.validIso('DEU'),true);assert.equal(api.validIso('../'),false)});
test('normalizes polygons and projects finite paths',()=>{const rows=api.normalize({type:'FeatureCollection',features:[feature]});assert.equal(rows[0].name,'Test');assert.match(api.layout(rows)[0].d,/^M[\d.]+,[\d.]+L/)});
test('rejects absent or invalid geometry',()=>{assert.throws(()=>api.normalize({type:'FeatureCollection',features:[]}));assert.throws(()=>api.normalize({type:'FeatureCollection',features:[{geometry:{type:'Point',coordinates:[1,2]}}]}))});
