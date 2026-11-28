// Dependency-free behavior checks. Uses a minimal DOM, not a real browser renderer.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'script.js'), 'utf8');
class Element {
 constructor(){this.content={childNodes:[]};this.value='';this.textContent='';this.style={};this.dataset={};this.children=[];this.events={};this.selectionStart=0;this.selectionEnd=0;this.scrollWidth=700;const classes=new Set();this.classList={add(x){classes.add(x);},remove(x){classes.delete(x);},toggle(x,on){const next=on??!classes.has(x);if(next)classes.add(x);else classes.delete(x);return next;},contains(x){return classes.has(x);}};}
 append(x){this.children.push(x);}
 replaceChildren(...x){this.children=x;}
 setAttribute(){}
 addEventListener(name,fn){const prior=this.events[name];this.events[name]=(...args)=>{prior?.(...args);fn(...args);};}
 focus(){}
 setRangeText(text,start,end){this.value=this.value.slice(0,start)+text+this.value.slice(end);this.selectionStart=this.selectionEnd=start+text.length;}
}
const data={'nexur-lab-preferences-v2':JSON.stringify({layout:'uk-asus',layoutVersion:3})};
function boot(projects=false,learning=false){
 const elements={};
 const context=vm.createContext({document:{events:{},getElementById:id=>elements[id]??=new Element(),createElement:()=>new Element(),createElementNS:()=>new Element(),createDocumentFragment:()=>new Element(),body:new Element(),addEventListener(name,fn){this.events[name]=fn;}},window:{addEventListener(){}},localStorage:{getItem:k=>data[k]||null,setItem:(k,v)=>data[k]=v},performance:{now:()=>1000},crypto:{randomUUID:()=>String(Math.random())},setInterval(){},setTimeout(){},clearTimeout(){},confirm:()=>true});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'lab.js'),'utf8'),context);
 vm.runInContext(source,context);
 if(projects||learning)vm.runInContext(fs.readFileSync(path.join(__dirname,'projects.js'),'utf8'),context);
 if(learning)vm.runInContext(fs.readFileSync(path.join(__dirname,'learning.js'),'utf8'),context);
 if(learning){vm.runInContext(fs.readFileSync(path.join(__dirname,'concepts.js'),'utf8'),context);vm.runInContext(fs.readFileSync(path.join(__dirname,'touch.js'),'utf8'),context);}
 return {elements,run:code=>vm.runInContext(code,context)};
}
const {elements:e,run}=boot();
if(process.argv.includes('--catalog')) console.log(run('JSON.stringify(STARTERS,null,2)'));
assert.equal(JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'exercises.json'),'utf8'))),run('JSON.stringify(STARTERS)'));
function type(value){e.input.value=value;e.input.selectionStart=e.input.selectionEnd=value.length;e.input.events.input();}
assert.equal(e.target.value,20);
run("select({id:'test',name:'Test',language:'javascript',code:'a\\n    b'})");
type('x');assert.equal(e.errors.textContent,'1');assert.equal(e.accuracy.textContent,'0%');
type('a');assert.equal(e.accuracy.textContent,'50%');
type('a\n');e.input.events.keydown({key:'Tab',preventDefault(){}});assert.equal(e.input.value,'a\n    ');
type('a\n    b');assert.equal(run('count()'),1);assert.equal(e.input.disabled,true);
e.input.events.input();assert.equal(run('count()'),1);
e.restart.onclick();assert.equal(e.input.value,'');assert.equal(run('count()'),1);
e.mode.value='memory';e.mode.onchange();assert.equal(e.input.disabled,false);assert.equal(e.referenceBox.hidden,true);
e.hideReference.onclick();assert.equal(e.input.disabled,false);assert.equal(e.referenceBox.hidden,true);
type('a\n    b');assert.equal(run('count()'),0);
e.mode.value='free';e.mode.onchange();e.finishFree.onclick();assert.equal(run('count()'),0);
type('anything\n\tworks');e.finishFree.onclick();assert.equal(run('count()'),1);assert.equal(e.accuracy.textContent,'—');
e.customName.value='Unsafe text is inert';e.customLanguage.value='html';e.customCode.value='<script>throw new Error("never run")</script>\n\t  ';
e.saveCode.onclick();assert.equal(run('exercise.code'),e.customCode.value);
const reloaded=boot();assert.equal(reloaded.run('exercise.name'),'Unsafe text is inert');assert.equal(reloaded.run('custom.length'),1);
let blocked=false;e.mode.value='guided';e.mode.onchange();e.input.events.paste({preventDefault(){blocked=true;}});assert.equal(blocked,true);
e.target.value=0;e.target.onchange();assert.equal(e.target.value,20);
run("select({id:'tabs',name:'Tabs',language:'text',code:'\\tx\\n'})");e.input.events.keydown({key:'Tab',preventDefault(){}});assert.equal(e.input.value,'\t');type('\tx\n');assert.equal(run('count()'),1);
console.log('PASS: correction metrics, Enter/newlines, space and literal Tab, exact completion, duplicate protection, restart, memory, free practice, custom save/reload, inert imported text, paste protection, target bounds.');
assert.equal(run("syntax('const count = 1;', 'javascript')[0]"),'token-keyword');
assert.equal(run("syntax('const count = 1;', 'javascript')[6]"),'token-variable');
assert.equal(run("syntax('function hello() {}', 'javascript')[9]"),'token-function');
assert.equal(run("syntax('/* hi */ color: red;', 'css')[9]"),'token-property');
assert.equal(run("syntax('<h2 class=\"lesson\">Hello</h2>', 'html')[4]"),'token-property');
assert.equal(e.keyboardLayout.value,'uk-asus');
assert.equal(run("Lab.keyInfo('@').base"),"'");
assert.equal(run("Lab.keyInfo('£').base"),'3');
assert.equal(run("Lab.keyInfo('\"').base"),'2');
assert.equal(run("Lab.keyInfo('#').base"),'#');
assert.equal(run("Lab.keyInfo('~').base"),'#');
assert.equal(run("Lab.keyInfo('\\\\').finger"),0);
assert.equal(run("Lab.keyInfo('|').base"),'\\');
assert.equal(run("Lab.keyInfo('z').finger"),0);
assert.equal(run("Lab.keyInfo('x').finger"),1);
assert.equal(run("Lab.keyInfo('€').base"),'4');
assert.equal(run("Lab.rows['uk-asus'][1][0].endsWith('#')"),true);
e.keyboardLayout.value='uk-dell';e.keyboardLayout.onchange();
assert.equal(run("Lab.rows['uk-dell'][2][0].endsWith('#')"),true);
assert.equal(boot().elements.keyboardLayout.value,'uk-dell');
e.keyboardLayout.value='dvorak';e.keyboardLayout.onchange();
assert.equal(run("Lab.keyInfo('a').finger"),0);
assert.equal(run("Lab.keyInfo('u').finger"),3);
assert.equal(run("Lab.keyInfo('h').finger"),6);
assert.equal(run("Lab.keyInfo('?').base"),'/');
assert.equal(run("Lab.keyInfo('\\n').finger"),9);
assert.equal(run("Lab.keyInfo(':').base"),';');
e.keyboardLayout.value='qwerty';e.keyboardLayout.onchange();assert.equal(run("Lab.keyInfo('f').finger"),3);
e.theme.value='nord';e.theme.onchange();assert.equal(JSON.parse(data['nexur-lab-preferences-v2']).theme,'nord');
assert.equal(boot().elements.theme.value,'nord');
console.log('PASS: JS/HTML/CSS token classification, Dvorak finger map and shifted symbols, QWERTY switching, theme persistence, integrated lab initialization. Preview DOM rendering and fullscreen require browser verification.');
console.log('PASS: ASUS UK default, Dell UK persistence, UK punctuation and currency, ISO backslash and finger offsets, model-specific hash position.');
function enter(){e.input.events.keydown({key:'Enter',preventDefault(){}});}
e.mode.value='guided';e.mode.onchange();
run("select({id:'indent',name:'Indent',language:'html',code:'<a>\\n    <b>\\n\\ttext\\n</a>'})");
type('<a>');enter();assert.equal(e.input.value,'<a>\n    ');assert.equal(e.input.selectionStart,8);assert.equal(run('attempts'),4);assert.equal(run('assisted.filter(Boolean).length'),4);
type('<a>\n    <b>');enter();assert.equal(e.input.value,'<a>\n    <b>\n\t');assert.equal(run('mistakes'),0);
type('<a>\n    <b>\n\ttext');enter();assert.equal(e.input.value,'<a>\n    <b>\n\ttext\n');
e.restart.onclick();type('<x>');enter();assert.equal(e.input.value,'<x>\n');
e.restart.onclick();type('<a>');e.autoIndent.checked=false;let intercepted=false;e.input.events.keydown({key:'Enter',preventDefault(){intercepted=true;}});assert.equal(intercepted,false);
e.autoIndent.checked=true;
e.mode.value='memory';e.mode.onchange();e.hideReference.onclick();type('    something');enter();assert.equal(e.input.value,'    something\n    ');
e.mode.value='free';e.mode.onchange();type('if (ready) {');enter();assert.equal(e.input.value,'if (ready) {\n    ');
type('x\n\tline');enter();assert.equal(e.input.value,'x\n\tline\n\t');
e.autoIndent.checked=false;e.autoIndent.onchange();assert.equal(boot().elements.autoIndent.checked,false);
for(const [locale,expected] of [['en-GB','uk-dell'],['pt-BR','br'],['pt-PT','pt'],['it-IT','it'],['de-DE','de'],['es-ES','es'],['en-US','qwerty'],['ja-JP','qwerty']])assert.equal(run(`Lab.suggestLayout(['${locale}'])`),expected);
for(const layout of ['br','pt','it','de','es']){
 e.keyboardLayout.value=layout;e.keyboardLayout.onchange();
 assert.equal(run(`Lab.rows['${layout}'].every(([a,b])=>a.length===b.length)`),true);
 for(const symbol of ['@','#','{','}','[',']','\\','|','<','>'])assert.ok(run(`Lab.keyInfo(${JSON.stringify(symbol)})`),`${layout}: missing ${symbol}`);
}
e.keyboardLayout.value='de';e.keyboardLayout.onchange();assert.equal(run("Lab.keyInfo('@').base"),'q');assert.equal(run("Lab.keyInfo('z').finger"),6);
e.keyboardLayout.value='it';e.keyboardLayout.onchange();assert.equal(run("Lab.keyInfo('{').altShift"),'{');
delete data['nexur-lab-preferences-v2'];const fresh=boot();assert.equal(fresh.elements.keyboardLayout.value,'auto');assert.equal(fresh.run('Lab.currentLayout()'),'qwerty');
console.log('PASS: guided exact indentation, tabs, dedent, wrong-prefix fallback, disabled setting, memory/free indentation, excluded assisted metrics, preference persistence, locale fallback and regional coding symbols.');
run('focusMode(true)');assert.equal(run("document.body.classList.contains('focus')"),true);
e.settingsToggle.onclick();assert.equal(run("document.body.classList.contains('settings-open')"),true);
e.settingsToggle.onclick();assert.equal(run("document.body.classList.contains('settings-open')"),false);
e.previewToggle.onclick();assert.equal(run("document.body.classList.contains('preview-open')"),true);
e.previewToggle.onclick();assert.equal(run("document.body.classList.contains('preview-open')"),false);
run('focusMode(false)');assert.equal(run("document.body.classList.contains('focus')"),false);
console.log('PASS: focus exit, settings disclosure and preview toggle. Viewport dimensions require real-browser visual validation.');

