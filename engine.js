export const RULES={font:'Times New Roman',title:16,heading:14,subheading:12,body:12,line:360,top:1440,bottom:1440,left:1440,right:1080,indent:720,width:11906,height:16838};
const clean=s=>s.replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim();
const chapter=/^chapter\s+(?:[0-9]+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i;
const caption=/^(?:table|figure|chart|fig\.)\s+\d+(?:[.:-]\d+)*\s*[:.\-–]?\s+\S/i;
const headingWords=/^(?:introduction|definition|meaning|background(?: of the study)?|objectives?(?: of (?:the )?study)?|scope(?: of (?:the )?study)?|need for (?:the )?study|importance|limitations?(?: of (?:the )?study)?|research (?:design|methodology)|methodology|sources? of data|data analysis|data interpretation|review of literature|literature review|findings|suggestions|recommendations|conclusion|references|bibliography|appendix|acknowledg?ements?|abstract|summary|results(?: and discussion)?|discussion|company profile|theoretical framework|statement of the problem|hypotheses?|sampling (?:method|design)|primary data|secondary data)(?:\s*[:.]?)$/i;
const sentenceEnd=/[.!?;।]$/;
function words(t){return t.trim().split(/\s+/).filter(Boolean).length}
function isUpper(t){const letters=t.match(/\p{L}/gu)||[];return letters.length>2&&t===t.toUpperCase()&&t!==t.toLowerCase();}
function headingLike(t){return t.length<=115&&words(t)<=14&&!sentenceEnd.test(t)&&!/^\d+(?:[.,]\d+)?$/.test(t);}
function titleCase(t){const a=t.replace(/^[\d.]+\s+/,'').split(/\s+/);return a.length>1&&a.filter(w=>/^\p{Lu}/u.test(w)||/^(of|the|and|in|for|to|on|a|an|with|by)$/i.test(w)).length/a.length>=.83;}
export function classify(blocks){
 let seen=false, afterChapter=false, haveHeading=false;
 return blocks.map((b,i)=>{
  if(b.type==='table'||b.type==='image'){afterChapter=false;return b;}
  const t=clean(b.text||'');if(!t)return null;
  let type='body',mark=b.hint||'';
  const ch=chapter.test(t)&&headingLike(t), next=blocks[i+1], nextText=next?.text||'';
  if(ch){type='title';afterChapter=true;haveHeading=false;}
  else if(afterChapter&&headingLike(t)&&!caption.test(t)&&!['list','body'].includes(mark)&&(isUpper(t)||headingWords.test(t)||titleCase(t)||['title','heading','subheading'].includes(mark))){type='title';afterChapter=false;}
  else {
   afterChapter=false;
   if(mark==='list'||/^(?:[•●▪◦]|[-+*])\s+/.test(t))type='list';
   else if(caption.test(t)||mark==='caption')type='caption';
   else if(mark==='title')type='title';
   else if(mark==='subheading'||/^\d+\.\d+(?:\.\d+)*[.)]?\s+\S/.test(t)&&headingLike(t))type='subheading';
   else if(!seen&&mark==='heading')type='title';
   else if(mark==='heading'||/^\d+[.)]\s+\S/.test(t)&&headingLike(t)&&!sentenceEnd.test(t))type='heading';
   else if(/^\d+[.)]\s+/.test(t))type='list';
   else if(!seen&&headingLike(t)&&(isUpper(t)||headingWords.test(t)||titleCase(t)||b.bold||next?.hint==='heading'||(words(t)<=8&&words(nextText)>=12)))type='title';
   else if(headingWords.test(t)||headingLike(t)&&isUpper(t))type='heading';
   else if(headingLike(t)&&(b.bold||titleCase(t)||(/:$/.test(t)&&words(t)<=8))&&(next?.type==='table'||words(nextText)>=8||next?.hint==='list'))type=haveHeading?'subheading':'heading';
   else if(mark==='body')type='body';
  }
  if(type==='heading')haveHeading=true;
  const pageBreak=type==='title'&&ch&&seen;
  seen=true;return {...b,text:t,type,pageBreak};
 }).filter(Boolean);
}
function parsePipe(line){return line.trim().replace(/^\|/,'').replace(/\|$/,'').split(/(?<!\\)\|/).map(v=>clean(v.replace(/\\\|/g,'|')));}
const separator=r=>r.length>1&&r.every(x=>/^:?-{2,}:?$/.test(x));
export function parseText(raw){
 const lines=raw.replace(/\r\n?/g,'\n').split('\n');const blocks=[];
 for(let i=0;i<lines.length;i++){
  const orig=lines[i],line=orig.trim();if(!line||/^[-*_]{3,}$/.test(line)||/^```/.test(line))continue;
  if((line.match(/(?<!\\)\|/g)||[]).length>=2&&i+1<lines.length&&lines[i+1].includes('|')){
   const rows=[];while(i<lines.length&&(lines[i].match(/(?<!\\)\|/g)||[]).length>=2){const r=parsePipe(lines[i]);if(!separator(r))rows.push(r.map(text=>({text})));i++;}i--;if(rows.length)blocks.push({type:'table',rows});continue;
  }
  if(orig.includes('\t')&&lines[i+1]?.includes('\t')){
   const rows=[];while(i<lines.length&&lines[i].includes('\t')){rows.push(lines[i].split('\t').map(text=>({text:clean(text)})));i++;}i--;blocks.push({type:'table',rows});continue;
  }
  const m=line.match(/^(#{1,6})\s+(.+?)\s*#*$/),bold=/^(?:\*\*|__)(.+)(?:\*\*|__)$/.exec(line);
  let text=m?m[2]:bold?bold[1]:line;
  text=text.replace(/\*\*([^*]+)\*\*/g,'$1').replace(/__([^_]+)__/g,'$1');
  const hint=m?(m[1].length===1?'title':m[1].length===2?'heading':'subheading'):'';
  blocks.push({text,hint,bold:!!bold});
 }
 return classify(blocks);
}
// Browser-native ZIP reader (DOCX only, bounded expansion, no filesystem or network).
async function unzip(data){
 const bytes=new Uint8Array(data),v=new DataView(data);let end=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){end=i;break;}
 if(end<0)throw Error('This is not a readable Word (.docx) file.');
 const count=v.getUint16(end+10,true),entries=new Map();let pos=v.getUint32(end+16,true),total=0;
 if(count>10000)throw Error('Word file contains too many parts.');
 for(let i=0;i<count;i++){
  if(pos+46>bytes.length||v.getUint32(pos,true)!==0x02014b50)throw Error('Invalid Word package.');
  const flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),packed=v.getUint32(pos+20,true),size=v.getUint32(pos+24,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),offset=v.getUint32(pos+42,true);
  const name=new TextDecoder().decode(bytes.subarray(pos+46,pos+46+nl));pos+=46+nl+el+cl;total+=size;
  if(total>100*1024*1024||size>40*1024*1024)throw Error('Word file expands beyond the safe size limit.');
  if(flags&1)throw Error('Encrypted Word files are not supported.');
  entries.set(name,{method,packed,size,offset});
 }
 return async name=>{
  const e=entries.get(name);if(!e)return null;const o=e.offset;
  if(o+30>bytes.length||v.getUint32(o,true)!==0x04034b50)throw Error('Invalid Word file part.');
  const start=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true);if(start+e.packed>bytes.length)throw Error('Truncated Word file.');
  const b=bytes.slice(start,start+e.packed);if(e.method===0)return b;
  if(e.method!==8)throw Error('Unsupported Word compression.');
  const reader=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let n=0;const parts=[];
  try{while(true){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>e.size||n>40*1024*1024)throw Error('Invalid compressed Word part.');parts.push(r.value);}}finally{await reader.cancel().catch(()=>{});}
  const out=new Uint8Array(n);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;
 };
}
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const children=(x,n)=>[...(x?.children||[])].filter(e=>e.localName===n);
const child=(x,n)=>children(x,n)[0];
const all=(x,n)=>[...(x?.getElementsByTagNameNS('*',n)||[])];
const attr=(x,n)=>x?.getAttributeNS(W,n)||x?.getAttribute(n)||'';
const xml=b=>{if(!b)return null;let x=new DOMParser().parseFromString(new TextDecoder().decode(b),'application/xml');if(x.querySelector('parsererror'))throw Error('Invalid Word XML.');return x;};
function pText(p){let result='';for(const e of all(p,'t'))if(e.namespaceURI===W)result+=e.textContent;return result;}
function getText(p){let result='';function walk(n){if(n.namespaceURI===W){if(n.localName==='t'){result+=n.textContent;return;}if(n.localName==='tab'){result+=' ';return;}if(n.localName==='br'){result+='\n';return;}if(['del','instrText','drawing','pict'].includes(n.localName))return;}for(const c of n.children||[])walk(c);}walk(p);return result;}
export async function parseWord(buffer){
 const read=await unzip(buffer),doc=xml(await read('word/document.xml'));if(!doc)throw Error('Word document content not found.');
 const styleDoc=xml(await read('word/styles.xml')),numDoc=xml(await read('word/numbering.xml')),rels=xml(await read('word/_rels/document.xml.rels'));
 const styles=new Map(all(styleDoc,'style').map(s=>[attr(s,'styleId'),s]));
 const abstract=new Map(all(numDoc,'abstractNum').map(n=>[attr(n,'abstractNumId'),n])),nums=new Map(all(numDoc,'num').map(n=>[attr(n,'numId'),n]));const counters=new Map();
 const relation=new Map(all(rels,'Relationship').map(x=>[x.getAttribute('Id'),x]));
 const blocks=[],warnings=new Set();
 function properties(p){
  const pp=child(p,'pPr'),style=styles.get(attr(child(pp,'pStyle'),'val'));let s=style,chain=[pp],font=[];
  for(let i=0;s&&i<12;i++){chain.push(child(s,'pPr'));font.push(child(s,'rPr'));s=styles.get(attr(child(s,'basedOn'),'val'));}
  const prop=n=>chain.map(x=>child(x,n)).find(Boolean);
  const name=(attr(child(style,'name'),'val')||attr(child(pp,'pStyle'),'val')).toLowerCase();
  const level=Number(attr(prop('outlineLvl'),'val')||'-1');
  const runList=all(p,'r').filter(r=>pText(r).trim());const bold=runList.length>0&&runList.every(r=>{const x=child(child(r,'rPr'),'b')||font.map(f=>child(f,'b')).find(Boolean);return !!x&&!/^(0|false|off)$/.test(attr(x,'val'));});
  const num=prop('numPr'),id=attr(child(num,'numId'),'val'),ilvl=Number(attr(child(num,'ilvl'),'val')||0);
  let hint='',prefix='';
  if(id&&id!=='0'){
    hint='list';const n=nums.get(id),a=abstract.get(attr(child(n,'abstractNumId'),'val')),lvl=children(a,'lvl').find(x=>Number(attr(x,'ilvl'))===ilvl),fmt=attr(child(lvl,'numFmt'),'val'),pattern=attr(child(lvl,'lvlText'),'val');const key=id+':'+ilvl;
    const override=children(n,'lvlOverride').find(x=>Number(attr(x,'ilvl'))===ilvl);
    const start=Number(attr(child(override,'startOverride'),'val')||attr(child(lvl,'start'),'val')||1),value=(counters.get(key)??(start-1))+1;counters.set(key,value);
    for(const k of counters.keys())if(k.startsWith(id+':')&&Number(k.split(':')[1])>ilvl)counters.delete(k);
    const format=(v,f)=>f==='lowerLetter'||f==='upperLetter'?(f==='upperLetter'?String.fromCharCode(65+(v-1)%26):String.fromCharCode(97+(v-1)%26)):String(v);
    prefix=fmt==='bullet'||!fmt?'• ':((pattern||'%'+(ilvl+1)+'.').replace(/%(\d)/g,(_,k)=>{const j=Number(k)-1,other=children(a,'lvl').find(x=>Number(attr(x,'ilvl'))===j);return format(counters.get(id+':'+j)||1,attr(child(other,'numFmt'),'val'));})+' ');
  }else if(name.includes('title')&&!name.includes('subtitle'))hint='title';
  else if(/heading\s*[3456789]/.test(name)||level>=2)hint='subheading';
  else if(/heading\s*1/.test(name)||level===0)hint='heading';
  else if(/heading\s*2/.test(name)||level===1)hint='heading';
  else if(name.includes('caption'))hint='caption';
  // Normal and Body Text may contain mislabeled headings; apply the content heuristic too.
  return {hint,prefix,bold};
 }
 async function images(p){
  for(const blip of all(p,'blip')){
   const id=blip.getAttributeNS(R,'embed'),rel=relation.get(id);if(!rel||rel.getAttribute('TargetMode')==='External'){warnings.add('Linked images were not copied.');continue;}
   const target=rel.getAttribute('Target')||'';const path=new URL(target,'https://local.invalid/word/document.xml').pathname.slice(1);if(!path.startsWith('word/media/')){warnings.add('An unsupported image reference was skipped.');continue;}
   const ext=path.split('.').pop().toLowerCase(),typ=ext==='jpeg'?'jpg':ext;
   if(!['png','jpg','gif','bmp'].includes(typ)){warnings.add('Some image formats cannot be copied.');continue;}
   const data=await read(path);if(!data)continue;
   const drawing=blip.closest('drawing')||all(p,'drawing')[0],extent=all(drawing,'extent')[0];const width=Number(extent?.getAttribute('cx')||0)/9525,height=Number(extent?.getAttribute('cy')||0)/9525;
   blocks.push({type:'image',data,format:typ,width:width||480,height:height||320});
  }
 }
 async function parseContainer(container){
  for(const p of container.children||[]){
   if(p.localName==='p'){
    const props=properties(p),t=getText(p);
    // Keep hard line breaks as separate paragraphs for heading recognition.
    const lines=t.split('\n').map(clean).filter(Boolean);
    for(const [i,line] of lines.entries())blocks.push({text:(i===0?props.prefix:'')+line,hint:props.hint,bold:props.bold});
    await images(p);
   }else if(p.localName==='tbl'){
    const rows=children(p,'tr').map(r=>children(r,'tc').map(c=>({text:children(c,'p').map(getText).join('\n'),span:Math.max(1,Number(attr(child(child(c,'tcPr'),'gridSpan'),'val')||1))})));
    if(rows.length)blocks.push({type:'table',rows});
    if(all(p,'drawing').length||all(p,'tbl').length)warnings.add('Images or nested tables inside table cells may need manual review.');
   }else if(p.localName==='sdt'){const c=child(p,'sdtContent');if(c)await parseContainer(c);}
  }
 }
 await parseContainer(all(doc,'body')[0]);if(all(doc,'footnoteReference').length||all(doc,'endnoteReference').length||all(doc,'oMath').length||all(doc,'txbxContent').length)warnings.add('Footnotes, equations and text boxes may not transfer. Check the output.');
 if(!blocks.length)throw Error('No readable content was found in this Word file.');
 return {blocks:classify(blocks),warnings:[...warnings]};
}
export async function parsePDF(buffer,onProgress){
 const pdfjs=await import('./vendor/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
 const task=pdfjs.getDocument({data:new Uint8Array(buffer),cMapUrl:new URL('./vendor/cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('./vendor/standard_fonts/',import.meta.url).href,wasmUrl:new URL('./vendor/wasm/',import.meta.url).href,iccUrl:new URL('./vendor/iccs/',import.meta.url).href,isEvalSupported:false});
 task.onPassword=()=>{void task.destroy();};
 const pdf=await task.promise,blocks=[],warnings=['PDF import extracts readable text; complex tables, pictures and original page layout may not transfer.'];let empty=0;
 try{
 if(pdf.numPages>180)throw Error('PDF has more than 180 pages. Split it into smaller files first.');
 for(let n=1;n<=pdf.numPages;n++){
   onProgress?.('Reading PDF page '+n+' of '+pdf.numPages+'…');
   const p=await pdf.getPage(n),data=await p.getTextContent(),items=data.items.filter(x=>x.str?.trim());if(!items.length){empty++;continue;}
   const lines=[];for(const it of items){
    const y=it.transform[5],x=it.transform[4],sz=Math.abs(it.transform[3])||it.height||12;
    let l=lines.find(l=>Math.abs(l.y-y)<Math.max(2,sz*.25));if(!l){l={y,items:[],sz};lines.push(l);}l.items.push({x,t:it.str,width:it.width,sz,bold:/bold|black/i.test(it.fontName+' '+(data.styles[it.fontName]?.fontFamily||''))});
   }
   lines.sort((a,b)=>b.y-a.y);
   const ls=lines.map(l=>{l.items.sort((a,b)=>a.x-b.x);let t='',last=null;for(const it of l.items){if(last&&it.x-last.x-last.width>1.8&&!t.endsWith(' '))t+=' ';t+=it.t;last=it;}return {text:clean(t),y:l.y,sz:l.sz,bold:l.items.every(i=>i.bold),x:l.items[0].x};}).filter(l=>l.text);
   const bodySize=ls.map(l=>Math.round(l.sz)).sort((a,b)=>a-b)[Math.floor(ls.length/2)]||12;
   let pending=null;
   function flush(){if(pending){blocks.push(pending);pending=null;}}
   for(const l of ls){
    const isHead=chapter.test(l.text)||headingWords.test(l.text)||headingLike(l.text)&&(l.sz>=bodySize+1.8||l.bold||isUpper(l.text));
    const list=/^(?:[•●▪◦]|[-+*]|\d+[.)])\s+/.test(l.text);
    if(isHead||list){flush();blocks.push({text:l.text,bold:l.bold,hint:list?'list':l.sz>=bodySize+3?'heading':''});continue;}
    if(pending&&(pending.y-l.y>bodySize*1.85||l.x-pending.x>bodySize*1.7&&sentenceEnd.test(pending.text)))flush();
    if(!pending)pending={text:l.text,hint:'body',x:l.x,y:l.y};else{pending.text+=' '+l.text;pending.y=l.y;}
   }flush();
 }
 if(!blocks.length)throw Error('This PDF appears to be scanned or image-only. Automatic OCR is not included. Copy or OCR its text first, then paste it here.');
 if(empty)warnings.push(empty+' page(s) had no readable text. They were not converted.');
 return {blocks:classify(blocks),warnings};
 }finally{await pdf.destroy();}
}
