const vm=require('vm'),fs=require('fs'),assert=require('assert')
class Element{
 constructor(){this.children=[];this.handlers={};this.style={setProperty(){}}}
 appendChild(el){this.children.push(el)}
 addEventListener(type,fn){this.handlers[type]=fn}
 setAttribute(k,v){this[k]=v}
 toggleAttribute(){}
 openPopup(){this.state="open"}
 hidePopup(){this.state="closed"}
}
const values={},prefs={getIntPref:(k,d)=>values[k]??d,getBoolPref:k=>!!values[k],prefIsLocked:()=>false,getPrefType:()=>128,PREF_BOOL:128,addObserver(){},setStringPref:(k,v)=>values[k]=v,setIntPref:(k,v)=>values[k]=v,setBoolPref:(k,v)=>values[k]=v}
const window=new Element(),box=new Element(),panel=new Element(),button=new Element()
const document={createElementNS:()=>new Element(),documentElement:new Element(),getElementById:id=>({'luna-box':box,'luna-panel':panel,'luna-button':button}[id])}
vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),{window,document,Services:{prefs},setInterval(){},gBrowser:{tabs:[],tabContainer:new Element()}})
window.handlers.load()
assert.equal(values['luna.loadedUI'],'3.1.1')
button.handlers.command()
assert.equal(panel.state,'open')
const [heading,nav,looks,ram,privacy]=box.children
assert.equal(heading.textContent,'Luna 3.1.1')
assert.equal(ram.hidden,false)
ram.children[1].children[1].onclick()
assert.equal(values['luna.sleepMinutes'],5)
nav.children[2].onclick()
assert.equal(privacy.hidden,false)
for(const b of privacy.children.slice(0,9)){b.onclick();b.onclick()}
assert.equal(Object.keys(values).length,11)
console.log(nav.children.map(x=>x.textContent),values)
