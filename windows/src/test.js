setTimeout(async()=>{
 const mark=async x=>IOUtils.writeUTF8(PathUtils.join(PathUtils.profileDir,"bench.txt"),JSON.stringify(x));
 const delay=n=>new Promise(r=>setTimeout(r,n));
 try{
 if(!Services.prefs.getBoolPref("test.second",false)){Services.prefs.setBoolPref("test.second",true);window.OpenBrowserWindow();return}
 button.dispatchEvent(new Event("command"));show(2);
 const status=items.map(([,key],i)=>[key,!switches[i].disabled]);
 for(const b of switches){b.click();b.click()}
 show(1); times.children[1].click();panel.hidePopup();
 const list=[];
 for(let i=0;i<6;i++)list.push(gBrowser.addTab("http://127.0.0.1:18761/"+i,{inBackground:true,triggeringPrincipal:Services.scriptSecurityManager.getSystemPrincipal()}));
 gBrowser.pinTab(list[0]);
 for(let n=0;n<25 && !list.every(t=>t.label.startsWith("Luna test")&&!t.hasAttribute("busy"));n++)await delay(1000);
 await delay(3500);
 const titles=list.map(t=>t.label);
 const recent=await sweep();
 await mark({stage:"before",status,titles,recent,period:minutes(),ok:list.map(t=>!!eligible(t,true))});
 await delay(4000);
 for(const t of list)t._lastAccessed=Date.now()-400000;
 const count=await sweep();
 await delay(5500);
 await mark({stage:"after",count,pending:list.map(t=>t.hasAttribute("pending"))});
 await delay(4000);
 gBrowser.selectedTab=list[1];
 for(let n=0;n<18 && (list[1].hasAttribute("pending")||list[1].hasAttribute("busy"));n++)await delay(1000);
 await delay(2000);
 await mark({stage:"returned",selected:list[1].selected,uri:list[1].linkedBrowser.currentURI.spec,title:list[1].label,pending:list[1].hasAttribute("pending")});
 }catch(e){await mark({error:String(e),trace:e.stack})}
},4500);
