/* V15.3.2 — independent historical and demographic data layer. */
const AIPAtlasFacts=(()=>{
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=s=>String(s??'').normalize('NFC').toLocaleLowerCase('tr').replace(/â/g,'a').trim();
 const missing='Henüz doğrulanmadı';
 const key=(code,name)=>String(code).padStart(2,'0')+':'+norm(name);
 const district=(code,name)=>AIPSettlementHistory.districts[key(code,name)]||{};
 const province=code=>AIPSettlementHistory.provinces[String(code).padStart(2,'0')]||{};
 const field=(label,value)=>`<dt>${esc(label)}</dt><dd>${esc(value??missing)}</dd>`;
 const extra=h=>field('Eski adı / adları',h.oldNames)+field('Önceki bağlı olduğu il',h.previousProvince);
 const timeline=h=>{const events=(h.events||[]).filter(e=>Number.isInteger(e.year)&&e.year>0&&typeof e.text==='string').sort((a,b)=>a.year-b.year);return events.length?`<h4>İdari ve tarihsel zaman çizelgesi</h4><ol>${events.map(e=>`<li><strong>${e.year}</strong> — ${esc(e.text)}</li>`).join('')}</ol>`:'';};
 const sections=h=>`<section class="atlas-fact-source"><h4>Kısa tarihçesi</h4><p>${esc(h.history||missing)}</p><h4>İsminin kökeni</h4><p>${esc(h.origin||missing)}</p><h4>Biliyor muydun?</h4><p>${esc(h.fact||missing)}</p>${timeline(h)}${(h.sources||[]).filter(u=>/^https:\/\//.test(u)).map((u,i)=>`<a href="${esc(u)}" target="_blank" rel="noopener">Kaynak ${i+1}</a> `).join('')}</section>`;
 const popURL='https://api.turkiyeapi.dev/v2/datasets/2025/districts.json';
 function parsePopulation(payload){const rows=Array.isArray(payload)?payload:payload?.data;if(!Array.isArray(rows)||rows.length!==973)throw Error('973 ilçe kaydı bekleniyor');const map=new Map();let total=0;for(const r of rows){const p=Number(r.provinceId),n=r.population;if(!Number.isInteger(p)||p<1||p>81||typeof r.name!=='string'||!r.name.trim()||!Number.isSafeInteger(n)||n<0)throw Error('Geçersiz nüfus kaydı');const k=key(p,r.name);if(map.has(k))throw Error('Yinelenen ilçe');map.set(k,n);total+=n;}if(total!==86092168)throw Error('2025 toplam nüfusu uyuşmuyor');return map;}
 let pending;
 async function populations(){if(!pending)pending=(async()=>{for(const url of ['atlas-data/ilce-nufus-2025.json',popURL]){try{const res=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!res.ok)continue;return parsePopulation(await res.json());}catch{}}throw Error('Nüfus kaynağı yüklenemedi');})().catch(e=>{pending=null;throw e});return pending;}
 function findPopulation(map,code,name,provinceName){const n=norm(name);const exact=map.get(key(code,name));if(exact!==undefined)return exact;if(n===norm(provinceName)+' merkez'||n==='merkez')return map.get(key(code,'Merkez'))??map.get(key(code,provinceName+' Merkez'))??map.get(key(code,provinceName));return undefined;}
 async function fillPopulation(el,code,name,provinceName){try{const n=findPopulation(await populations(),code,name,provinceName);if(el.isConnected)el.textContent=n===undefined?'Eşleşme bulunamadı':n.toLocaleString('tr-TR')+' kişi';}catch{if(el.isConnected)el.textContent='Nüfus verisi yüklenemedi; tekrar ilçe seçerek deneyin.';}}
 return {district,province,timeline,field,extra,sections,parsePopulation,findPopulation,fillPopulation};
})();
