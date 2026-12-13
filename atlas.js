/* V15.2.2 — AİP Dünya Atlası. Independently authored quiz, Natural Earth public-domain borders. */
'use strict';
const AIPAtlas=(()=>{
 const root=()=>document.getElementById('app');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const modes={countryhunt:['🎯','Haritada Ülkeyi Bul','Adı verilen ülkeye haritada dokun.'],countries:['🗺️','Ülkeleri Bul','Ülkenin üzerine dokun.'],flags:['🚩','Bayraklar','Gösterilen bayrağın ülkesini seç.'],capitals:['🏛️','Başkentler','Doğru başkenti bul.'],continents:['🧭','Kıtalar','Ülkenin hangi kıtada olduğunu seç.'],rivers:['🏞️','Nehirler','Haritadaki işaretin hangi nehri gösterdiğini bul.'],seas:['🌊','Denizler ve Okyanuslar','Haritadaki su kütlesini tanı.'],lakes:['💧','Göller','İşaretli gölü tanı.'],mountains:['⛰️','Dağlar ve Zirveler','İşaretli dağ veya sıradağı tanı.'],deserts:['🏜️','Çöller','İşaretli çölün adını bul.'],islands:['🏝️','Adalar','İşaretli adayı tanı.'],volcanoes:['🌋','Yanardağlar','İşaretli yanardağı tanı.'],straits:['🛳️','Boğazlar ve Kanallar','İşaretli boğaz veya kanalı tanı.'],cities:['🏙️','Şehirler','Haritadaki şehri tanı.']};
 const continentNames={'Europe':'Avrupa','Asia':'Asya','Africa':'Afrika','North America':'Kuzey Amerika','South America':'Güney Amerika','Oceania':'Okyanusya'};
 const regions={world:'Dünya Geneli',Europe:'Avrupa',Asia:'Asya',Africa:'Afrika','North America':'Kuzey Amerika','South America':'Güney Amerika',Oceania:'Okyanusya'};
 const continentBox={world:[0,0,1000,520],Europe:[430,65,210,185],Asia:[495,42,490,295],Africa:[415,210,280,250],'North America':[0,35,350,275],'South America':[260,255,240,260],Oceania:[750,285,245,210]};
 let geo=null,data=null,facts=null,loading=null,state=null,viewBox=[0,0,1000,520],mapNode=null,raf=null,advanceTimer=null;
 const clearAdvance=()=>{if(advanceTimer!==null){clearTimeout(advanceTimer);advanceTimer=null}};
 const physicalModes=new Set(['rivers','seas','lakes','mountains','deserts','islands','volcanoes','straits']);
 const placeStyles={rivers:['#2563eb','Nehir'],seas:['#164e85','Deniz / su kütlesi'],lakes:['#0891b2','Göl'],mountains:['#92400e','Dağ / zirve'],deserts:['#eab308','Çöl'],islands:['#15803d','Ada'],volcanoes:['#dc2626','Yanardağ'],straits:['#9333ea','Boğaz / kanal'],cities:['#475569','Şehir']};
 const defaultLayer=mode=>physicalModes.has(mode)?'physical':'political';
 const isMapQuestion=()=>state.mode==='countries'||state.mode==='countryhunt';
 const proj=([lon,lat])=>[(lon+180)*1000/360,(85-Math.max(-85,Math.min(85,lat)))*520/170];
 const parts=geom=>geom.type==='Polygon'?[geom.coordinates]:geom.type==='MultiPolygon'?geom.coordinates:[];
 const path=geom=>parts(geom).map(p=>p.map(r=>r.map((pt,i)=>{const [x,y]=proj(pt);return (i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}).join('')+'Z').join('')).join('');
 const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const nameOf=f=>data.countries.find(c=>c.iso3===f.properties.iso3)?.name||f.properties.name;
 const filteredCountries=()=>data.countries.filter(c=>{const f=geo.features.find(x=>x.properties.iso3===c.iso3);return f&&(state.region==='world'||f.properties.continent===state.region)});
 const eligible=()=>isMapQuestion()||['capitals','flags','continents'].includes(state.mode)?filteredCountries(): (data.places[state.mode]||[]).filter(p=>state.region==='world'||p.continent===regions[state.region]);
 // Flag glyphs become two-letter codes on Windows without a color emoji font.
 // Render a real flag image (country-code URL); keep text visible only if both image services fail.
 const flagMarkup=iso=>{const code=String(iso||'').trim().toLowerCase();if(!/^[a-z]{2}$/.test(code))return '<span>Bayrak bilgisi bulunamadı</span>';
   return `<img class="atlas-flag-image" src="https://flagcdn.com/w320/${code}.png" alt="Bayrak görseli" decoding="async" referrerpolicy="no-referrer" data-atlas-flag-code="${code}"><span class="atlas-flag-fallback" hidden>Bayrak yüklenemedi. İnternet bağlantısını kontrol edin.</span>`;
 };
 const regionOptions=()=>Object.entries(regions).map(([id,n])=>`<option value="${id}">${n}</option>`).join('');
 async function load(){if(data&&geo)return;if(!loading)loading=Promise.all([fetch('atlas-data/world.geojson').then(r=>{if(!r.ok)throw Error('Dünya haritası indirilemedi.');return r.json()}),fetch('atlas-data/atlas-questions.json').then(r=>{if(!r.ok)throw Error('Soru bankası yüklenemedi.');return r.json()}),fetch('atlas-data/country-facts.json').then(r=>r.ok?r.json():{countries:{}}).catch(()=>({countries:{}}))]).then(([g,q,f])=>{geo=g;data=q;facts=f.countries||{}});return loading}
 function startPage(){stopClock();state={mode:null,region:'world',level:'normal',count:10,at:0,correct:0,answers:[],seconds:0,ticket:null,done:false,questionSeconds:10};landing()}
 function landing(){stopMarkerResize();root().innerHTML=`<div class="atlas-app"><section class="atlas-hero"><div><span class="atlas-eyebrow">🌍 AİP OYUN AKADEMİSİ</span><h1>🗺️ AİP Dünya Atlası</h1><p>Haritayı keşfet, dünyanın coğrafyasını öğren ve bilgini yarışmada göster!</p></div><button class="atlas-secondary" id="atlas-back">← Ana Sayfa</button></section><div class="atlas-panel"><h2>Bir kategori seç</h2><div class="atlas-categories">${Object.entries(modes).map(([k,v])=>`<button type="button" data-atlas-mode="${k}" class="atlas-cat ${state.mode===k?'selected':''}" aria-pressed="${state.mode===k}"><span>${v[0]}</span><b>${v[1]}</b></button>`).join('')}</div><div class="atlas-config"><label>Coğrafi kapsam<select id="atlas-region">${regionOptions()}</select></label><label>Zorluk<select id="atlas-level"><option value="easy">Kolay</option><option selected value="normal">Orta</option><option value="hard">Zor</option></select></label><label>Soru sayısı<select id="atlas-count"><option value="10">10 soru</option><option value="20">20 soru</option><option value="25">25 soru</option></select></label></div><p id="atlas-availability" class="atlas-muted"></p><div class="atlas-actions"><button class="atlas-primary" id="atlas-play">▶ Yarışmaya Başla</button><button class="atlas-secondary" id="atlas-learn">🔎 Öğrenme Modu</button><button class="atlas-primary" id="atlas-turkiye">🇹🇷 Türkiye’nin 81 İli</button><button class="atlas-primary" id="atlas-tr-quiz">🇹🇷 Türkiye Atlası Yarışmaları</button></div><p class="atlas-note">Yarışmada öğrenci hesabı ve her soru için süre sınırı vardır (varsayılan 10 saniye, yönetici 5–15 saniye ayarlayabilir). Öğrenme modunda süre ve puan yoktur. Siyasi harita: Natural Earth. Fiziki harita: NOAA ETOPO1 (Basemap dağıtımı).</p></div><section id="atlas-admin" class="atlas-panel" hidden></section></div>`;
 root().querySelector('#atlas-back').onclick=()=>route('home');root().querySelectorAll('[data-atlas-mode]').forEach(b=>b.onclick=()=>{state.mode=state.mode===b.dataset.atlasMode?null:b.dataset.atlasMode;root().querySelectorAll('[data-atlas-mode]').forEach(c=>{c.classList.toggle('selected',c.dataset.atlasMode===state.mode);c.setAttribute('aria-pressed',String(c.dataset.atlasMode===state.mode));});availability()});root().querySelector('#atlas-region').onchange=e=>{state.region=e.target.value;availability()};root().querySelector('#atlas-level').onchange=e=>{state.level=e.target.value;availability()};root().querySelector('#atlas-count').onchange=e=>{state.count=Number(e.target.value);availability()};root().querySelector('#atlas-play').onclick=()=>begin(false);root().querySelector('#atlas-learn').onclick=()=>begin(true);root().querySelector('#atlas-turkiye').onclick=()=>AIPTurkeyAtlas.open(landing);root().querySelector("#atlas-tr-quiz").onclick=()=>AIPTurkeyQuiz.open(landing);availability();loadAdmin()}
 function availability(){
  const el=root().querySelector('#atlas-availability'),play=root().querySelector('#atlas-play'),learn=root().querySelector('#atlas-learn');
  if(!data||!geo){el.textContent='Harita ve coğrafya bilgileri yükleniyor…';play.disabled=true;learn.disabled=true;return;}
  learn.disabled=false;
  if(!state.mode){el.textContent='Yarışma için bir kategori seçin. Öğrenme Modu, kategori seçmeden de kullanılabilir.';play.disabled=true;return;}
  const pool=eligible(),available=pool.length>=4;
  el.textContent=available?`${pool.length} coğrafi bilgiyle çalışma yapılabilir. Aynı öğe gerektiğinde başka soruda tekrar çıkabilir.`:'Bu kategori ve bölgede henüz yeterli içerik yok. Dünya Geneli seçin.';
  play.disabled=!available;
 }
 function makeQuestions(){let pool=eligible();if(state.level==='easy')pool=pool.slice(0,Math.max(4,Math.ceil(pool.length*.55)));if(state.level==='normal')pool=pool.slice(0,Math.max(4,Math.ceil(pool.length*.85)));pool=shuffle(pool);const questions=[];for(let i=0;i<state.count;i++)questions.push(pool[i%pool.length]);return questions}
 const api=async(action,body,query='')=>{const r=await fetch('/api/books?action='+encodeURIComponent(action)+query,{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});const j=await r.json();if(!r.ok)throw Error(j.error||'Bağlantı sorunu');return j};
 async function begin(learn){try{await load();if(learn&&!state.mode)state.mode='countries';if(!learn){if(!await AIPMember.requireStudent())return;const r=await api('atlas-begin',{mode:state.mode,level:state.level,region:state.region,count:state.count});state.ticket=r.ticket;state.questionSeconds=Number(r.questionSeconds)||10;}state.learn=learn;state.placeFilter=physicalModes.has(state.mode)?state.mode:'all';state.selectedPlace=null;state.layer=defaultLayer(state.mode);state.questions=learn?[{}]:makeQuestions();state.at=0;state.correct=0;state.answers=[];state.started=learn?null:performance.now();state.done=false;renderQuestion()}catch(err){alert('Atlas başlatılamadı: '+err.message)}}
 function mapSvg(){return `<div class="atlas-map-viewport"><svg id="atlas-map" aria-label="Etkileşimli dünya haritası" viewBox="${viewBox.join(' ')}" class="atlas-layer-${state.layer}" role="${state.learn?'group':'img'}" xmlns="http://www.w3.org/2000/svg"><rect width="1000" height="520" fill="#c2edf5"/><image class="atlas-relief" href="atlas-data/physical-etopo.jpg" width="1000" height="520" preserveAspectRatio="none" pointer-events="none"/><g>${geo.features.map(f=>`<path data-iso="${esc(f.properties.iso3)}" class="atlas-land" d="${path(f.geometry)}"/>`).join('')}</g><g class="atlas-country-labels" pointer-events="none">${state.learn?geo.features.map(f=>{const c=data.countries.find(c=>c.iso3===f.properties.iso3);const pt=f.properties.labelPoint;if(!pt||!c)return '';const [x,y]=proj(pt);return `<g transform="translate(${x} ${y})"><g data-fixed-marker><text x="0" y="0">${esc(c.name)}</text></g></g>`}).join(''):''}</g><g id="atlas-marker"></g></svg><div class="atlas-map-controls"><button type="button" id="atlas-plus" aria-label="Haritayı yakınlaştır">＋</button><button type="button" id="atlas-minus" aria-label="Haritayı uzaklaştır">−</button><button type="button" id="atlas-reset" aria-label="Haritayı sıfırla">⌖</button></div></div>`}
 function layerControls(){return `<div class="atlas-layer-bar">${state.learn?`<div role="group" aria-label="Harita katmanı"><button type="button" data-atlas-layer="political" aria-pressed="${state.layer==='political'}">🗺️ Siyasi Harita</button><button type="button" data-atlas-layer="physical" aria-pressed="${state.layer==='physical'}">⛰️ Fiziki Harita</button></div>`:`<strong>${state.layer==='physical'?'⛰️ Fiziki Harita':'🗺️ Siyasi Harita'}</strong>`}<span class="atlas-layer-legend" id="atlas-layer-legend"></span></div>`}
 function applyLayer(){mapNode.classList.toggle('atlas-layer-physical',state.layer==='physical');mapNode.classList.toggle('atlas-layer-political',state.layer==='political');root().querySelectorAll('[data-atlas-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.atlasLayer===state.layer)));root().querySelector('#atlas-layer-legend').textContent=state.layer==='physical'?'Renkli yükselti ve deniz tabanı görünümü · NOAA ETOPO1':'Ülke sınırları · Natural Earth';}
 function fitRegion(){viewBox=[...(continentBox[state.region]||continentBox.world)]}
 const num=v=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}).format(v):'Bilgi bulunamadı';
 const factCache=new Map();let factRequest=0;
 async function countryCard(iso){
  const f=geo.features.find(x=>x.properties.iso3===iso),c=data.countries.find(x=>x.iso3===iso),host=root().querySelector('#atlas-fact-card');
  if(!host||!f)return;
  state.selectedPlace=null;mapNode?.querySelectorAll('.atlas-place-selected').forEach(el=>{el.classList.remove('atlas-place-selected');el.setAttribute('aria-pressed','false')});const list=root().querySelector('#atlas-place-list');if(list)list.value='';
  const token=++factRequest,local=facts?.[iso]||{},previous=factCache.get(iso);
  const title=c?.name||f.properties.name||iso;
  const render=(remote={},note='Yerel başvuru verisi')=>{
    const area=typeof remote.area==='number'&&remote.area>0?remote.area:local.areaKm2;
    const cap=remote.capital||c?.capital||local.capital||null;
    const pop=(typeof remote.population==='number'&&remote.population>0)?remote.population:local.population;
    const populationSource=(typeof remote.population==='number'&&remote.population>0)?(note.includes('Dünya Bankası')?note:'Çevrim içi ülke servisi (referans yılı belirtilmemiş)'):(local.population?`${local.populationSource||'Yerel veri'} · ${local.populationYear||'yıl bilgisi yok'}`:'Nüfus verisi bulunamadı');
    const admin=local.adminCount&&local.adminType?`${num(local.adminCount)} ${local.adminType}${local.adminSource==='historical'?' (arşiv bilgisi; güncelliği doğrulanmadı)':''}`:'Doğrulanmış idari bölüm sayısı bulunamadı';
    const areaNote=!remote.area&&local.areaSource==='historical'?' (başvuru verisi)':'';
    host.innerHTML=`<h3>🌍 ${esc(title)}</h3><dl class="atlas-fact-grid"><dt>Ülke adı</dt><dd>${esc(title)}</dd><dt>Yüzölçümü</dt><dd>${area?esc(num(area)+' km²'+areaNote):'Bilgi bulunamadı'}</dd><dt>Nüfus</dt><dd>${typeof pop==='number'&&pop>0?esc(num(pop)):'Bilgi bulunamadı'}<small class="atlas-population-source">${esc(populationSource)}</small></dd><dt>Başkenti</dt><dd>${cap?esc(Array.isArray(cap)?cap.join(', '):cap):'Bilgi bulunamadı'}</dd><dt>Şehir / Eyalet Sayısı</dt><dd>${esc(admin)}</dd></dl>${iso==='TUR'?'<button type="button" id="atlas-turkiye-detail" class="atlas-primary">🇹🇷 Türkiye’nin 81 ilini keşfet</button>':(/^[A-Z]{3}$/.test(iso)?'<button type="button" id="atlas-world-detail" class="atlas-primary">İdari bölgelerini keşfet</button>':'')}<p class="atlas-fact-source">${esc(note)} · İl, eyalet ve bölge kavramları ülkelere göre farklıdır. Arşiv idari birim sayıları güncel resmî sayılar değildir.</p>`;
    if(iso==='TUR')host.querySelector('#atlas-turkiye-detail').onclick=()=>{++factRequest;stopMarkerResize();AIPTurkeyAtlas.open(()=>begin(true),"",()=>begin(true))};
    const detail=host.querySelector('#atlas-world-detail');if(detail)detail.onclick=()=>openWorldDetail(iso,title);
  };
  host.hidden=false;
  render(previous?.data||{},previous?.note||'Yerel başvuru verisi; çevrim içi güncel bilgi kontrol ediliyor…');
  host.scrollIntoView({block:'nearest',behavior:'smooth'});
  if(previous)return;
  const code=(c?.iso2||local.iso2||iso).toLowerCase();
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),6000);
  try{
    const r=await fetch(`https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}?fields=population,area,capital`,{signal:ctrl.signal});
    if(!r.ok)throw Error('Ülke servisine ulaşılamadı');
    const response=await r.json(),j=Array.isArray(response)?response[0]:response;
    if(!j||typeof j!=='object')throw Error('Ülke verisi alınamadı');
    const result={population:typeof j.population==='number'?j.population:null,area:typeof j.area==='number'?j.area:null,capital:Array.isArray(j.capital)?j.capital.filter(Boolean):null};
    const record={data:result,note:'Çevrim içi REST Countries verisi; nüfusun referans yılı kaynağa bağlıdır'};
    factCache.set(iso,record);
    if(token===factRequest&&root().contains(host))render(record.data,record.note);
  }catch{
    // Only population is requested from the World Bank fallback; area/capital stay local.
    try{
      const backupCtrl=new AbortController(),backupTimeout=setTimeout(()=>backupCtrl.abort(),5500);
      const rr=await fetch(`https://api.worldbank.org/v2/country/${encodeURIComponent(code.toUpperCase())}/indicator/SP.POP.TOTL?format=json&mrv=1`,{signal:backupCtrl.signal}).finally(()=>clearTimeout(backupTimeout));
      if(!rr.ok)throw Error('World Bank unavailable');
      const j=await rr.json(),point=Array.isArray(j)&&Array.isArray(j[1])?j[1].find(x=>typeof x.value==='number'):null;
      if(!point)throw Error('World Bank no data');
      const record={data:{population:point.value},note:`Nüfus: Dünya Bankası (${point.date} yılı); diğer alanlar yerel başvuru verisinden`};
      factCache.set(iso,record);
      if(token===factRequest&&root().contains(host))render(record.data,record.note);
    }catch{
      const record={data:{},note:'Çevrim içi veri kaynağına erişilemedi. Yüzölçümü ve başkent için yerel başvuru verisi kullanılıyor'};
      factCache.set(iso,record);
      if(token===factRequest&&root().contains(host))render(record.data,record.note);
    }
  }finally{clearTimeout(timeout)}
 }
 function openWorldDetail(iso,title){++factRequest;stopMarkerResize();AIPWorldDetail.open(iso,title,()=>begin(true));}
 function mapSetup(){stopMarkerResize();mapNode=root().querySelector('#atlas-map');const land=mapNode.querySelectorAll('[data-iso]');land.forEach(p=>{if(isMapQuestion()&&!state.learn){p.classList.add('atlas-clickable');p.addEventListener('click',e=>{e.stopPropagation();respond(p.dataset.iso)})}if(state.learn){p.classList.add('atlas-clickable');p.addEventListener('click',e=>{e.stopPropagation();const f=geo.features.find(x=>x.properties.iso3===p.dataset.iso);const c=data.countries.find(x=>x.iso3===p.dataset.iso);countryCard(p.dataset.iso)});if(p.dataset.iso==='TUR')p.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();++factRequest;stopMarkerResize();AIPTurkeyAtlas.open(()=>begin(true),"",()=>begin(true))});else if(/^[A-Z]{3}$/.test(p.dataset.iso))p.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();const iso=p.dataset.iso;openWorldDetail(iso,data.countries.find(c=>c.iso3===iso)?.name||iso)})}});
 root().querySelector('#atlas-plus').onclick=()=>zoom(.72);root().querySelector('#atlas-minus').onclick=()=>zoom(1.38);root().querySelector('#atlas-reset').onclick=()=>{fitRegion();updateView()};
 mapNode.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.16:.86)},{passive:false});
 // Keep mouse and touch input separate. Mobile browsers may cancel pointer gestures
 // on dense SVG maps; native non-passive touch events keep one continuous drag.
 let drag=null, suppressClick=false, panFrame=0, nextBox=null;
 const svg=mapNode;
 if(typeof ResizeObserver!=='undefined'){markerResize=new ResizeObserver(()=>{if(mapNode===svg&&svg.isConnected)resizeMarkers();else stopMarkerResize()});markerResize.observe(svg);}
 const flushPan=()=>{panFrame=0;if(nextBox&&mapNode===svg){viewBox=nextBox;updateView();}nextBox=null};
 const queuePan=box=>{nextBox=box;if(!panFrame)panFrame=requestAnimationFrame(flushPan)};
 const cancelPan=()=>{if(panFrame){cancelAnimationFrame(panFrame);panFrame=0}if(nextBox){viewBox=nextBox;updateView();nextBox=null}};
 // Account for SVG's preserveAspectRatio="xMidYMid meet": the CSS element can
 // be taller than the actual painted map on phones.
 const mapScale=()=>{const r=svg.getBoundingClientRect();const w=viewBox[2],h=viewBox[3];
   const ratio=Math.min(r.width/w,r.height/h);return ratio>0?ratio:1};
 const moveTo=(x,y)=>{if(!drag)return;
   const dist=Math.hypot(x-drag.x,y-drag.y);
   if(!drag.moved&&dist<5)return;
   drag.moved=true;svg.classList.add('atlas-dragging');
   const factor=drag.scale;
   const dx=(x-drag.x)/factor,dy=(y-drag.y)/factor;
   const box=[Math.max(0,Math.min(1000-drag.box[2],drag.box[0]-dx)),
     Math.max(0,Math.min(520-drag.box[3],drag.box[1]-dy)),drag.box[2],drag.box[3]];
   queuePan(box);
 };
 const endDrag=()=>{if(!drag)return;cancelPan();if(drag.moved)suppressClick=true;
   drag=null;svg.classList.remove('atlas-dragging')};
 svg.addEventListener('click',e=>{if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 svg.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'||e.button!==0||drag)return;
   suppressClick=false;
   drag={type:'mouse',id:e.pointerId,x:e.clientX,y:e.clientY,box:[...viewBox],scale:mapScale(),moved:false};
 });
 svg.addEventListener('pointermove',e=>{if(drag?.type!=='mouse'||drag.id!==e.pointerId)return;
   if(e.buttons===0){endDrag();return}
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=5){try{svg.setPointerCapture(e.pointerId)}catch(_){}}
   moveTo(e.clientX,e.clientY);
 });
 for(const eventName of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(eventName,e=>{
   if(drag?.type==='mouse'&&drag.id===e.pointerId)endDrag();
 });
 const findTouch=touches=>{if(!drag)return null;for(let i=0;i<touches.length;i++)if(touches[i].identifier===drag.id)return touches[i];return null};
 svg.addEventListener('touchstart',e=>{
   if(drag||e.touches.length!==1)return;
   suppressClick=false;
   const t=e.changedTouches[0];drag={type:'touch',id:t.identifier,x:t.clientX,y:t.clientY,
     box:[...viewBox],scale:mapScale(),moved:false};
 },{passive:true});
 svg.addEventListener('touchmove',e=>{
   if(drag?.type!=='touch')return;
   const t=findTouch(e.touches);if(!t){endDrag();return}
   // Prevent the page from scrolling instead of moving the map.
   if(e.cancelable)e.preventDefault();
   moveTo(t.clientX,t.clientY);
 },{passive:false});
 for(const eventName of ['touchend','touchcancel'])svg.addEventListener(eventName,e=>{
   if(drag?.type!=='touch')return;
   if(!findTouch(e.touches))endDrag();
 },{passive:false});
 window.addEventListener('blur',endDrag,{once:true});

 }
 // Keep point geometry in CSS pixels while its outer anchor follows map coordinates.
 let markerResize=null;
 function stopMarkerResize(){markerResize?.disconnect();markerResize=null;}
 function resizeMarkers(){
  const svg=mapNode;if(!svg)return;
  const matrix=svg.getScreenCTM();if(!matrix)return;
  const scale=Math.hypot(matrix.a,matrix.b);if(!Number.isFinite(scale)||scale<=0)return;
  for(const glyph of svg.querySelectorAll('[data-fixed-marker]'))glyph.setAttribute('transform',`scale(${1/scale})`);
 }
 function updateView(){mapNode?.setAttribute('viewBox',viewBox.join(' '));resizeMarkers()}
 function zoom(f){const [x,y,w,h]=viewBox,nw=Math.max(70,Math.min(1000,w*f)),nh=Math.max(36,Math.min(520,h*f)),cx=x+w/2,cy=y+h/2;viewBox=[Math.max(0,Math.min(1000-nw,cx-nw/2)),Math.max(0,Math.min(520-nh,cy-nh/2)),nw,nh];updateView()}
 const questionPrompt=q=>isMapQuestion()?`Haritada ${q.name} ülkesini bul!`:state.mode==='capitals'?`${q.iso3==='ZAF'?'Güney Afrika’nın yürütme başkenti':q.iso3==='BOL'?'Bolivya’nın anayasal başkenti':q.name+' ülkesinin başkenti'} hangisi?`:state.mode==='flags'?`Bu bayrak hangi ülkeye ait?`:state.mode==='continents'?`${q.name} hangi kıtadadır?`:`Haritada işaretli ${modes[state.mode][1].toLocaleLowerCase('tr-TR')} ögesinin adı nedir?`;
 const correctValue=q=>isMapQuestion()?q.iso3:state.mode==='capitals'?q.capital:state.mode==='flags'?q.name:state.mode==='continents'?continentNames[geo.features.find(f=>f.properties.iso3===q.iso3)?.properties.continent]||'':q.name;
 function options(q){const good=correctValue(q),pool=state.mode==='continents'?Object.values(continentNames):state.mode==='capitals'?filteredCountries().map(c=>c.capital):state.mode==='flags'?filteredCountries().map(c=>c.name):eligible().map(c=>c.name);const distractors=shuffle([...new Set(pool.filter(x=>x&&x!==good))]).slice(0,5);return shuffle([good,...distractors])}
 function learningPlaces(){
  const keys=state.layer==='physical'?(state.placeFilter==='all'||!physicalModes.has(state.placeFilter)?[...physicalModes]:[state.placeFilter]):(state.mode==='cities'?['cities']:[]);
  return keys.flatMap(k=>(data.places[k]||[]).map((p,i)=>({...p,kind:k,id:k+'-'+i}))).filter(p=>state.region==='world'||p.continent===regions[state.region]);
 }
 function placeFilters(){return `<div id="atlas-place-tools" class="atlas-place-tools" hidden><div class="atlas-place-filters" role="group" aria-label="Coğrafya türü">${['all',...physicalModes].map(k=>`<button type="button" data-place-filter="${k}" aria-pressed="false">${k==='all'?'Tümü':`<span class="atlas-place-dot" style="background:${placeStyles[k][0]}"></span>${esc(modes[k][1])}`}</button>`).join('')}</div><label for="atlas-place-list">Bir coğrafya noktası seç <select id="atlas-place-list"></select></label><small id="atlas-place-count"></small></div>`}
 function placeCard(p){
  const host=root().querySelector('#atlas-fact-card');if(!host)return;
  ++factRequest;state.selectedPlace=p.id;
  mapNode.querySelectorAll('[data-learn-place]').forEach(el=>{const selected=el.dataset.learnPlace===p.id;el.classList.toggle('atlas-place-selected',selected);el.setAttribute('aria-pressed',String(selected));});
  const select=root().querySelector('#atlas-place-list');if(select)select.value=p.id;
  const coord=(v,pos,neg)=>`${Math.abs(v).toLocaleString('tr-TR',{maximumFractionDigits:2})}° ${v>=0?pos:neg}`;
  host.innerHTML=`<h3>${modes[p.kind][0]} ${esc(p.name)}</h3><dl class="atlas-fact-grid"><dt>Türü</dt><dd>${esc(placeStyles[p.kind][1])}</dd><dt>Kıta / bölge</dt><dd>${esc(p.continent)}</dd><dt>Haritadaki konumu</dt><dd>${coord(p.lat,'K','G')} · ${coord(p.lon,'D','B')}</dd></dl><div class="atlas-place-note"><strong>Biliyor muydun?</strong><p>${esc(p.fact||'Bu unsurun ayrıntılı açıklaması henüz eklenmedi.')}</p></div><p class="atlas-fact-source">Atlas yerel eğitim verisi · Konum işaretleri yaklaşık / temsili olabilir.</p>`;
  host.hidden=false;host.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 function clearPlaceCard(){++factRequest;state.selectedPlace=null;const h=root().querySelector('#atlas-fact-card');if(h){h.hidden=true;h.innerHTML='';}}
 function marker(q){const host=root().querySelector('#atlas-marker');if(!host)return;host.innerHTML='';if(state.learn){
  const places=learningPlaces(),tools=root().querySelector('#atlas-place-tools'),select=root().querySelector('#atlas-place-list');
  if(tools){tools.hidden=state.layer!=='physical'&&state.mode!=='cities';tools.querySelector('.atlas-place-filters').hidden=state.layer!=='physical';tools.querySelectorAll('[data-place-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.placeFilter===state.placeFilter)));root().querySelector('#atlas-place-count').textContent=places.length+' coğrafya noktası';}
  host.innerHTML=places.map(p=>{const [x,y]=proj([p.lon,p.lat]);return `<g class="atlas-place-marker ${p.id===state.selectedPlace?'atlas-place-selected':''}" data-learn-place="${p.id}" role="button" tabindex="0" aria-label="${esc(p.name)}" aria-pressed="${p.id===state.selectedPlace}" transform="translate(${x} ${y})"><title>${esc(p.name)}</title><g data-fixed-marker><circle r="11" fill="transparent" class="atlas-place-hit"/><circle r="6.5" fill="${placeStyles[p.kind][0]}" class="atlas-place-symbol"/><text class="atlas-place-label" x="0" y="-13">${esc(p.name)}</text></g></g>`}).join('');
  const choose=id=>{const p=places.find(x=>x.id===id);if(p)placeCard(p)};
  host.querySelectorAll('[data-learn-place]').forEach(el=>{el.addEventListener('click',e=>{e.stopPropagation();choose(el.dataset.learnPlace)});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(el.dataset.learnPlace)}})});
  if(select){select.innerHTML='<option value="">Nokta seçiniz…</option>'+[...places].sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(p=>`<option value="${p.id}">${esc(p.name)} — ${esc(placeStyles[p.kind][1])}</option>`).join('');select.value=state.selectedPlace||'';select.onchange=()=>choose(select.value);}
  resizeMarkers();return;}
  if(!['countries','flags','capitals','continents'].includes(state.mode)){
 const [x,y]=proj([q.lon,q.lat]);host.innerHTML=`<g transform="translate(${x} ${y})"><g data-fixed-marker><circle r="12" fill="#fff" stroke="#e11d48" stroke-width="3"/><circle r="5" fill="#e11d48"/></g></g>`;
 }else if(!isMapQuestion()){
 const f=geo.features.find(f=>f.properties.iso3===q.iso3);if(f){const shape=mapNode.querySelector(`[data-iso="${q.iso3}"]`);shape?.classList.add('atlas-highlight')}
 }resizeMarkers();}
 function renderQuestion(){const q=state.questions[state.at];if(!q)return finish();fitRegion();const map=mapSvg();const choices=state.learn||isMapQuestion()?'':`<div class="atlas-choices">${options(q).map((v,i)=>`<button type="button" data-atlas-choice="${i}">${esc(v)}</button>`).join('')}</div>`;
 root().innerHTML=`<div class="atlas-app"><div class="atlas-play-head"><div><strong>${esc(state.learn?'🌍 Dünya Haritasını Keşfet':modes[state.mode][0]+' '+modes[state.mode][1])}</strong><span>${state.learn?'Öğrenme modu':esc(regions[state.region])+' · '+esc(state.level==='easy'?'Kolay':state.level==='normal'?'Orta':'Zor')}</span></div><div class="atlas-score">${state.learn?'🔎 Serbest keşif':`✅ ${state.correct} / ${state.at} doğru · ${state.at+1}/${state.count} soru · ⏱️ <span id="atlas-time">${state.questionSeconds} sn</span>`}</div><button id="atlas-exit" class="atlas-secondary">✕ Çık</button></div><section class="atlas-game-panel"><h2>${esc(state.learn?'Haritada bir ülkeye veya işaretli coğrafya noktasına dokun':questionPrompt(q))}</h2>${state.mode==='flags'&&!state.learn?`<div class="atlas-flag" aria-label="Bayrak">${flagMarkup(q.iso2)}</div>`:''}${layerControls()}${state.learn?placeFilters():''}${map}${state.learn?'<p class="atlas-muted">Herhangi bir ülkeye dokunarak bilgilerini görüntüleyin. Renkli noktalara dokunun veya listeden seçin; bilgi kartı burada açılır.</p><section id="atlas-fact-card" class="atlas-fact-card" hidden aria-live="polite"></section>':choices}<p id="atlas-feedback" class="atlas-feedback" aria-live="polite"></p><div class="atlas-actions"><button type="button" id="atlas-next" class="atlas-primary" hidden>Sonraki Soru →</button></div></section></div>`;
 const flagImage=root().querySelector('.atlas-flag-image');
 if(flagImage){flagImage.addEventListener('error',()=>{if(flagImage.dataset.fallback!=='1'){
   flagImage.dataset.fallback='1';flagImage.src=`https://flagsapi.com/${flagImage.dataset.atlasFlagCode.toUpperCase()}/flat/64.png`;
  }else{flagImage.hidden=true;const label=flagImage.nextElementSibling;if(label)label.hidden=false;}
 });}
 mapSetup();applyLayer();root().querySelectorAll('[data-atlas-layer]').forEach(b=>b.onclick=()=>{if(state.layer===b.dataset.atlasLayer)return;state.layer=b.dataset.atlasLayer;clearPlaceCard();applyLayer();marker(q)});root().querySelectorAll('[data-place-filter]').forEach(b=>b.onclick=()=>{state.placeFilter=b.dataset.placeFilter;clearPlaceCard();marker(q)});marker(q);root().querySelector('#atlas-exit').onclick=()=>{if(confirm('Atlas oyunundan çıkılsın mı?')){stopClock();landing()}};
 const all=[...root().querySelectorAll('[data-atlas-choice]')];if(all.length){const values=optionsFromText(all);all.forEach((b,i)=>b.onclick=()=>respond(values[i]))}
 root().querySelector('#atlas-next').onclick=()=>{state.at++;renderQuestion()};if(!state.learn)startClock();else stopClock();}
 const optionsFromText=nodes=>nodes.map(x=>x.textContent);
 function feedbackText(msg,ok){const x=root().querySelector('#atlas-feedback');if(x){x.textContent=msg;x.style.color=ok?'#047857':'#b91c1c'}}
 function advanceQuestion(){
  clearAdvance();if(!state||state.done||state.learn)return;
  state.at++;if(state.at>=state.count)finish();else renderQuestion();
 }
 function respond(value,timedOut=false){
  if(!state||state.done||state.learn||state.answered)return;
  const q=state.questions[state.at],correct=correctValue(q),good=!timedOut&&value===correct;
  state.answered=true;stopClock();state.correct+=Number(good);
  const given=timedOut?'Süre doldu — boş':isMapQuestion()?(data.countries.find(c=>c.iso3===value)?.name||value):value;
  state.answers.push({question:questionPrompt(q),given,correct:isMapQuestion()?q.name:correct,good});
  feedbackText(timedOut?'⌛ Süre doldu. Doğru cevap: '+(isMapQuestion()?q.name:correct):good?'✅ Doğru!':'❌ Doğru cevap: '+(isMapQuestion()?q.name:correct),good);
  root().querySelectorAll('[data-atlas-choice]').forEach(b=>{b.disabled=true;if(b.textContent===correct)b.classList.add('atlas-correct');else if(b.textContent===value)b.classList.add('atlas-wrong')});
  if(isMapQuestion()){mapNode?.querySelector(`[data-iso="${q.iso3}"]`)?.classList.add('atlas-highlight');if(value!==q.iso3)mapNode?.querySelector(`[data-iso="${value}"]`)?.classList.add('atlas-miss')}
  const next=root().querySelector('#atlas-next');if(next)next.hidden=true;
  advanceTimer=setTimeout(advanceQuestion,850);
 }
 function startClock(){
  stopClock();state.answered=false;
  const current=state,at=state.at,deadline=performance.now()+state.questionSeconds*1000;
  const tick=()=>{if(state!==current||current.done||current.at!==at||current.answered)return;
    const remaining=Math.max(0,Math.ceil((deadline-performance.now())/1000)),el=root().querySelector('#atlas-time');if(el)el.textContent=remaining+' sn';
    if(performance.now()>=deadline){respond('',true);return}
    raf=requestAnimationFrame(tick);
  };raf=requestAnimationFrame(tick);
 }
 function stopClock(){if(raf!==null){cancelAnimationFrame(raf);raf=null}clearAdvance()}
 async function finish(){stopClock();state.done=true;state.seconds=Math.max(1,Math.floor((performance.now()-state.started)/1000));const pct=Math.round(state.correct/state.count*100),blank=state.answers.filter(a=>a.given==='Süre doldu — boş').length,wrong=state.count-state.correct-blank;const result={...state,blank,wrong};root().innerHTML=`<div class="atlas-app"><section class="atlas-hero"><div><h1>🏆 Atlas Yarışması Tamamlandı</h1><p>${esc(modes[state.mode][1])} · ${esc(regions[state.region])} · ${esc(state.level)}</p></div></section><section class="atlas-panel"><div class="atlas-summary"><div><b>${state.correct}/${state.count}</b><span>Doğru · ${wrong} yanlış · ${blank} boş</span></div><div><b>%${pct}</b><span>Başarı</span></div><div><b>${state.seconds} sn</b><span>Süre</span></div></div><p id="atlas-save">${state.learn?'Öğrenme modunda kayıt tutulmaz.':'Sonuç sunucuya kaydediliyor…'}</p><div id="atlas-board"></div><h3>Soru İncelemem</h3><div class="atlas-answers">${state.answers.map((a,i)=>`<article class="${a.good?'ok':'bad'}"><b>${i+1}. ${esc(a.question)}</b><p>${a.good?'✓ Doğru':'✕ Yanlış'} · Benim cevabım: ${esc(a.given)} · Doğru cevap: ${esc(a.correct)}</p></article>`).join('')}</div><div class="atlas-actions"><button id="atlas-again" class="atlas-primary">Tekrar Oyna</button><button id="atlas-menu" class="atlas-secondary">Kategori Seç</button></div></section></div>`;
 root().querySelector('#atlas-again').onclick=()=>{state.ticket=null;begin(false)};root().querySelector('#atlas-menu').onclick=landing;
 if(result.ticket){try{const r=await api('atlas-complete',{ticket:result.ticket,mode:result.mode,level:result.level,region:result.region,count:result.count,correct:result.correct,seconds:result.seconds,blank:result.blank});root().querySelector('#atlas-save').textContent=`✓ Sonuç kaydedildi · ${r.elapsedSeconds} sn`;const u='&mode='+encodeURIComponent(result.mode)+'&region='+encodeURIComponent(result.region)+'&level='+encodeURIComponent(result.level)+'&count='+result.count;try{const board=await api('atlas-board',undefined,u);const host=root().querySelector('#atlas-board');if(board.visible)host.innerHTML='<h3>🏅 En İyi '+board.rows.length+' Sonuç</h3>'+board.rows.map(x=>`<div class="atlas-board-row">${x.rank}. ${esc(x.name)} · ${x.correct}/${x.count} doğru · ${x.elapsedSeconds} sn</div>`).join('');else host.textContent='Öğrencilere açık sıralama yönetici tarafından kapalı.';}catch{const host=root().querySelector('#atlas-board');if(host)host.textContent='Sıralama şu anda yüklenemedi; sınav sonucunuz kaydedildi.';}}catch(e){const p=root().querySelector('#atlas-save');if(p)p.textContent='Sonuç kaydı yapılamadı: '+e.message}}
 }

 async function loadAdmin(){try{
 const session=await AIPMember.refresh();const host=root().querySelector('#atlas-admin');if(!host||!session.admin)return;
 host.hidden=false;host.innerHTML='<h2>🛡️ Atlas Performans Yönetimi</h2><p class="atlas-muted">Yalnızca yönetici görebilir. Kayıtları açmak için aşağıdaki düğmeyi kullanın.</p><button id="atlas-admin-refresh" class="atlas-secondary">Atlas Kayıtlarını Yükle</button><div id="atlas-admin-body"></div>';
 host.querySelector('#atlas-admin-refresh').onclick=refreshAdmin;
 }catch{/* Yönetici oturumu yoksa alan gizli kalır. */}}
 async function refreshAdmin(){const host=root().querySelector('#atlas-admin-body');if(!host)return;host.textContent='Kayıtlar yükleniyor…';try{
 const d=await api('admin-atlas');host.innerHTML=`<div class="atlas-config"><label><span>Sıralamayı öğrencilere göster</span><select id="atlas-admin-visible"><option value="false" ${!d.settings.visible?'selected':''}>Kapalı</option><option value="true" ${d.settings.visible?'selected':''}>Açık</option></select></label><label><span>Öğrenci sıralaması</span><select id="atlas-admin-limit"><option value="10" selected>En iyi 10</option></select></label><label><span>Her soru için süre (5–15 saniye)</span><select id="atlas-admin-seconds">${Array.from({length:11},(_,i)=>i+5).map(v=>`<option value="${v}" ${d.settings.questionSeconds===v?'selected':''}>${v} saniye</option>`).join('')}</select></label></div><button class="atlas-primary" id="atlas-admin-save">Sıralama ayarını kaydet</button><p class="atlas-muted">Son 200 Atlas sonucu gösterilir. Her oyun ayrı kaydedilir; silinen derece tekrar sıralanmaz.</p><div class="atlas-admin-table"><table><thead><tr><th>Tarih</th><th>Öğrenci</th><th>Kategori</th><th>Sonuç</th><th>İşlem</th></tr></thead><tbody>${d.results.map(r=>`<tr><td>${esc(new Date(r.created).toLocaleString('tr-TR'))}</td><td>${esc(d.studentLabels[r.studentId]?.name||'Eşleştirilmemiş öğrenci')}</td><td>${esc(AIPAtlasCompetition.names[r.mode]?AIPAtlasCompetition.label(r):modes[r.mode]?.[1]||r.mode)} · ${esc(r.level)}</td><td>${r.correct}/${r.count} · ${r.elapsedSeconds} sn</td><td><button type="button" class="atlas-secondary atlas-delete" data-id="${r.id}">Sil</button></td></tr>`).join('')||'<tr><td colspan="5">Henüz Atlas sonucu yok.</td></tr>'}</tbody></table></div>`;
 host.querySelector('#atlas-admin-save').onclick=async()=>{try{await api('admin-atlas-settings',{visible:host.querySelector('#atlas-admin-visible').value==='true',limit:Number(host.querySelector('#atlas-admin-limit').value),questionSeconds:Number(host.querySelector('#atlas-admin-seconds').value)});alert('Atlas sıralama ayarı kaydedildi.');}catch(e){alert(e.message)}};
 host.querySelectorAll('.atlas-delete').forEach(b=>b.onclick=async()=>{if(!confirm('Seçili Atlas sonucu silinsin mi? İşlem geri alınamaz.'))return;try{await api('admin-atlas-delete',{id:b.dataset.id,reason:'Yönetici tarafından hatalı kayıt temizleme'});await refreshAdmin()}catch(e){alert(e.message)}});
 }catch(e){host.textContent='Kayıtlar alınamadı: '+e.message}}

 async function open(){startPage();try{await load();availability()}catch(e){const p=root().querySelector('#atlas-availability');if(p)p.textContent=e.message;root().querySelector('#atlas-play').disabled=true;root().querySelector('#atlas-learn').disabled=true}}
 function leave(){AIPTurkeyQuiz.leave();stopMarkerResize();stopClock();if(state)state.done=true;}
 return {open,leave,modes};
})();