const pr=boot(true), pe=pr.elements, ev=pr.run;
pe.mode.value="guided";pe.mode.onchange();
ev('Projects.open(Projects.all()[0],"html")');
pe.input.value='<article';pe.input.selectionStart=8;pe.input.events.input();
const oldAttempts=ev('attempts');
ev('Projects.open(Projects.all()[0],"css")');
assert.equal(pe.input.value,'');pe.input.value='.lesson';pe.input.events.input();
ev('Projects.open(Projects.all()[0],"html")');assert.equal(pe.input.value,'<article');assert.equal(ev('attempts'),oldAttempts);
assert.equal(ev('Projects.files().css'),'.lesson');
const projectReload=boot(true);assert.equal(projectReload.elements.input.value,'<article');
pe.mode.value='free';pe.mode.onchange();assert.equal(pe.input.value,'');
pe.mode.value='guided';pe.mode.onchange();assert.equal(pe.input.value,'<article');
pe.restart.onclick();assert.equal(pe.input.value,'');ev('Projects.open(Projects.all()[0],"css")');ev('Projects.open(Projects.all()[0],"html")');assert.equal(pe.input.value,'');
const doc=ev('Projects.executableDocument({html:"",css:"",javascript:"console.log(1)"},"testnonce")');assert.ok(doc.includes("script-src 'nonce-testnonce'"));assert.ok(doc.includes("connect-src 'none'"));assert.ok(doc.includes('postMessage'));
const escaped=ev('Projects.executableDocument('+JSON.stringify({javascript:'console.log("</script>")'})+',"testnonce")');assert.equal((escaped.match(/<\/script>/g)||[]).length,1);
pe.newProject.onclick();pe.projectName.value='My project';pe.projectHTML.value='<h1>Hi</h1>';pe.projectJS.value='console.log("Hi")';pe.saveProject.onclick();assert.equal(ev('Projects.all().length'),2);assert.equal(ev('exercise.language'),'html');
const finalBoot=boot(true);assert.equal(finalBoot.run('Projects.all().length'),2);
console.log('PASS: project tabs, drafts, reload, per-mode state, restart, custom project save, isolated runner policy and script escaping.');

