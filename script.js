'use strict';
// Built-in copy keeps file:// startup fully offline; exercises.json is the editable catalog.
const STARTERS = [
 {id:'js-variables',name:'01 · Variables & intention',language:'javascript',code:'// Give each value a clear purpose.\nconst dailyMinutes = 15;\nlet completedDays = 4;\n\ncompletedDays += 1;\nconst totalMinutes = dailyMinutes * completedDays;'},
 {id:'js-functions',name:'02 · Small, useful functions',language:'javascript',code:'// Turn one small idea into a reusable function.\nfunction progressLabel(completed, target) {\n    const percent = Math.round((completed / target) * 100);\n    return `${percent}% complete`;\n}\n\nconst label = progressLabel(5, 20);'},
 {id:'js-dom',name:'03 · A little DOM interaction',language:'javascript',code:'// This is practice text, not executable code.\nconst button = document.querySelector("#practice");\nconst message = document.querySelector("#message");\n\nbutton.addEventListener("click", () => {\n    message.textContent = "One more small win.";\n});'},
 {id:'html-card',name:'04 · A semantic HTML card',language:'html',code:'<!-- Build a small learning card. -->\n<article class="lesson">\n    <h2>Practice with purpose</h2>\n    <p>Understand one idea. Repeat it carefully.</p>\n    <button type="button">Start learning</button>\n</article>'},
 {id:'css-card',name:'05 · Give the card some space',language:'css',code:'/* A calm layout for focused practice. */\n.lesson {\n    display: grid;\n    gap: 16px;\n    padding: 24px;\n    background: #191c21;\n    border-radius: 12px;\n}\n\n.lesson h2 {\n    color: #b8e986;\n}'}
];
const $ = id => document.getElementById(id);
const KEY = 'nexur-codefluency-v1';
let storageWarning = '';
function readStore() {
 try { const data = JSON.parse(localStorage.getItem(KEY) || '{}'); return data && typeof data === 'object' ? data : {}; }
 catch { storageWarning = 'Browser storage unavailable or invalid. This session still works; saving may not persist.'; return {}; }
}
const stored = readStore();
let custom = Array.isArray(stored.custom) ? stored.custom.filter(x => x && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.code === 'string' && x.code.length <= 20000 && ['javascript','html','css','text'].includes(x.language)) : [];
let progress = stored.progress && typeof stored.progress === 'object' && !Array.isArray(stored.progress) ? stored.progress : {};
let exercise = STARTERS[0], mode = ['guided','memory','challenge','free'].includes(stored.mode) ? stored.mode : 'guided';
let started = null, stopped = null, done = false, attempts = 0, mistakes = 0, memoryReady = false;
let previousValue = '', tokens = [], editingId = null, temporary = null;
let assisted = [];
const input = $('input');
$('autoIndent').checked=stored.autoIndent!==false;
$('autoIndent').onchange=persist;
$('mode').value = mode;
$('target').value = Math.max(1, Math.min(999, Number(stored.target) || 20));
function persist() {
 if(typeof StudyBackup!=='undefined'&&StudyBackup.restoring)return;
 try { localStorage.setItem(KEY, JSON.stringify({custom,progress,mode,autoIndent:$('autoIndent').checked,target:Number($('target').value),selected:exercise.id})); }
 catch { storageWarning = 'Could not save: browser storage is blocked or full. Keep a separate copy of your code.'; $('status').textContent = storageWarning; }
}
function key() { return exercise.id + ':' + (mode==='memory'?'challenge':mode); }
function count() { return Math.max(0, Number(progress[key()]?.completed) || 0); }
function updateReps() { $('reps').textContent = `${count()} / ${$('target').value}`; }
function library() {
 $('library').replaceChildren();
 function group(title){const node=document.createElement('details');node.open=true;const heading=document.createElement('summary');heading.textContent=title;node.append(heading);$('library').append(node);return node;}
 const customGroup=group('My exercises'),webGroup=group('Examples · HTML & CSS'),jsGroup=group('Examples · JavaScript'); webGroup.open=false;jsGroup.open=false;
 [...STARTERS,...custom,...(temporary ? [temporary] : [])].forEach(item => {
  const button = document.createElement('button'); button.className = 'exercise' + (item.id === exercise.id ? ' active' : '');
  button.textContent = item.name; button.setAttribute('aria-pressed', String(item.id === exercise.id));
  const small = document.createElement('small'); small.textContent = `${item.language.toUpperCase()} · ${item.code.split('\n').length} lines`;
  button.append(small); button.onclick = () => select(item); (custom.includes(item)||item===temporary?customGroup:item.language==='html'||item.language==='css'?webGroup:jsGroup).append(button);
 });
 if(typeof Projects!=='undefined')Projects.library();
}
function syntax(code, language) {
 const result = Array(code.length).fill('');
 if (language === 'text') return result;
 const pattern = /<!--[\s\S]*?(?:-->|$)|\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\])*(?:"|$)|'(?:\\.|[^'\\])*(?:'|$)|`(?:\\.|[^`\\])*(?:`|$)|#[\da-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|s)?|<\/?[\w-]+|[a-zA-Z_$][\w$-]*/g;
 for (const match of code.matchAll(pattern)) {
  const s = match[0], after = code.slice(match.index+s.length);
  let type = 'variable';
  if (/^(\/\/|\/\*|<!--)/.test(s)) type='comment';
  else if (/^["'`]/.test(s)) type='string';
  else if (/^[\d#]/.test(s)) type='number';
  else if (/^</.test(s)) type='tag';
  else if(language==='javascript') {
   if(/^(const|let|var|function|return|if|else|for|while|new|true|false|null|undefined|async|await|class|import|export|from|throw|try|catch|of|in|this)$/.test(s)) type='keyword';
   else if(/^\s*\(/.test(after)) type='function';
   else if(/^(document|window|console|Math|Array|Object|String|Number|Promise)$/.test(s)) type='type';
  } else if(language==='css') type=/^\s*:/.test(after)?'property':'tag';
  else if(language==='html') type=/^\s*=/.test(after)?'property':'';
  for(let i=match.index;i<match.index+s.length;i++) result[i]='token-'+type;
 }
 return result;
}
function select(item) {
 if(typeof Learning!=='undefined')Learning.beforeSelect();
 if(typeof Projects!=='undefined')Projects.beforeSelect();
 exercise=item; tokens=syntax(item.code,item.language); $('exerciseTitle').textContent=item.name; $('languageBadge').textContent=item.language;
 editingId=custom.some(x=>x.id===item.id)?item.id:null; for(const [field,prop] of [['customInstructions','instructions'],['customHints','hints'],['customVariation','variation']])$(field).value=item.lesson?.[prop]||'';
 $('customName').value=item.name; $('customLanguage').value=item.language; $('customCode').value=item.code; $('deleteCode').hidden=!editingId;
 reset(); if(typeof Projects!=='undefined')Projects.afterSelect(); library(); persist(); if(typeof Learning!=='undefined')Learning.afterSelect();
}
function reset() {
 input.value=''; input.selectionStart=input.selectionEnd=0; previousValue=''; assisted=[]; started=null; stopped=null; done=false; attempts=0; mistakes=0; memoryReady=true;
 input.disabled=!memoryReady; $('referenceBox').hidden=memoryReady;
 const referenceFragment=document.createDocumentFragment();
 for(let i=0;i<exercise.code.length;i++){const span=document.createElement('span');span.className=tokens[i]||'';span.textContent=exercise.code[i];referenceFragment.append(span);}
 $('reference').replaceChildren(referenceFragment);
 $('next').hidden=true; $('finishFree').hidden=mode!=='free';
 $('hint').textContent=mode==='guided'?'Follow the ghost text. Correct mistakes before completing the round.':mode==='memory'?'Recreate the code from memory. The reference is hidden during typing.':'Write freely. Finish a repetition when you are ready; no accuracy score in this mode.';
 $('status').textContent=storageWarning || (mode==='memory'?'Study first. Start when you feel ready.':'Ready when you are.');
 if(typeof Learning!=='undefined')Learning.resetChallenge();
 render(); updateStats(); updateReps();
}
function render() {
 const typed=input.value, guided=mode==='guided', display=guided ? exercise.code + typed.slice(exercise.code.length) : typed;
 const fragment=document.createDocumentFragment(), cursor=input.selectionStart;
 let caretNode=null;
 const displayTokens=guided?tokens:syntax(display,exercise.language);
 for(let i=0;i<=display.length;i++) {
  if(i===display.length && i!==cursor) break;
  const span=document.createElement('span');
  const expected=exercise.code[i], char=display[i];
  span.className=(displayTokens[i]||'') + (guided && i>=typed.length?' ghost':i<typed.length && mode==='guided' ? (typed[i]===expected?' correct':' error'):'');
  if(i===cursor && !done && memoryReady){span.classList.add('caret');caretNode=span;}
  // A visible marker exposes wrong newlines/spaces without changing the reference layout.
  span.textContent=char===undefined?'\u200b':char==='\n' && i<typed.length && typed[i]!==expected && guided ? '↵\n' : char;
  fragment.append(span);
 }
 $('rendered').replaceChildren(fragment);
 const lines=display.split('\n').length;
 $('gutter').textContent=Array.from({length:lines},(_,i)=>i+1).join('\n');
 input.style.width=Math.max(100, $('rendered').scrollWidth)+'px';
 input.style.height=Math.max(196,lines*28+28)+'px';
 $('rendered').style.minHeight=Math.max(196,lines*28+28)+'px';
 if(caretNode&&document.activeElement===input&&typeof caretNode.getBoundingClientRect==='function'){
  const area=$('typingArea'),box=area.getBoundingClientRect(),caret=caretNode.getBoundingClientRect();
  if(caret.bottom>box.bottom-16)area.scrollTop+=caret.bottom-box.bottom+16;
  else if(caret.top<box.top+10)area.scrollTop-=box.top+10-caret.top;
  if(caret.right>box.right-20)area.scrollLeft+=caret.right-box.right+20;
  else if(caret.left<box.left+60)area.scrollLeft-=box.left+60-caret.left;
 }
 if(typeof Learning!=='undefined')Learning.sync();
 if(typeof Projects!=='undefined')Projects.sync();
 if(typeof Lab !== 'undefined') Lab.update({files:typeof Projects!=='undefined'?Projects.files():null,code:typed,language:exercise.language,next:mode==='guided'&&!done?exercise.code[cursor]:null,mode,reference:exercise.code,studying:!memoryReady});
}
function elapsed() { return started===null?0:((stopped??performance.now())-started)/1000; }
function updateStats() {
 const seconds=elapsed(), typed=input.value;
 let correct=0; for(let i=0;i<typed.length;i++) if(!assisted[i]&&(mode!=='guided'||typed[i]===exercise.code[i])) correct++;
 $('accuracy').textContent=mode!=='guided'?'—':`${attempts?Math.round((attempts-mistakes)/attempts*100):100}%`;
 $('errors').textContent=mode!=='guided'?'—':String(mistakes);
 $('wpm').textContent=seconds>0?String(Math.round(correct/5/(seconds/60))):'0';
 $('time').textContent=`${Math.floor(seconds)}s`;
}
function onInput(event, autoStart=-1, autoEnd=-1) {
 if(done || !memoryReady) return;
 const value=input.value;
 if(started===null && value.length) started=performance.now();
 // Compare the changed middle, ignoring an unchanged prefix and suffix (supports corrections).
 let start=0, oldEnd=previousValue.length, newEnd=value.length;
 while(start<oldEnd && start<newEnd && previousValue[start]===value[start]) start++;
 while(oldEnd>start && newEnd>start && previousValue[oldEnd-1]===value[newEnd-1]) {oldEnd--;newEnd--;}
 const inserted=[];
 for(let i=start;i<newEnd;i++) {const automatic=i>=autoStart&&i<autoEnd;inserted.push(automatic);if(!automatic){attempts++;if(value[i]!==exercise.code[i]) mistakes++;}}
 assisted=[...assisted.slice(0,start),...inserted,...assisted.slice(oldEnd)];
 previousValue=value; render(); updateStats();
 if(mode==='guided' && value===exercise.code) complete();
}
function complete() {
 if(done || !input.value.length) return;
 done=true; stopped=performance.now(); input.disabled=true;
 const completed=count()+1; progress[key()]={completed,lastAccuracy:mode!=='guided'?null:(attempts?Math.round((attempts-mistakes)/attempts*100):100),lastPracticed:new Date().toISOString()};
 updateReps(); updateStats(); persist(); $('next').hidden=false; $('finishFree').hidden=true;
 $('status').textContent=(completed>=Number($('target').value)?'Target reached. Great consistency!':'Repetition complete. Take a breath, then go again.')+(storageWarning?' '+storageWarning:''); render();
}
input.addEventListener('input',onInput);
input.addEventListener('keydown',event=>{
 if(event.key==='Enter'&&!event.isComposing&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&$('autoIndent').checked){
  event.preventDefault();const at=input.selectionStart,end=input.selectionEnd,before=input.value.slice(0,at);
  let indent='';
  if(mode==='guided'){
   if(before===exercise.code.slice(0,at)&&exercise.code[at]==='\n')indent=exercise.code.slice(at+1).match(/^[\t ]*/)[0];
  }else{
   const line=before.slice(before.lastIndexOf('\n')+1);indent=line.match(/^[\t ]*/)[0];
   // Small editor convenience, not a formatter: retain indent, deepen an open block.
   if(/[\{\[\(]\s*$/.test(line)||(exercise.language==='html'&&/<(?!\/|!)([\w-]+)\b[^>]*>\s*$/.test(line)&&!/<\//.test(line)&&!/<(?:br|hr|img|input|meta|link)\b/i.test(line)))indent+=indent.includes('\t')?'\t':'    ';
  }
  input.setRangeText('\n'+indent,at,end,'end');onInput(null,at+1,at+1+indent.length);return;
 }
 if(event.key==='Tab') {
  if(event.shiftKey) return; // Shift+Tab retains keyboard navigation out of the editor.
  event.preventDefault(); const at=input.selectionStart;
  let indent='\t';
  if(mode!=='free' && exercise.code[at]!=='\t') { const spaces=exercise.code.slice(at).match(/^ +/); indent=spaces?' '.repeat(Math.min(4,spaces[0].length)):'    '; }
  input.setRangeText(indent,input.selectionStart,input.selectionEnd,'end'); onInput();
 }
});
input.addEventListener('paste',event=>{if(mode!=='free'){event.preventDefault();$('status').textContent='Paste code in the custom exercise box. Practice rounds use typing.';}});
input.addEventListener('drop',event=>{if(mode!=='free')event.preventDefault();});
['click','keyup','select'].forEach(name=>input.addEventListener(name,render));
$('hideReference').onclick=()=>{memoryReady=true;input.disabled=false;$('referenceBox').hidden=true;$('status').textContent='Type from memory. Restart the round to study again.';render();input.focus();};
$('restart').onclick=()=>{reset();if(memoryReady)input.focus();};
$('next').onclick=()=>{reset();if(memoryReady)input.focus();};
$('finishFree').onclick=()=>{if(!input.value.length){$('status').textContent='Type something before finishing.';return;}complete();};
$('mode').onchange=()=>{if(typeof Learning!=='undefined')Learning.beforeSelect();if(typeof Projects!=='undefined')Projects.beforeSelect();mode=$('mode').value;reset();if(typeof Projects!=='undefined')Projects.afterSelect();if(typeof Learning!=='undefined')Learning.afterSelect();persist();};
$('target').onchange=()=>{$('target').value=Math.max(1,Math.min(999,Math.floor(Number($('target').value)||20)));updateReps();persist();};
function focusMode(value) {document.body.classList.toggle('focus',value);document.body.classList.remove('settings-open');$('settingsToggle').setAttribute('aria-expanded','false');$('focus').textContent=value?'Exit focus':'Focus mode';$('focus').setAttribute('aria-pressed',String(value));}
$('focus').onclick=()=>focusMode(!document.body.classList.contains('focus'));
document.addEventListener('keydown',event=>{if(event.key==='Escape')focusMode(false);});
$('newExercise').onclick=()=>{editingId=null;for(const id of ['customInstructions','customHints','customVariation'])$(id).value='';$('customName').value='';$('customCode').value='';$('deleteCode').hidden=true;$('customPanel').open=true;$('customName').focus();};
function customExercise(save) {
 const code=$('customCode').value.replace(/\r\n?/g,'\n');
 if(!code.length || code.length>20000){$('status').textContent='Use between 1 and 20,000 characters. Split larger files into small exercises.';return;}
 const item={id:save?(editingId||'custom-'+crypto.randomUUID()):'temporary',name:$('customName').value.trim()||'Untitled exercise',language:$('customLanguage').value,code};
 item.lesson={instructions:$('customInstructions').value.trim().slice(0,6000),hints:$('customHints').value.trim().slice(0,6000),variation:$('customVariation').value.trim().slice(0,6000)};
 if(save) {custom=custom.filter(x=>x.id!==item.id);custom.push(item);for(const m of ['guided','memory','challenge','free'])delete progress[item.id+':'+m];}
 else {temporary=item;for(const m of ['guided','memory','challenge','free'])delete progress['temporary:'+m];}
 select(item);$('customPanel').open=false;$('status').textContent=storageWarning||(save?'Exercise saved in this browser.':'Temporary exercise ready. Save it to keep it after reload.');
}
$('saveCode').onclick=()=>customExercise(true);$('useCode').onclick=()=>customExercise(false);
$('deleteCode').onclick=()=>{if(!editingId || !confirm('Delete this saved exercise and its progress?'))return;custom=custom.filter(x=>x.id!==editingId);for(const m of ['guided','memory','challenge','free'])delete progress[editingId+':'+m];select(STARTERS[0]);};
setInterval(updateStats,500);
select([...STARTERS,...custom].find(x=>x.id===stored.selected)||STARTERS[0]);
