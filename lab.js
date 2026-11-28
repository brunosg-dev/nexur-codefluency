'use strict';
// Local presentation tools. Imported JavaScript is never evaluated.
const Lab = (() => {
 const el=id=>document.getElementById(id), prefKey='nexur-lab-preferences-v2';
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefKey)||'{}')||{};}catch{}
 el('theme').value=['dark','dracula','nord'].includes(prefs.theme)?prefs.theme:'dark';
 const supported=['auto','uk-asus','uk-dell','br','pt','it','de','es','dvorak','qwerty','off'];
 function suggestLayout(languages){
  const primary=String(languages?.[0]||'').toLowerCase();
  const parts=primary.split(/[-_]/),language=parts[0],region=parts.find((p,i)=>i>0&&p.length===2);
  const byRegion={gb:'uk-dell',br:'br',pt:'pt',it:'it',de:'de',es:'es',us:'qwerty'};
  return byRegion[region]||({pt:'br',it:'it',de:'de',es:'es',en:'qwerty'}[language])||'qwerty';
 }
 const browserLanguages=typeof navigator!=='undefined'?(navigator.languages?.length?navigator.languages:[navigator.language]):[];
 el('keyboardLayout').value=supported.includes(prefs.layout)?prefs.layout:'auto';
 const currentLayout=()=>el('keyboardLayout').value==='auto'?suggestLayout(browserLanguages):el('keyboardLayout').value;
 el('autoPreview').checked=prefs.preview!==false;
 let state=null, timer=null, lastPreview='', keyNodes=[], fingers={}, held=new Set();
 const rows={
  dvorak:[['`1234567890[]','~!@#$%^&*(){}'],["',.pyfgcrl/=",'"<>PYFGCRL?+'],['aoeuidhtns-','AOEUIDHTNS_'],[';qjkxbmwvz',' :QJKXBMWVZ'.trim()]],
  qwerty:[['`1234567890-=','~!@#$%^&*()_+'],['qwertyuiop[]','QWERTYUIOP{}'],["asdfghjkl;'",'ASDFGHJKL:"'],['zxcvbnm,./','ZXCVBNM<>?']],
  'uk-asus':[['`1234567890-=','¬!"£$%^&*()_+'],['qwertyuiop[]#','QWERTYUIOP{}~'],["asdfghjkl;'",'ASDFGHJKL:@'],['\\zxcvbnm,./','|ZXCVBNM<>?']],
  'uk-dell':[['`1234567890-=','¬!"£$%^&*()_+'],['qwertyuiop[]','QWERTYUIOP{}'],["asdfghjkl;'#",'ASDFGHJKL:@~'],['\\zxcvbnm,./','|ZXCVBNM<>?']],
  br:[["'1234567890-=",'"!@#$%¨&*()_+'],['qwertyuiop´[','QWERTYUIOP`{'],['asdfghjklç~]','ASDFGHJKLÇ^}'],['\\zxcvbnm,.;/','|ZXCVBNM<>:?']],
  pt:[["\\1234567890'«",'|!"#$%&/()=?»'],['qwertyuiop+´','QWERTYUIOP*`'],['asdfghjklçº~','ASDFGHJKLÇª^'],['<zxcvbnm,.-','>ZXCVBNM;:_']],
  it:[["\\1234567890'ì",'|!"£$%&/()=?^'],['qwertyuiopè+','QWERTYUIOPé*'],['asdfghjklòàù','ASDFGHJKLç°§'],['<zxcvbnm,.-','>ZXCVBNM;:_']],
  de:[['^1234567890ß´','°!"§$%&/()=?`'],['qwertzuiopü+','QWERTZUIOPÜ*'],["asdfghjklöä#","ASDFGHJKLÖÄ'"],['<yxcvbnm,.-','>YXCVBNM;:_']],
  es:[["º1234567890'¡",'ª!"·$%&/()=?¿'],['qwertyuiop`+','QWERTYUIOP^*'],['asdfghjklñ´ç','ASDFGHJKLÑ¨Ç'],['<zxcvbnm,.-','>ZXCVBNM;:_']]
 };
 const altMaps={br:{'1':'¹','2':'²','3':'³','4':'£','5':'¢','6':'¬','=':'§',q:'/',w:'?',e:'°','[':'ª',']':'º'},pt:{'2':'@','3':'£','7':'{','8':'[','9':']','0':'}',e:'€'},it:{e:'€','è':'[','+':']','ò':'@','à':'#'},de:{'2':'²','3':'³','7':'{','8':'[','9':']','0':'}','ß':'\\',q:'@',e:'€','+':'~','<':'|'},es:{'º':'\\','1':'|','2':'@','3':'#','4':'~','5':'€',e:'€','`':'[','+':']','´':'{','ç':'}'}};
 const names={'uk-asus':'UK · ASUS','uk-dell':'UK · ISO / Dell',br:'Brasil · ABNT2',pt:'Portugal',it:'Italia',de:'Deutschland · QWERTZ',es:'España',qwerty:'US · QWERTY',dvorak:'US · Dvorak',off:'Hidden'};
 const fingerNames=['left little','left ring','left middle','left index','left thumb','right thumb','right index','right middle','right ring','right little'];
 function fingerFor(row,col){
  const maps=[[0,0,1,2,3,3,6,6,7,8,9,9,9],[0,1,2,3,3,6,6,7,8,9,9,9],[0,1,2,3,3,6,6,7,8,9,9],[0,1,2,3,3,6,6,7,8,9]];
  return maps[row][col]??9;
 }
 function save(){try{localStorage.setItem(prefKey,JSON.stringify({theme:el('theme').value,layout:el('keyboardLayout').value,layoutVersion:4,preview:el('autoPreview').checked}));}catch{el('status').textContent='Preferences could not be saved in this browser.';}}
 function buildHands(){
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 340 180');svg.setAttribute('role','img');svg.setAttribute('aria-label','Two digital hands with highlighted typing fingers');
  function shape(tag,attrs,parent=svg){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.append(n);return n;}
  for(let hand=0;hand<2;hand++){
   const group=shape('g',{transform:hand?'translate(340 0) scale(-1 1)':'translate(0 0)'});
   shape('path',{d:'M35 101 Q30 96 31 120 L44 155 Q78 170 111 151 L128 122 L116 97 Z',class:'palm'},group);
   const coords=[[27,58,15,52],[49,31,17,75],[73,20,18,85],[98,35,18,72],[121,92,19,46]];
   coords.forEach(([x,y,w,h],i)=>{const index=hand?9-i:i;const g=shape('g',{class:'finger'},group);fingers[index]=g;
    shape('rect',{x,y,width:w,height:h,rx:8},g);shape('circle',{cx:x+w/2,cy:y+13,r:3},g);shape('path',{d:`M${x+3} ${y+h*.55}h${w-6} M${x+3} ${y+h*.76}h${w-6}`},g);
   });
   shape('path',{d:'M49 158 L49 175 M106 156 L106 175 M45 122 L105 122 M55 138 L98 138',class:'wiring'},group);
  }
  el('hands').replaceChildren(svg);
 }
 function buildKeyboard(){
  held.clear();keyNodes=[];el('keyboard').replaceChildren();const layout=currentLayout();el('keyboardPanel').hidden=layout==='off';
  el('keyboardDetection').textContent=el('keyboardLayout').value==='auto'?`Suggested: ${names[layout]} · browser language ${browserLanguages[0]||'unavailable'} · change if needed`:`Selected: ${names[layout]} · saved on this browser`;
  if(layout==='off')return;
  const uk=layout.startsWith('uk-'),iso=uk||['br','pt','it','de','es'].includes(layout);el('keyboard').dataset.layout=layout;
  const add=(row,label,base,shift,finger,wide=false)=>{const node=document.createElement('button');node.type='button';node.className='key'+(wide?' wide-key':'');
   const alt=uk&&base==='4'?'€':altMaps[layout]?.[base]||null;
   const altShift=layout==='it'?({'è':'{','+':'}'}[base]||null):null;
   if(!wide&&base.length===1&&shift!==base.toUpperCase()){const upper=document.createElement('small');upper.className='key-shift';upper.textContent=shift;node.append(upper);const lower=document.createElement('span');lower.textContent=label;node.append(lower);}else node.textContent=label;
   if(alt){const extra=document.createElement('small');extra.className='key-alt';extra.textContent=alt;node.append(extra);}
   node.title=`${fingerNames[finger]}${!wide?' · '+base+' / Shift + '+shift:''}${alt?' / AltGr + '+alt:''}${altShift?' / Shift + AltGr + '+altShift:''}`;node.setAttribute('aria-label',label);node.onpointerdown=e=>e.preventDefault();node.onclick=()=>{if(typeof TouchKeyboard!=='undefined')TouchKeyboard.press({base,shift,alt,altShift});};row.append(node);keyNodes.push({node,base,shift,alt,altShift,finger});};
  rows[layout].forEach(([base,shift],r)=>{const row=document.createElement('div');row.className='key-row';if(r===1)add(row,'Tab','\t','\t',0,true);if(r===2)add(row,'Caps','CapsLock','CapsLock',0,true);if(r===3)add(row,'Shift','ShiftLeft','ShiftLeft',0,true);
   [...base].forEach((c,i)=>add(row,c,c,shift[i],iso&&r===3?(i===0?0:fingerFor(r,i-1)):fingerFor(r,i)));
   if(r===0)add(row,'⌫','Backspace','Backspace',9,true);if(r===1&&!iso)add(row,'\\','\\','|',9);if(r===2)add(row,layout==='uk-dell'?'↵ Enter':'Enter','\n','\n',9,true);if(r===3)add(row,'Shift','ShiftRight','ShiftRight',9,true);el('keyboard').append(row);
  });
  const row=document.createElement('div');row.className='key-row';add(row,'Space',' ',' ',5,true);if(iso)add(row,'AltGr','AltGraph','AltGraph',5,true);el('keyboard').append(row);highlight();
 }
 function keyInfo(char){return keyNodes.find(k=>k.base===char||k.shift===char)||keyNodes.find(k=>k.alt!=null&&k.alt===char||k.altShift!=null&&k.altShift===char);}
 function highlight(){
  const next=state?.next, target=keyInfo(next), alt=target&&(target.alt===next||target.altShift===next), shifted=target&&(target.altShift===next||!alt&&target.base!==next);
  keyNodes.forEach(k=>{k.node.classList.toggle('next-key',k===target || !!(shifted&&k.base===(target.finger<5?'ShiftRight':'ShiftLeft')) || !!(alt&&k.base==='AltGraph'));k.node.classList.toggle('pressed',held.has(k.base)||held.has(k.shift)||!!k.alt&&held.has(k.alt)||!!k.altShift&&held.has(k.altShift));});
  Object.entries(fingers).forEach(([id,n])=>{n.classList.toggle('suggested',!!target&&(Number(id)===target.finger||(shifted&&Number(id)===(target.finger<5?9:0))||(alt&&Number(id)===5)));n.classList.toggle('pressed',keyNodes.some(k=>k.finger===Number(id)&&(held.has(k.base)||held.has(k.shift)||!!k.alt&&held.has(k.alt)||!!k.altShift&&held.has(k.altShift))));});
  const dead={br:'´`~^¨',pt:'´`~^¨',de:'^´`',es:'`^´¨'}[currentLayout()]||'';
  el('keyHint').textContent=target?`Next: ${next===' '?'Space':next==='\n'?'Enter':next==='\t'?'Tab':next} · ${shifted?'Shift + ':''}${alt?'AltGr + ':''}${fingerNames[target.finger]}${next&&dead.includes(next)?' · then Space for the literal accent':''}`:state?.mode==='memory'?'Memory mode · no next-key hints':next?'Character not mapped in this guide':'Keys respond as you type';
 }
 // Allow only static markup. No URLs, handlers, embedded browsing contexts or scripts survive.
 function sanitizeHTML(text){
  const template=document.createElement('template');template.innerHTML=text;
  const allowed=new Set('html head body title main section article aside header footer nav div span p h1 h2 h3 h4 h5 h6 a ul ol li dl dt dd strong em b i u s small code pre blockquote br hr table thead tbody tfoot tr th td caption button label input textarea select option figure figcaption style details summary'.split(' '));
  function clean(parent){for(const node of [...parent.childNodes]){
   if(node.nodeType===8){node.remove();continue;}if(node.nodeType!==1)continue;
   if(!allowed.has(node.localName)){node.remove();continue;}
   for(const attr of [...node.attributes])if(!['class','id','style','title','type','value','placeholder','colspan','rowspan','open'].includes(attr.name))node.removeAttribute(attr.name);
   clean(node);
  }}clean(template.content);return template.innerHTML;
 }
 function previewDocument(code,language,fixture){
  const policy="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; font-src 'none'; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  const css=language==='css'?`<style>${code.replace(/<\/style/gi,'<\\/style')}</style>`:'';
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><style>body{font:16px/1.5 system-ui;padding:20px;color:#20242b;background:white;margin:0}*{box-sizing:border-box}</style>${css}</head><body>${sanitizeHTML(language==='html'?code:fixture)}</body></html>`;
 }
 function refreshPreview(){
  clearTimeout(timer);const available=state&&(state.files||['html','css','javascript'].includes(state.language));
  el('previewToggle').disabled=!available;el('previewToggle').title=available?'Open the live preview beside your code':'Select HTML, CSS or JavaScript to use the result panel';
  el('previewPanel').hidden=!available;if(!available){el('previewFrame').srcdoc='';lastPreview='';return;}
  if(!el('autoPreview').checked)return;
  el('cssFixture').hidden=!!state.files||state.language!=='css';el('previewLabel').textContent=state.files?'Project files · typed code':state.language==='javascript'?'JavaScript console':state.language==='css'?'Typed CSS + sample HTML':'Your typed HTML';
  timer=setTimeout(()=>{const doc=state.files?previewDocument(state.files.css||'','css',state.files.html||''):previewDocument(state.code,state.language,state.language==='javascript'?'':el('fixtureCode').value);if(doc!==lastPreview){el('previewFrame').srcdoc=doc;lastPreview=doc;}},180);
 }
 function update(nextState){const changed=!state||state.code!==nextState.code||state.language!==nextState.language||JSON.stringify(state.files)!==JSON.stringify(nextState.files);state=nextState;highlight();if(changed)refreshPreview();}
 el('theme').onchange=()=>{document.body.dataset.theme=el('theme').value;save();};document.body.dataset.theme=el('theme').value;
 el('keyboardLayout').onchange=()=>{buildKeyboard();save();};el('autoPreview').onchange=()=>{refreshPreview();save();};el('fixtureCode').addEventListener('input',refreshPreview);
 document.addEventListener('keydown',event=>{if(event.target!==el('input'))return;const key=event.key==='Enter'?'\n':event.key==='Tab'?'\t':event.key==='Shift'?event.code:event.key;held.add(key);highlight();});
 document.addEventListener('keyup',()=>{held.clear();highlight();});window.addEventListener('blur',()=>{held.clear();highlight();});
 el('input').addEventListener('blur',()=>{held.clear();highlight();});

 document.addEventListener('pointerdown',event=>{
  if(!document.body.classList.contains('settings-open'))return;
  if(event.target.closest?.('#settingsPanel, #settingsToggle'))return;
  document.body.classList.remove('settings-open');
  el('settingsToggle').setAttribute('aria-expanded','false');
 });
 el('settingsToggle').onclick=()=>{const open=!document.body.classList.contains('settings-open');document.body.classList.toggle('settings-open',open);el('settingsToggle').setAttribute('aria-expanded',String(open));};
 el('previewToggle').onclick=()=>{const open=!document.body.classList.contains('preview-open');document.body.classList.toggle('preview-open',open);el('previewToggle').setAttribute('aria-pressed',String(open));el('previewToggle').textContent=open?'Hide preview':'Show preview';};
 let previousFocus=false;
 el('fullscreen').onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();}else{previousFocus=document.body.classList.contains('focus');await document.documentElement.requestFullscreen();focusMode(true);}}catch{el('status').textContent='Full screen unavailable in this browser. Use Focus mode or F11.';}};
 document.addEventListener('fullscreenchange',()=>{const active=!!document.fullscreenElement;el('fullscreen').textContent=active?'Exit full screen':'Full screen';el('fullscreen').setAttribute('aria-pressed',String(active));if(!active)focusMode(previousFocus);});
 buildHands();buildKeyboard();return {keys:()=>keyNodes,cancelPreview:()=>clearTimeout(timer),update,previewDocument,keyInfo,rows,suggestLayout,currentLayout};
})();
