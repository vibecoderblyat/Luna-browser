 const prefs=Services.prefs;
 const nav=html("div",box,"","luna-line luna-nav");
 const pages=["Вид","Память","Приватность"].map((label,i)=>{
   const page=html("div",box,"","luna-page");
   const b=html("button",nav,label,"luna-style");
   b.onclick=()=>show(i);
   return page;
 });
 const [looks,ram,privacy]=pages;
 function show(n){
   pages.forEach((p,i)=>{p.hidden=i!==n;nav.children[i].setAttribute("aria-pressed",String(n===i))});
   box.scrollTop=0;
   refresh();
 }
 const period="luna.sleepMinutes";
 const minutes=()=>prefs.getIntPref(period,30);
 html("div",ram,"Усыплять фоновые вкладки через","luna-label");
 const times=html("div",ram,"","luna-line");
 const values=[0,5,15,30,60];
 values.forEach(n=>{
   const b=html("button",times,n?n+" м":"Выкл","luna-style");
   b.onclick=()=>{prefs.setIntPref(period,n);refresh()};
 });
 html("p",ram,"При возврате страница загрузится заново. Несохранённые данные могут пропасть. Закрепи важные вкладки, чтобы они оставались в памяти.","luna-note");
 const unload=html("button",ram,"Усыпить сейчас без ожидания","luna-more");
 const report=html("p",ram,"","luna-note");
 const skipped=["pending","busy","soundplaying","sharing","pictureinpicture","activemedia-blocked","attention","multiselected"];
 function eligible(t,manual){
   if(!t.isConnected || t.selected || t.pinned || t.closing || skipped.some(a=>t.hasAttribute(a)))return false;
   const b=t.linkedBrowser;
   if(!b?.isConnected || !b.isRemoteBrowser || !/^https?$/.test(b.currentURI.scheme) || b.browsingContext?.isActive || b.browsingContext?.hasActivePeerConnections)return false;
   const age=Math.floor((Date.now()-t.lastAccessed)/1000);
   return Number.isFinite(age) && sleep_ready(age,minutes(),0,+manual);
 }
 let running=false;
 async function sweep(manual=false){
   if(running)return;
   running=true;unload.disabled=true;
   let count=0;
   try{
    for(const t of Array.from(gBrowser.tabs)){
     if(window.closed || (!manual&&!minutes()))break;
     try{
       if(!eligible(t,manual))continue;
       await gBrowser.prepareDiscardBrowser(t);
       const saved=JSON.parse(SessionStore.getTabState(t));
       if(saved.formdata || saved.entries?.[saved.index-1]?.postdata_b64)continue;
       if(eligible(t,manual) && gBrowser.discardBrowser(t,false))count++;
     }catch(e){console.warn("Luna: вкладка пропущена",e)}
    }
   }finally{
    running=false;unload.disabled=false;
    report.textContent="Усыплено за последнюю проверку: "+count;
   }
   return count;
 }
 unload.onclick=()=>sweep(true);
 const timer=setInterval(()=>{if(minutes())sweep()},60000);
 window.addEventListener("unload",()=>clearInterval(timer),{once:true});
 html("p",ram,"Активные и закреплённые вкладки, вкладки со звуком или с индикатором трансляции пропускаются. Кнопка действует в текущем окне.","luna-note");
 const items=[
  ["Блокировать трекеры","privacy.trackingprotection.enabled"],
  ["Защита от цифрового отпечатка","privacy.fingerprintingProtection"],
  ["Только HTTPS","dom.security.https_only_mode"],
  ["Сигнал Global Privacy Control","privacy.globalprivacycontrol.enabled"],
  ["Очищать ссылки от меток слежения","privacy.query_stripping.enabled"],
  ["Отключить подсказки поисковика","browser.search.suggest.enabled",true],
  ["Запретить геолокацию","geo.enabled",true],
  ["Отключить WebRTC","media.peerconnection.enabled",true],
  ["Без предзагрузки ссылок","network.prefetch-next",true]
 ];
 const switches=items.map(([label,key,invert])=>{
   const b=html("button",privacy,label,"luna-toggle");
   b.onclick=()=>{prefs.setBoolPref(key,!prefs.getBoolPref(key));refresh()};
   return b;
 });
 html("p",privacy,"Изменения действуют на весь профиль. Перезагрузи открытые страницы. Отключение WebRTC может нарушить звонки. IP-адрес остаётся виден сайтам.","luna-note");
 const privateWindow=html("button",privacy,"Приватное окно","luna-more");
 privateWindow.onclick=()=>{panel.hidePopup();window.OpenBrowserWindow({private:true})};
 function refresh(){
   values.forEach((n,i)=>times.children[i].setAttribute("aria-pressed",String(n===minutes())));
   items.forEach(([,key,invert],i)=>{
     const b=switches[i];
     b.disabled=prefs.prefIsLocked(key)||prefs.getPrefType(key)!==prefs.PREF_BOOL;
     b.setAttribute("aria-pressed",String(prefs.getBoolPref(key,false)!==!!invert));
   });
 }
 panel.addEventListener("popupshowing",refresh);
 show(1);
