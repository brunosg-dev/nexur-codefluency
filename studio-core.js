'use strict';
var StudioCore = (() => {
 const pathOK = path => typeof path === 'string' && path.length <= 160 && !path.startsWith('/') && path.split('/').every(p => /^[a-zA-Z0-9_-][a-zA-Z0-9_. -]*$/.test(p) && !['.','..','__proto__','constructor','prototype'].includes(p));
 function validate(p) {
  if (!p || typeof p !== 'object' || typeof p.name !== 'string' || !p.name.trim() || p.name.length > 100) throw Error('Give the project a name (up to 100 characters).');
  if (!Array.isArray(p.files) || !p.files.length || p.files.length > 60) throw Error('Use between 1 and 60 files.');
  const names = new Set();
  for (const f of p.files) { if (!f || !pathOK(f.path) || names.has(f.path.toLowerCase()) || typeof f.code !== 'string' || f.code.length > 100000) throw Error('Invalid or duplicate file path, or file larger than 100,000 characters.'); names.add(f.path.toLowerCase()); }
  if (p.files.reduce((n,f)=>n+f.code.length,0) > 1500000) throw Error('Project code exceeds 1.5 MB.');
  if (!p.files.some(f=>f.path===p.entry)) throw Error('Choose an existing entry file.');
  if (!['web','console'].includes(p.runtime)) throw Error('Choose web preview or JavaScript console.');
  if (p.runtime==='web'&&!/\.html?$/i.test(p.entry) || p.runtime==='console'&&!/\.js$/i.test(p.entry)) throw Error('The entry file must match the chosen runtime (.html or .js).');
  if (!Array.isArray(p.steps) || p.steps.length > 30) throw Error('Use at most 30 guide steps.');
  for (const s of p.steps) { if (!s || typeof s.title !== 'string' || !s.title.trim()) throw Error('Every step needs a title.'); for (const k of ['title','goal','why','question','task','test','reflection','example']) if(s[k]!==undefined&&(typeof s[k]!=='string'||s[k].length>6000)) throw Error('Invalid guide text.'); if(s.hints!==undefined&&(!Array.isArray(s.hints)||s.hints.length>5||s.hints.some(h=>typeof h!=='string'||h.length>3000))) throw Error('Use up to five text hints per step.'); }
  return p;
 }
 function resolve(from, ref) {
  if (/^(?:[a-z]+:|\/\/|\/|#)/i.test(ref)) throw Error('Only relative project paths are supported: '+ref);
  const parts=from.split('/').slice(0,-1);
  for(const part of ref.split(/[?#]/)[0].split('/')) {if(part==='.'||!part)continue;if(part==='..'){if(!parts.length)throw Error('Path leaves the project: '+ref);parts.pop();}else parts.push(part);}
  const path=parts.join('/'); if(!pathOK(path))throw Error('Invalid linked path: '+ref);return path;
 }
 // Uncompressed ZIP with UTF-8 names; files remain usable in any ordinary editor.
 function zip(files) {
  const encoder=new TextEncoder(), chunks=[], central=[]; let offset=0;
  const crc=bytes=>{let c=0xffffffff;for(const byte of bytes){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
  for(const f of files){if(!pathOK(f.path))throw Error('Invalid export path.');const name=encoder.encode(f.path),data=encoder.encode(f.code),sum=crc(data);const local=new Uint8Array(30+name.length),v=new DataView(local.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);local.set(name,30);chunks.push(local,data);const entry=new Uint8Array(46+name.length),e=new DataView(entry.buffer);e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint32(16,sum,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,name.length,true);e.setUint32(42,offset,true);entry.set(name,46);central.push(entry);offset+=local.length+data.length;}
  const size=central.reduce((n,c)=>n+c.length,0),end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/zip'});
 }
 return {pathOK,validate,resolve,zip};
})();
if(typeof module!=='undefined')module.exports=StudioCore;
