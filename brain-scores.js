/* V14.4 pilot: student sessions and unverified Akıl-Zekâ game performance. */
'use strict';
const AIPBrainScores=(()=>{
const runs=new Map();
const api=async(action,payload,query='')=>{let url='/api/books?action='+encodeURIComponent(action)+query;const res=await fetch(url,{method:payload===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:payload===undefined?{}:{'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});let d=await res.json();if(!res.ok)throw Error(d.error||'İşlem yapılamadı');return d};
async function login(){if(typeof AIPMember!=='undefined')return AIPMember.requireStudent();let s=await api('session');if(s.student)return true;const code=window.prompt('Sonucun kaydedilmesi için Kitap Arkadaşım 8 karakterli giriş kodunuzu girin (iptal: kayıt olmadan oyna).');if(code===null)return false;if(!/^[A-Za-z0-9]{8}$/.test(code.trim())){alert('8 karakterli giriş kodu gerekli.');return false}try{await api('login',{code:code.trim()});return true}catch(e){alert(e.message);return false}}
async function begin(gameId,level,shape=0){const key=gameId;const run={gameId,level,shape,ticket:null,started:Date.now(),promise:null};runs.set(key,run);run.promise=(async()=>{if(!await login())return;const d=await api('brain-begin',{gameId,level,shape});run.ticket=d.ticket})();try{await run.promise;return !!run.ticket}catch(e){run.error=e.message;console.warn('Oyun performansı kaydı başlatılamadı:',e.message);return false}}
async function finish(gameId,level,outcome){const run=runs.get(gameId);if(!run||run.level!==level)return;try{await run.promise;if(!run.ticket)return;await api('brain-complete',{ticket:run.ticket,gameId,level,outcome});runs.delete(gameId);await showPodium(gameId,level,0);}catch(e){console.warn(e.message)}}
async function finishSudoku(shape,level,elapsed,assisted=false){const gameId='sudoku',run=runs.get(gameId);if(!run||run.level!==level||run.shape!==shape)return;try{await run.promise;if(!run.ticket||assisted){if(assisted)alert('İpucu kullanılan Sudoku, en hızlı süre listesine eklenmez.');return}await api('brain-complete',{ticket:run.ticket,gameId,level,shape,elapsed:Math.max(1,Math.floor(elapsed))});runs.delete(gameId);showSudokuBoard(shape,level);await showPodium(gameId,level,shape);}catch(e){console.warn('Sudoku sonucu kaydedilemedi:',e.message)}}
// V14.5.3: Game-end podium. Uses existing admin-controlled, anonymous public board.
async function showPodium(gameId,level,shape=0){
  let d;
  try{d=await api('brain-board',undefined,`&gameId=${encodeURIComponent(gameId)}&level=${encodeURIComponent(level)}&shape=${Number(shape)||0}`)}
  catch(e){console.warn('İlk 5 sıralaması alınamadı:',e.message);return}
  // The manager's public-board visibility switch always takes priority.
  if(!d.visible)return;
  const old=document.getElementById('aip-game-podium-overlay');if(old)old.remove();
  const overlay=document.createElement('div');overlay.id='aip-game-podium-overlay';
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Oyun sonu en iyi beş sonuç');
  overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.70);display:flex;justify-content:center;align-items:center;padding:16px;';
  const panel=document.createElement('section');panel.style.cssText='background:#fff;color:#172033;border-radius:18px;max-width:480px;width:100%;padding:24px;box-shadow:0 16px 50px #0005;max-height:85vh;overflow:auto;text-align:center;';
  const title=document.createElement('h2');title.textContent='🏆 Bu seviyenin en iyi 5 sonucu';panel.appendChild(title);
  const subtitle=document.createElement('p');subtitle.textContent=(gameId==='sudoku'?`${shape}×${shape} Sudoku`:`${({oxo:'OXO',reversi:'Reversi',checkers:'Dama',morris:'Dokuz Taş',quoridor:'Koridor',chess:'Satranç',mangala:'Mangala',pentago:'Pentago',hedef5:'Hedef 5'})[gameId]||gameId}`)+' · '+({easy:'Kolay',normal:'Orta',hard:'Zor',kolay:'Kolay',zor:'Zor'}[level]||level);panel.appendChild(subtitle);
  const rows=(d.rows||[]).slice(0,5);
  if(!rows.length){const empty=document.createElement('p');empty.textContent='Bu seviyede henüz sonuç yok.';panel.appendChild(empty)}
  for(const r of rows){const item=document.createElement('div');item.style.cssText='border:1px solid #dbe3ec;border-radius:12px;margin:9px 0;padding:11px;text-align:left;';item.textContent=`${r.rank}. ${r.name} — `+(gameId==='sudoku'?`${r.seconds} saniye`:`${r.wins} galibiyet · ${r.losses} mağlubiyet · ${r.draws} beraberlik`);panel.appendChild(item)}
  const note=document.createElement('p');note.style.cssText='font-size:12px;color:#64748b;';note.textContent='İsimler kısaltılarak yıldızlarla gizlenir. Sonuçlar bağımsız doğrulanmış yarışma verisi değildir.';panel.appendChild(note);
  const close=document.createElement('button');close.type='button';close.textContent='Oyuna dön';close.style.cssText='background:#2563eb;color:white;border:0;border-radius:9px;padding:11px 22px;cursor:pointer;';close.onclick=()=>overlay.remove();panel.appendChild(close);
  overlay.appendChild(panel);overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.remove()});document.body.appendChild(overlay);close.focus();
}
function beginSudoku(shape,level){return begin('sudoku',level,shape)}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function board(gameId,level,hostId,shape=0){const host=document.getElementById(hostId);if(!host)return;try{const d=await api('brain-board',undefined,`&gameId=${encodeURIComponent(gameId)}&level=${encodeURIComponent(level)}&shape=${shape}`);if(!d.visible){host.textContent='';return}host.innerHTML=`<h3>🏆 İlk ${d.limit} (kısaltılmış isimler)</h3>`+(d.rows.length?d.rows.map(r=>`<p>${r.rank}. ${esc(r.name)} — ${gameId==='sudoku'?r.seconds+' saniye':r.wins+' galibiyet · '+r.losses+' mağlubiyet · '+r.draws+' beraberlik'}</p>`).join(''):'<p>Bu seviyede henüz kayıt yok.</p>')+'<small>Sonuçlar oyun tarayıcısından gelir; bağımsız olarak doğrulanmış yarışma sonucu değildir.</small>'}catch{host.textContent='Sıralamaya ulaşılamadı.'}}
function showSudokuBoard(shape,level){board('sudoku',level,'aip-sudoku-board',shape)}
return {begin,finish,beginSudoku,finishSudoku,board,showSudokuBoard};
})();
