import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const api=vm.runInNewContext(fs.readFileSync(new URL('../atlas-world-detail.js',import.meta.url),'utf8')+'\nAIPWorldDetail');
const feature={type:'Feature',properties:{shapeName:'Test',shapeISO:'XX-1'},geometry:{type:'Polygon',coordinates:[[[1,2],[2,2],[2,3],[1,2]]]}};
test('valid ISO codes',()=>{assert.equal(api.validIso('DEU'),true);assert.equal(api.validIso('../'),false)});
test('normalizes polygons and projects finite paths',()=>{const rows=api.normalize({type:'FeatureCollection',features:[feature]});assert.equal(rows[0].name,'Test');assert.match(api.layout(rows)[0].d,/^M[\d.]+,[\d.]+L/)});
test('rejects absent or invalid geometry',()=>{assert.throws(()=>api.normalize({type:'FeatureCollection',features:[]}));assert.throws(()=>api.normalize({type:'FeatureCollection',features:[{geometry:{type:'Point',coordinates:[1,2]}}]}))});

test('geographic area and interior anchor for a one degree square',()=>{const row={polys:[[[[0,0],[1,0],[1,1],[0,1],[0,0]]]]};assert.ok(api.area(row)>12300&&api.area(row)<12400);assert.deepEqual(Array.from(api.anchor(row)),[.5,.5]);});
test('ADM2 filtering respects parent geometry and holes',()=>{const sq=(x,y,w)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w],[x,y]];const parent={polys:[[sq(0,0,10),sq(4,4,2)]]};const a={polys:[[sq(1,1,1)]]},b={polys:[[sq(4.2,4.2,1)]]},c={polys:[[sq(12,12,1)]]};assert.deepEqual(Array.from(api.children([a,b,c],parent)),[a]);});
test('population skips missing and unsafe codes without requests',async()=>{assert.equal(await api.population(''),null);assert.equal(await api.population('XX-"bad'),null);});
