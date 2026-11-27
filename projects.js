'use strict';
var Projects = (() => {
 const storeKey='nexur-projects-v1', languages=['html','css','javascript'];
 let saved={};try{saved=JSON.parse(localStorage.getItem(storeKey)||'{}')||{};}catch{}
 const starter={id:'learning-card',name:'Interactive learning card',files:{html:'<article class="lesson">\n    <h2>Small wins</h2>\n    <button id="practice">Practice</button>\n    <p id="message">Ready?</p>\n</article>',css:'.lesson {\n    padding: 24px;\n    background: #edf4e8;\n    border-radius: 12px;\n}',javascript:'const button = document.querySelector("#practice");\nconst message = document.querySelector("#message");\nlet wins = 0;\nbutton.addEventListener("click", () => {\n    wins += 1;\n    message.textContent = wins + " small wins";\n    console.log("Completed", wins);\n});'}};
 let items=Array.isArray(saved.items)?saved.items.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.files&&languages.every(l=>p.files[l]===undefined||(typeof p.files[l]==='string'&&p.files[l].length<=20000))):[];
 let drafts=saved.drafts&&typeof saved.drafts==='object'?saved.drafts:{};
 let suspended=false,editing=null,runToken='',lastSource='';
 function all(){return [starter,...items];}
 function active(){return all().find(p=>languages.some(l=>exercise.id===id(p,l)));}
 function id(p,l){return 'project:'+p.id+':'+l;}
 function save(){try{localStorage.setItem(storeKey,JSON.stringify({items,drafts}));}catch{$('status').textContent='Could not save project drafts. Keep a separate copy of your code.';}}
 function sync(){if(typeof StudyBackup!=='undefined'&&StudyBackup.restoring)return;if(suspended)return;const p=active();if(!p)return;drafts[key()]={value:input.value,attempts,mistakes,assisted,done,memoryReady,seconds:elapsed(),cursor:input.selectionStart};save();}
 function beforeSelect(){sync();suspended=true;stop();}
 function afterSelect(){suspended=false;const p=active(),d=p&&drafts[key()];
  if(d&&typeof d.value==='string'&&d.value.length<=40000){input.value=previousValue=d.value;attempts=Number(d.attempts)||0;mistakes=Number(d.mistakes)||0;assisted=Array.isArray(d.assisted)?d.assisted:[];done=!!d.done;memoryReady=!!d.memoryReady;started=d.seconds?performance.now()-d.seconds*1000:null;stopped=done?performance.now():null;input.selectionStart=input.selectionEnd=Math.min(d.cursor||0,input.value.length);input.disabled=done||!memoryReady;$('referenceBox').hidden=memoryReady;$('next').hidden=!done;$('finishFree').hidden=mode!=='free'||done;}
  tabs();render();updateStats();updateReps();
 }
 function files(){const p=active();if(!p)return null;return Object.fromEntries(languages.map(l=>[l,drafts[id(p,l)+':'+mode]?.value||'']));}
 function open(p,l){l=l||languages.find(x=>p.files[x]);select({id:id(p,l),name:p.name,language:l,code:p.files[l]});}
 function tabs(){const p=active();$('projectTabs').hidden=!p;$('projectTabs').replaceChildren();if(!p)return;
  languages.filter(l=>p.files[l]).forEach(l=>{const b=document.createElement('button');b.textContent=l.toUpperCase();b.setAttribute('aria-pressed',String(l===exercise.language));b.onclick=()=>open(p,l);$('projectTabs').append(b);});
  const b=document.createElement('button');b.textContent='Edit project';b.onclick=()=>edit(p);$('projectTabs').append(b);
 }
 function libraryProjects(){for(const personal of [true,false]){const group=document.createElement('details');group.open=personal;const title=document.createElement('summary');title.textContent=personal?'My projects':'Example project';group.append(title);all().filter(p=>items.some(x=>x.id===p.id)===personal).forEach(p=>{const b=document.createElement('button');b.className='exercise'+(active()?.id===p.id?' active':'');b.textContent=p.name;const small=document.createElement('small');small.textContent=languages.filter(l=>p.files[l]).join(' · ').toUpperCase();b.append(small);b.onclick=()=>open(p);group.append(b);});$('library').append(group);}}
 function edit(p){focusMode(false);editing=items.some(x=>x.id===p?.id)?p.id:null;$('projectName').value=p?.name||'';['HTML','CSS','JS'].forEach((label,i)=>$('project'+label).value=p?.files[languages[i]]||'');$('deleteProject').hidden=!editing;$('projectPanel').open=true;$('projectPanel').scrollIntoView?.({block:'start'});$('projectName').focus();}
 $('newProject').onclick=()=>edit(null);
 $('saveProject').onclick=()=>{const files=Object.fromEntries(languages.map((l,i)=>[l,$('project'+['HTML','CSS','JS'][i]).value.replace(/\r\n?/g,'\n')]));if(!Object.values(files).some(Boolean)||Object.values(files).some(v=>v.length>20000)){$('status').textContent='Add at least one file, up to 20,000 characters per file.';return;}beforeSelect();const previous=items.find(x=>x.id===editing);const p={id:editing||crypto.randomUUID(),name:$('projectName').value.trim().slice(0,100)||'Untitled project',files};items=items.filter(x=>x.id!==p.id);items.push(p);for(const l of languages)if(previous?.files[l]!==p.files[l])for(const m of ['guided','memory','free']){delete drafts[id(p,l)+':'+m];delete progress[id(p,l)+':'+m];}save();open(p);$('projectPanel').open=false;};
 $('deleteProject').onclick=()=>{if(!editing||!confirm('Delete this project and its practice drafts?'))return;beforeSelect();const p=items.find(x=>x.id===editing);items=items.filter(x=>x.id!==editing);for(const l of languages)for(const m of ['guided','memory','free']){delete drafts[id(p,l)+':'+m];delete progress[id(p,l)+':'+m];}save();select(STARTERS[0]);$('projectPanel').open=false;};
 function source(){return files()||{html:exercise.language==='html'?input.value:exercise.language==='css'?$('fixtureCode').value:'',css:exercise.language==='css'?input.value:'',javascript:exercise.language==='javascript'?input.value:''};}
 function stop(){runToken='';Lab.cancelPreview();const f=source();$('previewFrame').srcdoc=Lab.previewDocument(f.css||'','css',f.html||'');}
 function formatConsoleEntry(level,text){return (level==='warn'?'Warning: ':level==='error'?'Error: ':'')+String(text).slice(0,4000);}
 function executableDocument(f,token){let doc=Lab.previewDocument(f.css||'','css',f.html||'').replace("script-src 'none'","script-src 'nonce-"+token+"'");
  const boot='const token='+JSON.stringify(token)+';const send=(level,args)=>{try{parent.postMessage({token,level,text:args.map(x=>{try{return typeof x==="string"?x:JSON.stringify(x)}catch{return String(x)}}).join(" ").slice(0,4000)},"*")}catch{}};["log","info","warn","error","debug"].forEach(k=>console[k]=(...a)=>send(k,a));window.addEventListener("error",e=>send("error",[e.message]));window.addEventListener("unhandledrejection",e=>send("error",[String(e.reason)]));const s=document.createElement("script");s.nonce=token;s.textContent='+JSON.stringify(f.javascript||'').replace(/</g,'\\u003c')+';document.body.append(s);';
  return doc.replace('</body>','<script nonce="'+token+'">'+boot+'</script></body>');
 }
 $('runJS').onclick=()=>{Lab.cancelPreview();runToken=crypto.randomUUID().replace(/-/g,'');lastSource=JSON.stringify(source());$('consoleOutput').textContent='Running JavaScript…\n';$('previewPanel').hidden=false;document.body.classList.add('preview-open','console-open');$('previewToggle').textContent='Hide preview';$('previewToggle').setAttribute('aria-pressed','true');$('previewFrame').srcdoc=executableDocument(source(),runToken);};
 $('stopJS').onclick=()=>{stop();$('consoleOutput').textContent='Stopped. Press Run to start again.';};$('clearConsole').onclick=()=>$('consoleOutput').textContent='';
 window.addEventListener('message',e=>{if(e.source!==$('previewFrame').contentWindow||!runToken||e.data?.token!==runToken||typeof e.data.text!=='string')return;const output=$('consoleOutput');output.textContent=(output.textContent+formatConsoleEntry(e.data.level,e.data.text)+'\n').slice(-24000);});
 input.addEventListener('keyup',()=>{if(runToken&&JSON.stringify(source())!==lastSource){stop();$('consoleOutput').textContent='Code changed. Press Run to execute the updated version.';}});
 window.addEventListener('pagehide',sync);
 return {stop,beforeSelect,afterSelect,sync,files,library:libraryProjects,formatConsoleEntry,open,all,executableDocument};
})();
library();
{const p=Projects.all().find(p=>['html','css','javascript'].some(l=>stored.selected==='project:'+p.id+':'+l));if(p)Projects.open(p,stored.selected.split(':').pop());}
