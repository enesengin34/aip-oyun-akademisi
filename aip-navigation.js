/* V14.9.3 — navigation UI only. Existing session and server authorization remain unchanged. */
'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const onReady=()=>{
  const menu=$('aip-primary-navigation'),toggle=$('aip-mobile-menu-toggle');
  const account=$('aip-account-toggle'),accountMenu=$('aip-account-menu');
  const member=$('aip-member-button'),admin=$('aip-admin-link'),development=$('aip-development-link');
  const mobileMember=$('aip-mobile-account-action'),mobileAdmin=$('aip-mobile-admin'),mobileDev=$('aip-mobile-development');
  if(!menu||!toggle||!member)return;
  const closeDropdowns=()=>menu.querySelectorAll('details[open]').forEach(d=>d.open=false);
  const closeMobile=()=>{menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Menüyü aç');closeDropdowns()};
  const closeAccount=()=>{accountMenu.hidden=true;account.setAttribute('aria-expanded','false')};
  function sync(){
   const loggedIn=member.textContent.includes('Çıkış');
   account.textContent=loggedIn?'👤 Panelim':'👤 Üye Girişi';
   mobileMember.textContent=member.textContent;
   mobileAdmin.hidden=admin.hidden;
   mobileDev.hidden=development.hidden;
  }
  toggle.addEventListener('click',()=>{
   const opening=!menu.classList.contains('is-open');
   menu.classList.toggle('is-open',opening);toggle.setAttribute('aria-expanded',String(opening));toggle.setAttribute('aria-label',opening?'Menüyü kapat':'Menüyü aç');closeAccount();
  });
  account.addEventListener('click',()=>{
   if(!member.textContent.includes('Çıkış')){member.click();return}
   const opening=accountMenu.hidden;closeDropdowns();accountMenu.hidden=!opening;account.setAttribute('aria-expanded',String(opening));
  });
  mobileMember.addEventListener('click',()=>{closeMobile();member.click()});
  mobileAdmin.addEventListener('click',()=>{closeMobile();admin.click()});
  mobileDev.addEventListener('click',()=>{closeMobile();development.click()});
  for(const b of [admin,development,member])b.addEventListener('click',()=>{closeAccount();setTimeout(sync,0)});
  new MutationObserver(sync).observe(member,{childList:true,subtree:true,characterData:true});
  new MutationObserver(sync).observe(admin,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(sync).observe(development,{attributes:true,attributeFilter:['hidden']});
  menu.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)menu.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false})}));
  menu.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>{closeMobile();closeAccount()}));
  document.addEventListener('click',e=>{
   if(!menu.contains(e.target)&&!toggle.contains(e.target))closeMobile();
   if(!account.contains(e.target)&&!accountMenu.contains(e.target))closeAccount();
   if(!menu.contains(e.target))closeDropdowns();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMobile();closeAccount();closeDropdowns();toggle.blur()}});
  window.addEventListener('resize',()=>{if(innerWidth>1120)closeMobile()});
  sync();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady);else onReady();
})();
