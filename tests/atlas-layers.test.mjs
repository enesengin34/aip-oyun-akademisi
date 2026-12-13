import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../atlas.js',import.meta.url),'utf8');
const geo=JSON.parse(readFileSync(new URL('../atlas-data/world.geojson',import.meta.url),'utf8'));
const data=JSON.parse(readFileSync(new URL('../atlas-data/atlas-questions.json',import.meta.url),'utf8'));
const ctx=vm.createContext({geoInput:geo,dataInput:data});
vm.runInContext(src.replace('return {open,leave,modes};','return {defaultLayer,proj,mapSvg,layerControls,setup:(layer,learn)=>{geo=geoInput;data=dataInput;state={layer,learn};}};')+'\nglobalThis.atlas=AIPAtlas;',ctx);
const a=ctx.atlas;
test('physical categories choose relief; political categories keep original layer',()=>{
 for(const k of ['rivers','seas','lakes','mountains','deserts','islands','volcanoes','straits'])assert.equal(a.defaultLayer(k),'physical');
 for(const k of ['countryhunt','countries','flags','capitals','continents','cities'])assert.equal(a.defaultLayer(k),'political');
});
test('relief and existing SVG share projection and preserve country targets',()=>{
 assert.deepEqual(Array.from(a.proj([-180,85])),[0,0]);assert.deepEqual(Array.from(a.proj([180,-85])),[1000,520]);
 a.setup('physical',true);const html=a.mapSvg();assert.match(html,/physical-etopo\.jpg/);assert.match(html,/data-iso="TUR"/);assert.match(html,/atlas-layer-physical/);assert.match(html,/Türkiye/);
 const image=readFileSync(new URL('../atlas-data/physical-etopo.jpg',import.meta.url));assert.equal(image.readUInt16BE(0),0xffd8);
});
test('learning allows layer selection, competition does not expose switches or country labels',()=>{
 a.setup('political',true);assert.match(a.layerControls(),/data-atlas-layer="physical"/);assert.match(a.mapSvg(),/Türkiye/);
 a.setup('political',false);assert.doesNotMatch(a.layerControls(),/data-atlas-layer/);assert.doesNotMatch(a.mapSvg(),/>Türkiye</);
});