const study=boot(true,true), se=study.elements, sr=study.run;
assert.equal(sr('document.body.classList.contains("home")'),true);
sr('select(STARTERS[0])');se.mode.value='memory';se.mode.onchange();
assert.equal(se.input.disabled,false);assert.equal(se.challengePanel.hidden,false);
se.input.value='let completedDays = 5;';se.input.events.input();
assert.equal(se.accuracy.textContent,'—');assert.equal(sr('done'),false);
se.reviewExample.onclick();assert.equal(se.referenceBox.hidden,false);assert.equal(se.input.value,'let completedDays = 5;');
se.hideReference.onclick();assert.equal(se.referenceBox.hidden,true);assert.equal(se.input.value,'let completedDays = 5;');
se.showHint.onclick();assert.equal(se.challengeHint.hidden,false);
se.goHome.onclick();se.continueStudy.onclick();assert.equal(se.input.value,'let completedDays = 5;');
se.mode.value='free';se.mode.onchange();se.input.value='console.log("hello")';se.input.events.input();
se.mode.value='memory';se.mode.onchange();assert.equal(se.input.value,'let completedDays = 5;');
const studyReload=boot(true,true);assert.equal(studyReload.elements.input.value,'let completedDays = 5;');
se.mode.value='free';se.mode.onchange();se.labLanguage.value='css';se.labLanguage.onchange();assert.equal(sr('exercise.language'),'css');assert.equal(se.languageBadge.textContent,'css');
se.labLanguage.value='javascript';se.labLanguage.onchange();assert.equal(sr('exercise.language'),'javascript');
se.autoPreview.checked=false;se.autoPreview.onchange();se.consoleToggle.onclick();assert.equal(sr('document.body.classList.contains("console-open")'),true);assert.equal(se.previewPanel.hidden,false);
const variableTests=sr('Learning.tasks["js-variables"].tests');
assert.equal(vm.runInNewContext('let dailyMinutes=15; let completedDays=4; completedDays++; const totalMinutes=dailyMinutes*completedDays;'+variableTests).every(Boolean),true);
assert.equal(vm.runInNewContext('let dailyMinutes=15,completedDays=4,totalMinutes=60;'+variableTests).every(Boolean),false);
const functionTests=sr('Learning.tasks["js-functions"].tests');
assert.equal(vm.runInNewContext('const progressLabel=(a,b)=>Math.round(100*a/b)+"% complete";'+functionTests).every(Boolean),true);
assert.equal(vm.runInNewContext('const progressLabel=()=>"25% complete";'+functionTests).every(Boolean),false);
const backupJSON=sr('JSON.stringify(StudyBackup.snapshot())');assert.equal(sr('StudyBackup.validate(JSON.parse('+JSON.stringify(backupJSON)+')).version'),1);
assert.throws(()=>sr('StudyBackup.validate({format:"other"})'));
assert.throws(()=>sr('StudyBackup.validate(JSON.parse('+JSON.stringify(backupJSON.replace('"sessions":{','"sessions":{"bad":{"value":22},'))+'))'));
const beforeRestore=data['nexur-learning-v1'];sr('StudyBackup.restore(JSON.parse('+JSON.stringify(backupJSON)+'))');sr('Learning.sync()');assert.equal(data['nexur-learning-v1'],beforeRestore);
console.log('PASS: home/practice, challenge consultation without loss, per-mode drafts, standalone reload, explicit lab language, console without auto-preview, JS criteria accept variants and reject wrong results, backup validation and restore guard.');

