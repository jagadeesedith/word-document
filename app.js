import {parseText,parseWord,parsePDF} from './engine.js';
import {buildDocument} from './export.js';
const $=id=>document.getElementById(id);
let mode='text',selected=null,blocks=[],urls=[],running=false;
const types={title:'Chapter / title',heading:'Heading',subheading:'Subheading',body:'Paragraph',list:'List item',caption:'Caption'};
const sample='CHAPTER 1\nINTRODUCTION\n\nEducation plays an important role in the development of individuals and society. It helps people acquire knowledge, develop practical skills, and prepare for future opportunities.\n\nOBJECTIVES OF THE STUDY\n\nThe primary objective of this study is to understand how learning and development influence student performance.\n\n**Knowledge Development**\nStudents acquire new knowledge through structured learning activities and practical experiences.\n\n**Skill Development**\nPractical training improves communication, problem-solving, and teamwork.\n\n- To identify the benefits of learning.\n- To understand the importance of training.\n\nTable 1: Student responses\n| Response | Students | Percentage |\n| --- | --- | --- |\n| Yes | 40 | 80% |\n| No | 10 | 20% |\n\nCHAPTER 2\nREVIEW OF LITERATURE\n\nPrevious studies highlight the importance of combining theory with practical experiences.';
const count=t=>t.trim().split(/\s+/).filter(Boolean).length;
function setStatus(t,error=false){$('status').textContent=t;$('status').classList.toggle('error',error);}
function selectMode(m){mode=m;selected=null;$('file').value='';$('selected').hidden=true;$('text-area').hidden=m!=='text';$('file-area').hidden=m==='text';$('file').accept=m==='word'?'.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document':'.pdf,application/pdf';$('drop-label').textContent=m==='word'?'Choose a Word document':'Choose a PDF file';document.querySelectorAll('.tab').forEach(b=>{const active=b.dataset.mode===m;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});setStatus('');}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{if(!running)selectMode(b.dataset.mode)}));
$('source').addEventListener('input',()=>{$('input-count').textContent=count($('source').value)+' words'});
$('example').onclick=()=>{$('source').value=sample;$('source').dispatchEvent(new Event('input'));};
function setFile(f){if(!f)return;const extension=mode==='word'?/\.docx$/i:/\.pdf$/i;if(!extension.test(f.name)){setStatus('Please select a '+(mode==='word'?'.docx':'.pdf')+' file.',true);return;}if(f.size>25*1024*1024){setStatus('Choose a file under 25 MB.',true);return;}selected=f;$('selected').hidden=false;$('selected').textContent='✓ '+f.name+' · '+(f.size/1024).toFixed(0)+' KB';setStatus('');}
$('file').onchange=e=>setFile(e.target.files[0]);const drop=$('drop');for(const name of ['dragover','dragleave','drop'])drop.addEventListener(name,e=>{e.preventDefault();drop.classList.toggle('over',name==='dragover');if(name==='drop'&&!running)setFile(e.dataTransfer.files[0]);});
drop.tabIndex=0;drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('file').click();}});
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
function progress(value,label,detail=''){
 $('processing-bar').value=value;$('processing-percent').textContent=value+'%';$('processing-label').textContent=label;$('processing-detail').textContent=detail;
}
// Animate only up to a milestone that has actually been reached.
async function advance(value,label,detail='',duration=650){
 const from=Number($('processing-bar').value), start=performance.now();
 await new Promise(resolve=>{
  function tick(now){const t=Math.min(1,(now-start)/duration);progress(Math.floor(from+(value-from)*t),label,detail);if(t<1)requestAnimationFrame(tick);else resolve();}
  requestAnimationFrame(tick);
 });
 await paint();
}
$('generate').onclick=async()=>{
 if(running)return;
 const inputMode=mode, file=selected, text=$('source').value;
 if(inputMode==='text'&&!text.trim()){setStatus('Paste your content first.',true);return;}
 if(inputMode==='text'&&text.length>1000000){setStatus('Please use fewer than 1 million characters at a time.',true);return;}
 if(inputMode!=='text'&&!file){setStatus('Choose a file first.',true);return;}
 running=true;$('generate').disabled=true;$('result').hidden=true;$('processing').hidden=false;setStatus('');
 const controls=[...document.querySelectorAll('.tab'),$('source'),$('file'),$('example')];controls.forEach(el=>el.disabled=true);
 try{
  progress(0,'Preparing your document','Starting local document processing…');await paint();
  const bytes=inputMode==='text'?null:await file.arrayBuffer();
  await advance(20,'Input ready','Reading and analysing document content…');
  let out;
  if(inputMode==='text')out={blocks:parseText(text),warnings:[]};
  else out=inputMode==='word'?await parseWord(bytes):await parsePDF(bytes,msg=>{progress(20,'Reading PDF',msg);});
  if(!out.blocks.length)throw Error('No content was found.');
  await advance(50,'Content analysed','Applying the college project template…');
  blocks=out.blocks;$('warnings').hidden=!out.warnings.length;$('warnings').textContent=out.warnings.join(' ');$('editor').hidden=true;$('edit-toggle').textContent='Correct headings';
  await advance(75,'Template ready','Creating your formatted preview…');
  render();
  await advance(100,'Preview prepared','Finishing the progress animation…');
  progress(100,'Document ready','Your formatted document is ready to review and download.');$('result').hidden=false;setStatus('Done! Review your document below.');
 }catch(e){$('processing').hidden=true;setStatus(e.message||'Could not format this file.',true);}finally{running=false;$('generate').disabled=false;controls.forEach(el=>el.disabled=false);}
};
function create(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;}
function render(){
 const p=$('preview');p.replaceChildren();urls.forEach(URL.revokeObjectURL);urls=[];
 for(const b of blocks){
  if(b.type==='table'){const table=create('table'),head=create('thead'),body=create('tbody');b.rows.forEach((r,i)=>{const tr=create('tr');r.forEach(c=>{const td=create(i===0?'th':'td',c.text);td.colSpan=c.span||1;tr.append(td);});(i===0?head:body).append(tr);});table.append(head,body);p.append(table);}
  else if(b.type==='image'){const para=create('p',undefined,'picture'),im=create('img');const url=URL.createObjectURL(new Blob([b.data],{type:'image/'+(b.format==='jpg'?'jpeg':b.format)}));urls.push(url);im.src=url;im.alt='Image from original document';im.style.width=Math.min(b.width,620)+'px';para.append(im);p.append(para);}
  else{const tag=b.type==='title'?'h1':b.type==='heading'?'h2':b.type==='subheading'?'h3':'p';const el=create(tag,b.text,b.type+(b.pageBreak&&b.type==='title'?' chapter-next':''));p.append(el);}
 }
 const total=blocks.reduce((n,b)=>n+(b.text?count(b.text):b.rows?b.rows.flat().reduce((sum,c)=>sum+count(c.text),0):0),0);$('summary').textContent=total.toLocaleString()+' words · '+blocks.filter(b=>['title','heading','subheading'].includes(b.type)).length+' headings · '+blocks.filter(b=>b.type==='table').length+' tables';
}
$('edit-toggle').onclick=()=>{const e=$('editor');e.hidden=!e.hidden;$('edit-toggle').textContent=e.hidden?'Correct headings':'Done editing';if(e.hidden)return;const rows=$('rows');rows.replaceChildren();blocks.forEach((b,i)=>{if(!b.text)return;const row=create('div',undefined,'edit-row'),sel=create('select'),t=create('textarea');sel.setAttribute('aria-label','Type for line '+(i+1));t.setAttribute('aria-label','Text for line '+(i+1));for(const [val,label] of Object.entries(types)){const opt=create('option',label);opt.value=val;sel.append(opt);}sel.value=b.type;t.value=b.text;sel.onchange=()=>{b.type=sel.value;b.pageBreak=b.type==='title'&&/^chapter\s+/i.test(b.text)&&i>0;render();};t.onchange=()=>{b.text=t.value;render();};row.append(sel,t);rows.append(row);});};
async function exportWord(){
 const D=window.docx;if(!D)throw Error('Word export library did not load. Reload the page.');
 const blob=await D.Packer.toBlob(buildDocument(D,blocks));const url=URL.createObjectURL(blob),a=create('a');a.href=url;a.download='College_Project.docx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
$('download').onclick=async()=>{$('download').disabled=true;try{await exportWord();}catch(e){setStatus(e.message||'Word download failed.',true);alert(e.message||'Word download failed.');}finally{$('download').disabled=false;}};
$('pdf-download').onclick=()=>{window.print();};

// Sample is loaded only when a visitor explicitly chooses Try with sample text.
if (location.hash === '#sample') {
 $('example').click();
 // Remove the trigger so refreshing does not silently repopulate the sample.
 history.replaceState(null, '', location.pathname + location.search);
}
