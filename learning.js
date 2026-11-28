'use strict';
var Learning = (()=>{
 const storageKey='nexur-learning-v1';
 let saved={};try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
 let sessions=saved.sessions&&typeof saved.sessions==='object'?saved.sessions:{};
 let suspended=false,support=false,worker=null,checkVersion=0;
 const tasks={
 'js-variables':{steps:['Create dailyMinutes with value 15.','Create completedDays with value 4 and increase it by one.','Calculate totalMinutes by multiplying dailyMinutes and completedDays.'],hint:'Use let for a value that changes. Multiply with *. The final completedDays value should be 5.',tests:'[dailyMinutes === 15, completedDays === 5, totalMinutes === dailyMinutes * completedDays && totalMinutes === 75]',criteria:['dailyMinutes is 15','completedDays finishes at 5','totalMinutes is 75 (15 × 5)']},
 'js-functions':{steps:['Create a function named progressLabel that accepts completed and target.','Return the rounded percentage followed by %. Example: progressLabel(5, 20) returns "25% complete".','Make it work for different inputs, not just the example.'],hint:'Divide completed by target, multiply by 100, then use Math.round. Return a string ending in % complete.',tests:'[typeof progressLabel === "function", progressLabel(5,20) === "25% complete", progressLabel(1,3) === "33% complete" && progressLabel(0,10) === "0% complete" && progressLabel(7,7) === "100% complete"]',criteria:['progressLabel is a function','5 of 20 returns 25% complete','Other inputs return the expected rounded percentages']},
 'html-card':{steps:['Create an article with class lesson.','Inside it, add an h2 containing Practice with purpose.','Add a non-empty paragraph and a button with type button and text Start learning.'],hint:'Use <article class="lesson"> as the container. Nest the heading, paragraph and button inside it.',criteria:['article.lesson exists','The heading has the requested text','A paragraph and the requested button are inside the article']},
 'css-card':{steps:['Style .lesson with display: grid, gap: 16px and padding: 24px.','Give it background #191c21 and border-radius 12px.','Set the color of .lesson h2 to #b8e986.'],hint:'Write one rule for .lesson and another for .lesson h2. Each declaration ends with a semicolon.',criteria:['Grid, gap and padding are set','Background and rounded corners are set','The heading color is set']}
 };
 function task(){if(tasks[exercise.id])return tasks[exercise.id];const l=exercise.lesson;if(typeof l?.instructions==='string'&&l.instructions.trim())return {manual:true,steps:l.instructions.split(/\n/).filter(x=>x.trim()),hint:typeof l.hints==='string'?l.hints:'No hints provided.'};}
 function save(){try{localStorage.setItem(storageKey,JSON.stringify({sessions,guide:!document.body.classList.contains('guide-hidden')}));}catch{$('status').textContent='Storage is full or unavailable. Export your studies to keep a copy.';}}
 function sync(){updateAdvance();if(typeof StudyBackup!=='undefined'&&StudyBackup.restoring)return;if(suspended||Projects.files())return;const snapshot={lesson:JSON.stringify(exercise.lesson||{}),reference:exercise.code,value:input.value,cursor:input.selectionStart,attempts,mistakes,assisted,done,seconds:elapsed(),support};sessions[key()]=snapshot;save();}
 function beforeSelect(){sync();suspended=true;cancelCheck();}
 function afterSelect(){
  if(mode==='memory'&&!task()){mode='guided';$('mode').value=mode;reset();Projects.afterSelect();}
  const d=Projects.files()?null:sessions[key()];if(d&&d.reference===exercise.code&&(d.lesson||'{}')===JSON.stringify(exercise.lesson||{})&&typeof d.value==='string'){input.value=previousValue=d.value;attempts=d.attempts||0;mistakes=d.mistakes||0;assisted=Array.isArray(d.assisted)?d.assisted:[];done=!!d.done;support=!!d.support;started=d.seconds?performance.now()-d.seconds*1000:null;stopped=done?performance.now():null;input.selectionStart=input.selectionEnd=Math.min(d.cursor||0,input.value.length);}
  memoryReady=true;input.disabled=done;suspended=false;configure();render();updateStats();updateReps();persist();enter();
 }
 function cancelCheck(){checkVersion++;if(worker){worker.terminate();worker=null;}if($('verifyChallenge'))$('verifyChallenge').disabled=false;}
 function resetChallenge(){setBrief(false);cancelCheck();support=false;$('challengeResult').textContent='';$('challengeHint').hidden=true;configure();}
 function updateAdvance(){ $('advancePhase').disabled=!done; $('advancePhase').title=done?'Continue to the next phase':'Complete the current round or challenge to continue'; }
 function setBrief(collapsed){$('briefContent').hidden=collapsed;$('toggleBrief').textContent=collapsed?'Show instructions':'Hide instructions';$('toggleBrief').setAttribute('aria-expanded',String(!collapsed));}
 $('toggleBrief').onclick=()=>setBrief(!$('briefContent').hidden);
 function configure(){
  updateAdvance();
  $('advancePhase').hidden=mode==='free';$('advancePhase').textContent=mode==='guided'&&task()?'Next: challenge':'Next: free lab';
  $('exerciseTitle').textContent=exercise.name;$('languageBadge').textContent=exercise.language;
  const t=task();const option=$('mode').querySelector?.('option[value="memory"]');if(option)option.disabled=!t;
  $('challengePanel').hidden=mode!=='memory';$('referenceBox').hidden=true;$('challengeSteps').replaceChildren();
  if(t)t.steps.forEach(text=>{const li=document.createElement('li');li.textContent=text;$('challengeSteps').append(li);});
  $('verifyChallenge').textContent=t?.manual?'I completed these steps · self-review':'Check solution';$('verifyChallenge').disabled=done;$('next').hidden=!done;$('finishFree').hidden=mode!=='free'||done;
  $('progressLabel').textContent=mode==='free'?'sessions ended':mode==='memory'?'challenges completed':'completed repetitions';
  $('labLanguageLabel').hidden=mode!=='free';$('labLanguage').value=exercise.language;$('labLanguage').disabled=!!Projects.files();
  $('hint').textContent=mode==='memory'?'Follow the brief. Formatting can differ. Checks verify the listed results, not every implementation step.':mode==='free'?'Explore freely. End session saves your work; it does not grade correctness.':t?'Follow the reference. Try the step-by-step challenge when ready.':'Follow the reference. This exercise has no prepared challenge checks.';
  $('freeBrief').hidden=mode!=='free'||!exercise.lesson?.variation;$('freeBrief').textContent=exercise.lesson?.variation||'';if(t?.manual&&mode==='memory'){$('hint').textContent='Reconstruct using the instructions. Consult the example or hints when needed. Completion is self-assessed.';$('challengeResult').textContent='Personal exercise · no automatic checks. Review each step and your output before marking complete.';}
  $('resumeLabel').textContent='Selected: '+exercise.name+' · '+exercise.language.toUpperCase();
 }
 function enter(){document.body.classList.remove('home');focusMode(true);$('continueStudy').textContent='Continue practice';}
 function home(){sync();Projects.sync();focusMode(false);document.body.classList.add('home');$('resumeLabel').textContent='Continue: '+exercise.name;window.scrollTo?.(0,0);}
 $('advancePhase').onclick=()=>{if(mode==='free'||!done)return;$('mode').value=mode==='guided'&&task()?'memory':'free';$('mode').onchange();};
 $('goHome').onclick=home;$('continueStudy').onclick=()=>{enter();focusMode(true);};
 $('openLab').onclick=()=>{$('mode').value='free';$('mode').onchange();focusMode(true);};
 $('guideToggle').onclick=()=>{const hidden=document.body.classList.toggle('guide-hidden');$('guideToggle').setAttribute('aria-pressed',String(!hidden));save();};
 document.body.classList.toggle('guide-hidden',saved.guide===false);$('guideToggle').setAttribute('aria-pressed',String(saved.guide!==false));
 $('reviewExample').onclick=()=>{support=true;$('referenceBox').hidden=!$('referenceBox').hidden;sync();};
 $('hideReference').onclick=()=>{$('referenceBox').hidden=true;memoryReady=true;input.disabled=done;input.focus();};
 $('showHint').onclick=()=>{support=true;$('challengeHint').textContent=task()?.hint||'';$('challengeHint').hidden=false;sync();};
 function staticChecks(code,language){
  if(language==='html'){const doc=new DOMParser().parseFromString(code,'text/html'),article=doc.querySelector('article.lesson');return [!!article,article?.querySelector('h2')?.textContent.trim()==='Practice with purpose',!!article?.querySelector('p')?.textContent.trim()&&article?.querySelector('button[type="button"]')?.textContent.trim()==='Start learning'];}
  const sheet=new CSSStyleSheet();sheet.replaceSync(code);const styles={};for(const rule of sheet.cssRules){if(rule.selectorText){styles[rule.selectorText]??={};for(const prop of ['display','gap','padding','background','background-color','border-radius','color']){const value=rule.style.getPropertyValue(prop).trim();if(value)styles[rule.selectorText][prop]=value;}}}
  const a=styles['.lesson']||{},b=styles['.lesson h2']||{};return [a.display==='grid'&&a.gap==='16px'&&a.padding==='24px',/^(#191c21|rgb\(25, 28, 33\))$/.test(a['background-color']||a.background||'')&&a['border-radius']==='12px',/^(#b8e986|rgb\(184, 233, 134\))$/.test(b.color||'')];
 }
 function showResults(results,error){const t=task();$('verifyChallenge').disabled=false;if(error){$('challengeResult').textContent='Not checked: '+error;return;}
  const passed=results.length===t.criteria.length&&results.every(x=>x===true);$('challengeResult').textContent=t.criteria.map((text,i)=>(results[i]?'✓ ':'○ ')+text).join('\n');
  if(passed){complete();progress[key()].withSupport=support;persist();$('status').textContent=support?'Challenge completed with support.':'Challenge completed independently.';$('challengeResult').textContent+='\n'+$('status').textContent;$('verifyChallenge').disabled=true;sync();}
 }
 function verify(){if(done||!task())return;if(task().manual){if(!input.value.trim()){$('challengeResult').textContent='Write your attempt before completing your self-review.';return;}complete();progress[key()].assessment='self';progress[key()].withSupport=support;persist();$('challengeResult').textContent='Completed by self-review. CodeFluency has not verified correctness.';$('status').textContent=$('challengeResult').textContent;sync();return;}cancelCheck();const version=checkVersion,t=task(),code=input.value;$('challengeResult').textContent='Checking…';
  if(exercise.language!=='javascript'){try{showResults(staticChecks(code,exercise.language));}catch(e){showResults([],e.message);}return;}
  // A disposable worker keeps exercise code outside the application and can be terminated.
  const payload='"use strict"; try {\n'+code+'\n;postMessage({results:'+t.tests+'});} catch(e){postMessage({error:e.name+": "+e.message});}';
  const url=URL.createObjectURL(new Blob([payload],{type:'text/javascript'}));
  try{worker=new Worker(url);$('verifyChallenge').disabled=true;worker.onmessage=e=>{if(version!==checkVersion)return;cancelCheck();showResults(Array.isArray(e.data.results)?e.data.results:[],e.data.error);};worker.onerror=e=>{if(version!==checkVersion)return;cancelCheck();showResults([],e.message||'JavaScript error');};setTimeout(()=>{if(version===checkVersion&&worker){cancelCheck();showResults([],'Time limit reached. Check for a loop that does not end.');}},1500);}catch(e){showResults([],'Automatic JavaScript checks are unavailable in this browser. '+e.message);}finally{URL.revokeObjectURL(url);}
 }
 $('verifyChallenge').onclick=verify;
 input.addEventListener('input',()=>{cancelCheck();if(mode==='memory')$('challengeResult').textContent='Code changed. Check the solution when ready.';});
 const finish=$('finishFree').onclick;$('finishFree').onclick=()=>{finish();if(done){$('status').textContent='Session saved. No correctness grade was assigned.';sync();}};
 $('labLanguage').onchange=()=>{if(Projects.files())return;const language=$('labLanguage').value;const current=input.value;beforeSelect();exercise={...exercise,id:'free-lab-'+language,name:'Free lab · '+language,language,code:''};tokens=[];reset();afterSelect();if(!input.value&&current){input.value=current;previousValue=current;render();} $('exerciseTitle').textContent=exercise.name;$('languageBadge').textContent=language;persist();};
 const oldFocus=$('focus').onclick;$('focus').onclick=()=>{document.body.classList.remove('home');oldFocus();};const oldFull=$('fullscreen').onclick;$('fullscreen').onclick=()=>{document.body.classList.remove('home');oldFull();};
 const oldNew=$('newExercise').onclick;$('newExercise').onclick=()=>{home();oldNew();$('customPanel').scrollIntoView?.({block:'start'});};
 const oldProject=$('newProject').onclick;$('newProject').onclick=()=>{home();oldProject();};
 window.addEventListener('pagehide',sync);
 return {sync,beforeSelect,afterSelect,resetChallenge,enter,home,tasks,staticChecks,cancelCheck};
})();
Learning.resetChallenge();
// Restore standalone work too; project restoration remains backward compatible.
if(stored.selected?.startsWith('free-lab-')){const lang=stored.selected.slice(9);if(['html','css','javascript','text'].includes(lang)){exercise={id:stored.selected,name:'Free lab · '+lang,language:lang,code:''};tokens=[];}}
Learning.afterSelect();Learning.home();

// Result, console and finger guide are independently visible.
function setStudyPanels(){if(typeof matchMedia==='function'&&matchMedia('(max-width: 760px)').matches&&(document.body.classList.contains('result-open')||document.body.classList.contains('console-open')))input.blur();const result=document.body.classList.contains('result-open'),consoleOpen=document.body.classList.contains('console-open');document.body.classList.toggle('preview-open',result||consoleOpen);$('previewToggle').setAttribute('aria-pressed',String(result));$('previewToggle').textContent=result?'Hide result':'Result';$('consoleToggle').setAttribute('aria-pressed',String(consoleOpen));}
$('previewToggle').onclick=()=>{document.body.classList.toggle('result-open');setStudyPanels();};
$('consoleToggle').onclick=()=>{document.body.classList.toggle('console-open');setStudyPanels();};
setStudyPanels();

var StudyBackup=(()=>{
 let restoring=false;
 const keys=[KEY,'nexur-projects-v1','nexur-lab-preferences-v2','nexur-learning-v1'];
 const record=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function validate(data){
  if(!record(data)||data.format!=='nexur-studies'||data.version!==1||!record(data.stores)||!keys.every(k=>record(data.stores[k])))throw Error('This is not a supported CodeFluency backup.');
  function walk(x,depth=0){if(depth>15)throw Error('Backup nesting is too deep.');if(typeof x==='number'&&!Number.isFinite(x))throw Error('Invalid number.');if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Invalid backup field.');walk(v,depth+1);}}walk(data);
  const c=data.stores[KEY],p=data.stores[keys[1]],l=data.stores[keys[3]];
  if(Array.isArray(c.custom)&&c.custom.some(x=>x?.lesson!==undefined&&(!record(x.lesson)||['instructions','hints','variation'].some(k=>x.lesson[k]!==undefined&&(typeof x.lesson[k]!=='string'||x.lesson[k].length>6000)))))throw Error('Invalid exercise learning guide.');
  if(c.custom!==undefined&&(!Array.isArray(c.custom)||c.custom.length>500||!c.custom.every(x=>record(x)&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.code==='string'&&x.code.length<=20000&&['html','css','javascript','text'].includes(x.language))))throw Error('Invalid custom exercises.');
  if(p.items!==undefined&&(!Array.isArray(p.items)||p.items.length>500||!p.items.every(x=>record(x)&&typeof x.id==='string'&&typeof x.name==='string'&&record(x.files)&&Object.entries(x.files).every(([k,v])=>['html','css','javascript'].includes(k)&&typeof v==='string'&&v.length<=20000)&&Object.values(x.files).some(Boolean))))throw Error('Invalid projects.');
  for(const drafts of [p.drafts,l.sessions])if(drafts!==undefined){if(!record(drafts)||Object.keys(drafts).length>10000)throw Error('Invalid drafts.');for(const d of Object.values(drafts)){if(!record(d)||typeof d.value!=='string'||d.value.length>40000)throw Error('Invalid draft text.');for(const field of ['attempts','mistakes','seconds','cursor'])if(d[field]!==undefined&&(typeof d[field]!=='number'||!Number.isFinite(d[field])||d[field]<0))throw Error('Invalid draft statistics.');if(d.assisted!==undefined&&(!Array.isArray(d.assisted)||d.assisted.length>40000||d.assisted.some(v=>typeof v!=='boolean')))throw Error('Invalid assisted typing data.');}}
  if(c.progress!==undefined&&(!record(c.progress)||Object.values(c.progress).some(v=>!record(v)||typeof v.completed!=='number'||!Number.isFinite(v.completed)||v.completed<0)))throw Error('Invalid progress.');
  return data;
 }
 function snapshot(){Learning.sync();Projects.sync();persist();return {format:'nexur-studies',version:1,exportedAt:new Date().toISOString(),stores:Object.fromEntries(keys.map(k=>[k,JSON.parse(localStorage.getItem(k)||'{}')]))};}
 function restore(data){validate(data);const previous=keys.map(k=>localStorage.getItem(k));try{for(const k of keys)localStorage.setItem(k,JSON.stringify(data.stores[k]));}catch(e){keys.forEach((k,i)=>{try{if(previous[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,previous[i]);}catch{}});throw e;}restoring=true;}
 $('exportStudy').onclick=()=>{try{const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='codefluency-studies-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('backupStatus').textContent='Backup downloaded. Keep this file somewhere safe.';}catch(e){$('backupStatus').textContent='Export failed: '+e.message;}};
 $('importStudy').onchange=async()=>{const file=$('importStudy').files?.[0];if(!file)return;try{if(file.size>8000000)throw Error('Backup is larger than 8 MB.');const data=validate(JSON.parse(await file.text()));const c=data.stores[KEY].custom?.length||0,p=data.stores[keys[1]].items?.length||0;if(!confirm('Import '+c+' exercises and '+p+' projects? This replaces the studies saved in this browser. Export your current studies first if needed.'))return;restore(data);location.reload();}catch(e){$('backupStatus').textContent='Import cancelled: '+e.message;}finally{$('importStudy').value='';}};
 return {validate,snapshot,restore,get restoring(){return restoring;}};
})();

$('refreshResult').onclick=()=>{Projects.stop();$('consoleOutput').textContent='Result refreshed. Run JavaScript again to apply interactions.';};
{const runScript=$('runJS').onclick;$('runJS').onclick=()=>{runScript();setStudyPanels();};}