{
const personal=boot(true,true), pe=personal.elements, pr=personal.run;
pe.newExercise.onclick();
pe.customName.value='Functions from my studies';pe.customLanguage.value='javascript';pe.customCode.value='function double(n) { return n * 2; }';
pe.customInstructions.value='Create double with parameter n.\nReturn twice n.';
pe.customHints.value='Think multiplication.\nUse return.';pe.customVariation.value='Try tripling a number. Predict the output.';
pe.saveCode.onclick();
assert.equal(pr('exercise.lesson.instructions'),pe.customInstructions.value);
const personalId=pr('exercise.id');
pe.mode.value='memory';pe.mode.onchange();
assert.equal(pr('mode'),'memory');assert.match(pe.verifyChallenge.textContent,/self-review/);
pe.verifyChallenge.onclick();assert.equal(pr('done'),false);
pe.input.value='const double = n => n * 2;';pe.input.selectionStart=pe.input.value.length;pe.input.events.input();
pe.reviewExample.onclick();assert.equal(pe.input.value,'const double = n => n * 2;');
pe.verifyChallenge.onclick();assert.equal(pr('progress[key()].assessment'),'self');
pe.mode.value='free';pe.mode.onchange();assert.match(pe.freeBrief.textContent,/tripling/);assert.equal(pe.freeBrief.hidden,false);
const reloadedPersonal=boot(true,true);
assert.equal(reloadedPersonal.run('exercise.id'),personalId);
assert.match(reloadedPersonal.run('exercise.lesson.hints'),/multiplication/);
assert.match(reloadedPersonal.run('JSON.stringify(StudyBackup.snapshot())'),/tripling/);
assert.throws(()=>reloadedPersonal.run("StudyBackup.validate({...StudyBackup.snapshot(),stores:{...StudyBackup.snapshot().stores,[KEY]:{custom:[{lesson:{instructions:123}}]}}})"),/learning guide/);
pe.conceptTopic.value='Functions';pe.conceptLanguage.value='javascript';pe.conceptLevel.value='Beginner';pe.conceptLocale.value='Português';pe.conceptContext.value='coffee';
assert.equal(pr('Concepts.prepare()'),true);
for(const text of ['PHASE 1','PHASE 2','PHASE 3','REFERENCE CODE','RECONSTRUCTION INSTRUCTIONS','FREE VARIATION','self-reviewed','Português','coffee','Consult example'])assert.ok(pe.promptText.value.includes(text),text);
pe.conceptTopic.events.input();assert.equal(pe.copyPrompt.disabled,true);assert.equal(pe.promptText.value,'');
pe.conceptTopic.value=' ';assert.equal(pr('Concepts.prepare()'),false);
console.log('PASS: personal teaching guides persist, self-review is explicit, empty attempts cannot complete, variation appears in free lab, backups validate guides, prompts cover three phases and invalidate stale choices.');

}

