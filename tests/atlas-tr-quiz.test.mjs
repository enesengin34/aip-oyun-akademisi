import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});for(const f of ['atlas-turkiye.js','atlas-ilce.js','atlas-tr-quiz.js'])vm.runInContext(readFileSync(new URL('../'+f,import.meta.url),'utf8'),ctx);const {q,r,h}=vm.runInContext('({q:AIPTurkeyQuiz,r:AIPTurkeyAtlas.records,h:AIPDistrictAtlas.provinceHistory})',ctx);
test('81 unique map targets',()=>{const p=q.questions('province',r,h);assert.equal(p.length,81);assert.equal(new Set(p.map(x=>x.answer)).size,81)});
test('choice questions have unique correct option',()=>{for(const mode of ['plate','region','history'])for(const x of q.questions(mode,r,h)){assert.equal(x.options.length,4);assert.equal(new Set(x.options).size,4);assert.ok(x.options.includes(x.answer));}});
test('history limited to existing records',()=>assert.equal(q.questions('history',r,h).length,28));
test('district questions limited to selected geometry',()=>{const p=q.questions('district',r,h,[{name:'Posof'},{name:'Hanak'}]);assert.equal(p.length,2);assert.ok(p.some(x=>x.answer==='Posof'))});
