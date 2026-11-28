'use strict';
var TouchKeyboard=(()=>{
 let enabled=false,shift=false,caps=false,alt=false;
 function paint(){for(const k of Lab.keys()){const active=k.base.startsWith('Shift')?shift:k.base==='CapsLock'?caps:k.base==='AltGraph'?alt:false;k.node.classList.toggle('modifier-active',active);if(['CapsLock','AltGraph','ShiftLeft','ShiftRight'].includes(k.base))k.node.setAttribute('aria-pressed',String(active));}}
 function enable(value){enabled=value;input.inputMode=value?'none':'text';document.body.classList.toggle('touch-typing',value);$('touchToggle').textContent=value?'Use phone keyboard':'Use on-screen keyboard';$('touchToggle').setAttribute('aria-pressed',String(value));shift=alt=caps=false;paint();}
 function press(k){
  if(!enabled)enable(true);
  if(input.disabled||done)return;
  if(k.base.startsWith('Shift')){shift=!shift;paint();return;}
  if(k.base==='CapsLock'){caps=!caps;paint();return;}
  if(k.base==='AltGraph'){alt=!alt;paint();return;}
  input.focus({preventScroll:true});
  let start=input.selectionStart,end=input.selectionEnd;
  if(k.base==='Backspace'){
   if(start===end&&start>0)start-=Array.from(input.value.slice(0,start)).pop().length;
   input.setRangeText('',start,end,'end');onInput();
  }else if(k.base==='\n'||k.base==='\t'){
   const event=new KeyboardEvent('keydown',{key:k.base==='\n'?'Enter':'Tab',bubbles:true,cancelable:true});
   input.dispatchEvent(event);
   if(!event.defaultPrevented){input.setRangeText(k.base,start,end,'end');onInput();}
   input.dispatchEvent(new KeyboardEvent('keyup',{key:event.key,bubbles:true}));
  }else{
   const letter=/^[a-zA-Z]$/.test(k.base);
   const value=alt?(shift&&k.altShift?k.altShift:k.alt):((letter?shift!==caps:shift)?k.shift:k.base);
   if(value){input.setRangeText(value,start,end,'end');onInput();}
  }
  shift=alt=false;paint();render();
 }
 $('touchToggle').onclick=()=>enable(!enabled);
 if(typeof matchMedia==='function')enable(matchMedia('(pointer: coarse)').matches);
 return {press,enable};
})();

$('keySize').onclick=()=>{const compact=document.body.classList.toggle('compact-keys');$('keySize').textContent=compact?'Larger keys':'Compact keys';$('keySize').setAttribute('aria-pressed',String(!compact));};
$('backToCode').onclick=()=>{document.body.classList.remove('result-open','console-open');setStudyPanels();};
