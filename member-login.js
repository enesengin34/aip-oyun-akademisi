/* V14.8 — same-origin student/admin entry; authorization remains server-side. */
'use strict';
const AIPMember=(()=>{
 let session={student:false,admin:false};
 const $=id=>document.getElementById(id);
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 async function api(action,body){const r=await fetch('/api/books?action='+encodeURIComponent(action),{method:body===undefined?'GET':'POST',credentials:'same-origin',headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.error||'Giriş işlemi başarısız.');return d}
 function paint(){const b=$('aip-member-button'),a=$('aip-admin-link');if(b)b.textContent=session.admin?'👤 Yönetici · Çıkış':session.student?'👤 Üye · Çıkış':'👤 Üye Girişi';if(a)a.hidden=!session.admin;const d=$('aip-development-link');if(d){d.hidden=!(session.admin||session.student);d.textContent=session.admin?'📈 Öğrenci Gelişim Dosyaları':'📈 Gelişim Dosyam'}}
 async function refresh(){try{const s=await api('session');session={student:!!s.student,admin:!!s.admin};}catch{session={student:false,admin:false}}paint();return session}
 // V14.9.1: Preserve the protected admin hash when navigating.
 function goToAdminPanel(){
  const target='#kitap-sinavlari-yonetim';
  if(location.hash!==target){location.hash=target;}
  else {window.dispatchEvent(new Event('hashchange'));}
 }
 let pending=null;
 async function open(target='student'){
  if(pending)return pending;
  pending=new Promise(resolve=>{
   const overlay=document.createElement('div');overlay.className='aip-member-overlay';overlay.setAttribute('role','presentation');
   overlay.innerHTML=`<section class="aip-member-dialog" role="dialog" aria-modal="true" aria-label="Üye Girişi"><button type="button" class="aip-member-close" aria-label="Kapat">✕</button><h2>👤 Üye Girişi</h2><p>Kitap Arkadaşım kodunuzla oyunlara ve kitap sınavlarına giriş yapın.</p><div class="aip-member-switch"><button type="button" data-role="student">Öğrenci</button><button type="button" data-role="admin">Yönetici</button></div><form id="aip-member-form"><label id="aip-member-label" for="aip-member-input">Öğrenci kodu</label><input id="aip-member-input" type="password" autocomplete="off" maxlength="8" required><button class="v12-btn v12-btn-accent" type="submit">Giriş Yap</button></form><p id="aip-member-notice" role="status"></p></section>`;
   document.body.append(overlay);
   let role=target==='admin'?'admin':'student';
   const done=ok=>{overlay.remove();pending=null;resolve(ok)};
   const sync=()=>{overlay.querySelectorAll('[data-role]').forEach(b=>b.classList.toggle('active',b.dataset.role===role));const inp=$('aip-member-input');$('aip-member-label').textContent=role==='admin'?'Yönetici şifresi':'8 karakterli öğrenci kodu';inp.maxLength=role==='admin'?256:8;inp.value='';inp.placeholder=role==='admin'?'Yönetici şifresi':'8 karakterli kod';$('aip-member-notice').textContent='';inp.focus()};
   overlay.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;sync()});
   overlay.querySelector('.aip-member-close').onclick=()=>done(false);
   overlay.onclick=e=>{if(e.target===overlay)done(false)};
   $('aip-member-form').onsubmit=async e=>{e.preventDefault();const field=$('aip-member-input'),val=field.value.trim(),notice=$('aip-member-notice'),btn=e.target.querySelector('[type=submit]');if(role==='student'&&!/^[a-zA-Z0-9]{8}$/.test(val)){notice.textContent='8 karakterli geçerli öğrenci kodu girin.';return}btn.disabled=true;notice.textContent='Giriş kontrol ediliyor…';try{await api(role==='admin'?'admin-login':'login',role==='admin'?{password:val}:{code:val});await refresh();done(true);if(role==='admin'){goToAdminPanel();}}catch(err){notice.textContent=err.message;btn.disabled=false}};
   sync();
  });return pending;
 }
 async function requireStudent(){await refresh();if(session.student)return true;const ok=await open('student');return ok&&session.student}
 async function topButton(){await refresh();if(session.student||session.admin){const kind=session.admin?'admin':'student';if(!confirm('Oturum kapatılsın mı?'))return;await api('logout',{type:kind});await refresh();if(typeof route==='function')route('home');}else await open('student')}
 async function adminPage(){await refresh();if(!session.admin)return;goToAdminPanel()}
 document.addEventListener('DOMContentLoaded',()=>{refresh();$('aip-member-button')?.addEventListener('click',topButton);$('aip-admin-link')?.addEventListener('click',adminPage);$('aip-development-link')?.addEventListener('click',()=>window.AIPDevelopment?.open())});
 return {refresh,requireStudent,open,adminPage};
})();
