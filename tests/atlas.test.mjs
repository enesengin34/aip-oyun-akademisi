import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GET,POST} from '../api/books.mjs';
const base='https://www.oyunakademisi.org/api/books?action=';
const request=(action,method='GET',body)=>new Request(base+action,{method,headers:method==='POST'?{'Origin':'https://www.oyunakademisi.org','Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
const data=JSON.parse(readFileSync(new URL('../atlas-data/atlas-questions.json',import.meta.url),'utf8'));
const map=JSON.parse(readFileSync(new URL('../atlas-data/world.geojson',import.meta.url),'utf8'));
test('Atlas uses valid Natural Earth country boundaries',()=>{
 assert.equal(map.type,'FeatureCollection');assert.ok(map.features.length>150);
 const iso=new Set(map.features.map(f=>f.properties.iso3));
 assert.ok(data.countries.length>65);
 for(const country of data.countries){assert.ok(iso.has(country.iso3),country.name);assert.equal(country.iso2.length,2);assert.ok(country.capital)}
});
test('physical geography categories have usable geolocated items',()=>{
 for(const [cat,places] of Object.entries(data.places)){
  assert.ok(places.length>=6,cat);
  for(const place of places){assert.ok(place.name);assert.ok(place.lon>=-180&&place.lon<=180);assert.ok(place.lat>=-90&&place.lat<=90);}
 }
});
test('Atlas game start requires a signed student session',async()=>{
 const r=await POST(request('atlas-begin','POST',{mode:'countries',level:'normal',region:'world',count:10}));assert.equal(r.status,401);
});
test('Atlas management cannot be read without admin authorization',async()=>{
 const r=await GET(request('admin-atlas'));assert.equal(r.status,401);
});
test('Atlas scores cannot be deleted by nonadmin',async()=>{
 const r=await POST(request('admin-atlas-delete','POST',{id:'11111111-1111-4111-8111-111111111111'}));assert.equal(r.status,401);
});
test('Atlas leaderboard rejects unknown category',async()=>{
 const r=await GET(new Request(base+'atlas-board&mode=wrong&level=normal&region=world&count=10'));assert.equal(r.status,400);
});