{
 const phase=boot(true,true), el=phase.elements, r=phase.run;
 r("select(STARTERS[0])");el.mode.value='guided';el.mode.onchange();
 el.input.value='const daily';el.input.selectionStart=11;el.input.events.input();
 assert.equal(el.advancePhase.disabled,true);el.advancePhase.onclick();assert.equal(r('mode'),'guided');
 el.input.value=r('exercise.code');el.input.selectionStart=el.input.value.length;el.input.events.input();assert.equal(el.advancePhase.disabled,false);el.advancePhase.onclick();assert.equal(r('mode'),'memory');
 assert.equal(el.advancePhase.disabled,true);el.advancePhase.onclick();assert.equal(r('mode'),'memory');r('complete()');assert.equal(el.advancePhase.disabled,false);
 el.advancePhase.onclick();assert.equal(r('mode'),'free');assert.equal(el.advancePhase.hidden,true);
 el.mode.value='guided';el.mode.onchange();assert.equal(el.input.value,r('exercise.code'));
 r("select({id:'no-brief',name:'Plain',language:'text',code:'abc'})");
 assert.equal(el.advancePhase.textContent,'Next: free lab');el.input.value='abc';el.input.events.input();el.advancePhase.onclick();assert.equal(r('mode'),'free');
 assert.equal(r("Projects.formatConsoleEntry('log','15')"),'15');
 assert.equal(r("Projects.formatConsoleEntry('warn','Check input')"),'Warning: Check input');
 assert.equal(r("Projects.formatConsoleEntry('error','Oops')"),'Error: Oops');
 console.log('PASS: next-phase navigation preserves drafts, optional repetition target, missing-brief fallback, clean logs and labeled warnings/errors.');
}

