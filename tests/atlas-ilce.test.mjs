import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});vm.runInContext(readFileSync(new URL('../atlas-ilce.js',import.meta.url),'utf8')+'\nglobalThis.api=AIPDistrictAtlas;',ctx);const a=ctx.api;
const p={code:'34',districts:1};const fixture=()=>({type:'Topology',transform:{scale:[.1,.1],translate:[28,40]},arcs:[[[0,0],[10,0],[0,10],[-10,0],[0,-10]]],objects:{districts:{type:'GeometryCollection',geometries:[{type:'Polygon',arcs:[[0]],properties:{il_kodu:34,ilce_adi:'Esenler',alan_km2:18}}]}}});
test('district topology decoding and path layout',()=>{const d=a.decode(fixture(),p);assert.equal(d[0].name,'Esenler');assert.equal(d[0].polygons[0][0][1][0],29);assert.match(a.layout(d)[0].d,/^M.*Z$/);});
test('reversed arcs and missing districts',()=>{const f=fixture();f.objects.districts.geometries[0].arcs=[[-1]];assert.equal(a.decode(f,p).length,1);assert.throws(()=>a.decode(f,{...p,districts:2}));assert.throws(()=>a.decode(f,{...p,code:'06'}));});
test('historical records and honest missing fields',()=>{assert.equal(Object.keys(a.provinceHistory).length,14);assert.match(a.provinceFields('75'),/1992.*Kars/);assert.match(a.provinceFields('34'),/Henüz doğrulanmadı/);assert.equal(a.districtHistory['34:esenler'][0],1993);});
