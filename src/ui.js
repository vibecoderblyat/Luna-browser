window.addEventListener("load",()=>{
 const by=id=>document.getElementById(id);
 const root=document.documentElement;
 const panel=by("luna-panel"), box=by("luna-box"), button=by("luna-button");
 const pref="luna.layout", muted=new WeakSet(), controls=[];
 const colors=["#bca7ff","#72e4ce","#ffab83","#86c1ff"];
 const html=(name,parent,text="",cls="")=>{
   const el=document.createElementNS("http://www.w3.org/1999/xhtml",name);
   el.className=cls;el.textContent=text;parent.appendChild(el);return el;
 };
 const state=()=>Services.prefs.getIntPref(pref,0);
 const choose=n=>Services.prefs.setIntPref(pref,change(state(),n));
 function row(parent,text,n,cls){
   const b=html("button",parent,text,cls);b.type="button";b.onclick=()=>choose(n);controls[n]=b;return b;
 }
 html("div",box,"Luna 3.1.1","luna-heading");
 /*OPTIONS*/
 html("div",looks,"Стиль окна","luna-label");
 const styles=html("div",looks,"","luna-line");
 ["Орбита","Поток","Фокус"].forEach((label,i)=>row(styles,label,11+i,"luna-style"));
 html("div",looks,"Цвет акцента","luna-label");
 const line=html("div",looks,"","luna-line");
 colors.forEach((v,i)=>{
   const b=row(line,"",i,"luna-color");b.style.backgroundColor=v;
   b.title=["Сирень","Мята","Персик","Небо"][i];b.setAttribute("aria-label",b.title);
 });
 ["Компактная панель","Прямые углы","Скрывать крестики фоновых вкладок","Звук только активной вкладки","Закрывать двойным щелчком","Новая вкладка рядом","Узкие вкладки"].forEach((label,i)=>row(looks,label,4+i,"luna-toggle"));
 const more=html("button",box,"Все настройки  ↗","luna-more");
 more.onclick=()=>{panel.hidePopup();window.openPreferences()};
 function audio(){
   for(const t of gBrowser.tabs){
    const flags=Number(t.selected)|Number(t.pinned)<<1|Number(t.hasAttribute("soundplaying"))<<2|Number(t.muted)<<3|Number(muted.has(t))<<4;
    const action=tab_action(state(),flags);
    if(action===1){muted.add(t);t.toggleMuteAudio()}
    if(action===2){muted.delete(t);if(t.muted)t.toggleMuteAudio()}
   }
 }
 function render(){
  const s=state();
  root.style.setProperty("--luna-accent",colors[s&3]);
  root.style.setProperty("--luna-radius",radius(s)+"px");
  root.style.setProperty("--luna-height",height(s)+"px");
  root.toggleAttribute("luna-focus",!!enabled(s,6));
  root.toggleAttribute("luna-narrow",!!enabled(s,10));
  controls.forEach((b,n)=>b.setAttribute("aria-pressed",String(n>10?s===change(s,n):!!enabled(s,n))));
  audio();
 }
 function openLuna(){
   if(panel.state==="open"){panel.hidePopup();return}
   panel.openPopup(button,"bottomright topright");
 }
 button.addEventListener("command",openLuna);
 window.addEventListener("keydown",event=>{
  if(event.ctrlKey && event.shiftKey && !event.altKey && !event.metaKey && event.code==="KeyY"){
    event.preventDefault();event.stopPropagation();if(!event.repeat)openLuna();
  }
 },true);
 const tabs=gBrowser.tabContainer;
 tabs.addEventListener("TabSelect",audio);
 tabs.addEventListener("TabAttrModified",e=>{if(e.detail.changed.includes("soundplaying"))audio()});
 tabs.addEventListener("dblclick",e=>{
  const t=e.target.closest(".tabbrowser-tab");
  if(t && e.button===0 && enabled(state(),8) && !t.pinned && !e.target.closest(".tab-close-button")){
   e.preventDefault();e.stopPropagation();gBrowser.removeTab(t);
  }
 },true);
 const observe=()=>render();
 Services.prefs.addObserver(pref,observe);
 window.addEventListener("unload",()=>Services.prefs.removeObserver(pref,observe),{once:true});
 controls[9].onclick=()=>{choose(9);Services.prefs.setBoolPref("browser.tabs.insertAfterCurrent",!!enabled(state(),9))};
 [11,12,13].forEach(n=>controls[n].onclick=()=>{choose(n);Services.prefs.setBoolPref("browser.tabs.insertAfterCurrent",!!enabled(state(),9))});
 render();
 prefs.setStringPref("luna.loadedUI","3.1.1");
 /*TEST*/
},{once:true});
