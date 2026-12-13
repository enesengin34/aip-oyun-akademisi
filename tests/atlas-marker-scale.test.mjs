import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../atlas.js',import.meta.url),'utf8');
const ctx=vm.createContext({});
vm.runInContext(src.replace('return {open,leave,modes};','return {resizeMarkers,updateView,setup:(node,box)=>{mapNode=node;viewBox=box}};')+'\nglobalThis.atlas=AIPAtlas;',ctx);
function mock(scale){const glyph={transform:null,setAttribute(k,v){this[k]=v}};return {glyph,scale,attrs:{},getScreenCTM(){return {a:this.scale,b:0}},querySelectorAll(){return [glyph]},setAttribute(k,v){this.attrs[k]=v}}}
test('point and label screen sizes stay fixed at all map scales',()=>{const svg=mock(1);ctx.atlas.setup(svg,[0,0,1000,520]);for(const scale of [.32,.9,1,4,14]){svg.scale=scale;ctx.atlas.resizeMarkers();const inverse=Number(svg.glyph.transform.slice(6,-1));assert.ok(Math.abs(scale*inverse-1)<1e-12)}});
test('viewbox updates also compensate marker scale without changing coordinates',()=>{const svg=mock(8);ctx.atlas.setup(svg,[200,100,125,65]);ctx.atlas.updateView();assert.equal(svg.attrs.viewBox,'200 100 125 65');assert.equal(svg.glyph.transform,'scale(0.125)')});
test('hidden or unavailable SVG matrix is harmless',()=>{const svg=mock(0);ctx.atlas.setup(svg,[0,0,1000,520]);ctx.atlas.resizeMarkers();assert.equal(svg.glyph.transform,null);svg.getScreenCTM=()=>null;ctx.atlas.resizeMarkers();assert.equal(svg.glyph.transform,null)});
