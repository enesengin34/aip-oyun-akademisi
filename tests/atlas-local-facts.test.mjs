import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({URL});for(const f of ['atlas-data/yerlesim-yerel-tarih.js','atlas-local-facts.js'])vm.runInContext(readFileSync(new URL('../'+f,import.meta.url),'utf8'),ctx);const a=vm.runInContext('AIPLocalFacts',ctx);
test('history lookup scopes by province district and type',()=>{const row={name:'TÜRKGÖZÜ Köyü',kind:'k'};assert.equal(a.lookup({code:'75'},{name:'Posof'},row).oldNames[0],'Badele');assert.equal(a.lookup({code:'34'},{name:'Posof'},row),null);assert.equal(a.lookup({code:'75'},{name:'Posof'},{...row,kind:'m'}),null);});
test('unknown records never imply no prior status',()=>{assert.match(a.markup(null),/Henüz doğrulanmadı/);assert.match(a.markup(null),/İlçelikten çıkarıldığı yıl/);});
test('card escapes content and ignores unsafe sources',()=>{const html=a.markup({history:'<img>',sources:['javascript:alert(1)']});assert.match(html,/&lt;img&gt;/);assert.doesNotMatch(html,/javascript:/);});
test('elevation pixel coordinates are bounded',()=>{assert.equal(a.samplePoint(null),null);assert.equal(a.samplePoint([0,90]),null);const p=a.samplePoint([28.8,41]);assert.ok(p.px>=0&&p.px<256&&p.py>=0&&p.py<256);});

test('live abbreviated names resolve history',()=>{for(const [code,district,name,kind,old] of [['75','Posof','Türkgözü Köy.','k','Badele'],['75','Posof','Sarıdarı Köy.','k','Stepansminda'],['34','Esenler','Atışalanı Mah.','m','Havaalanı']])assert.equal(a.lookup({code},{name:district},{name,kind}).oldNames[0],old);});
test('scoped fallback location never overrides existing geometry',()=>{const p={code:'75'},d={name:'Posof'},r={key:'36506',name:'Türkgözü Köy.',kind:'k',location:null};assert.equal(a.enrichLocation(p,d,r).location[0],42.8195);assert.equal(a.enrichLocation({code:'34'},d,r).location,null);assert.equal(a.enrichLocation(p,d,{...r,location:[1,2]}).location[0],1);});
test('elevation button precedes historical fields',()=>{const html=a.markup(null);assert.ok(html.indexOf('data-local-elevation')<html.indexOf('Eski adı'));});