{
 const s=boot(true,true);
 s.elements.settingsToggle.onclick();
 s.run("document.events.pointerdown({target:{closest:()=>true}})");
 assert.equal(s.run("document.body.classList.contains('settings-open')"),true);
 s.run("document.events.pointerdown({target:{closest:()=>null}})");
 assert.equal(s.run("document.body.classList.contains('settings-open')"),false);
 console.log('PASS: settings stay open for inside interactions and close on outside pointer press.');
}

{
 const brief=boot(true,true), e=brief.elements,r=brief.run;
 r('select(STARTERS[0])');e.mode.value='memory';e.mode.onchange();
 e.input.value='my attempt';e.input.selectionStart=4;
 assert.equal(e.briefContent.hidden,false);
 e.toggleBrief.onclick();assert.equal(e.briefContent.hidden,true);
 assert.equal(e.input.value,'my attempt');assert.equal(e.input.selectionStart,4);
 e.toggleBrief.onclick();assert.equal(e.briefContent.hidden,false);
 assert.equal(e.input.value,'my attempt');
 console.log('PASS: challenge instructions collapse and reopen without changing code or cursor.');
}

{
 const touch=boot(true,true), e=touch.elements,r=touch.run;
 r("select({id:'touch-test',name:'Touch',language:'javascript',code:'A!b'})");e.mode.value='guided';e.mode.onchange();
 r("TouchKeyboard.press({base:'ShiftLeft'});TouchKeyboard.press({base:'a',shift:'A'})");
 assert.equal(e.input.value,'A');assert.equal(e.input.inputMode,'none');
 r("TouchKeyboard.press({base:'ShiftLeft'});TouchKeyboard.press({base:'1',shift:'!'})");assert.equal(e.input.value,'A!');
 r("TouchKeyboard.press({base:'x',shift:'X'});TouchKeyboard.press({base:'Backspace'})");assert.equal(e.input.value,'A!');
 r("TouchKeyboard.press({base:'b',shift:'B'})");assert.equal(r('done'),true);
 r("TouchKeyboard.press({base:'x',shift:'X'})");assert.equal(e.input.value,'A!b');
 e.mode.value='free';e.mode.onchange();
 r("TouchKeyboard.press({base:'CapsLock'});TouchKeyboard.press({base:'a',shift:'A'});TouchKeyboard.press({base:'b',shift:'B'})");
 assert.equal(e.input.value,'AB');
 r("TouchKeyboard.enable(false)");assert.equal(e.input.inputMode,'text');
 console.log('PASS: touch keyboard shifts, symbols, caps lock, backspace, completion, locked rounds and native keyboard toggle.');
}
