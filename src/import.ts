import mammoth from 'mammoth';
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {clean,autoFormat} from './format';
GlobalWorkerOptions.workerSrc=worker;
export async function importFile(file:File){
 if(file.size>50*1024*1024)throw Error('File exceeds 50 MB limit');
 const ext=file.name.split('.').pop()?.toLowerCase();let raw='',warnings:string[]=[];
 if(ext==='docx'){
 const result=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()},{styleMap:["p[style-name='Title'] => h1:fresh"]});raw=result.value;warnings=result.messages.map(m=>m.message);
 }else if(ext==='txt'){const box=document.createElement('div');for(const line of (await file.text()).split(/\r?\n/)){const p=document.createElement('p');p.textContent=line;box.append(p)}raw=box.innerHTML;
 }else if(ext==='pdf'){
 const pdf=await getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
 try{const box=document.createElement('div');let count=0;for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();let line='';const flush=()=>{if(line.trim()){const p=document.createElement('p');p.textContent=line.trim();box.append(p);count++}line=''};for(const item of content.items){if('str' in item){line+=(line?' ':'')+item.str;if(item.hasEOL)flush()}}flush();}if(!count)throw Error('No extractable PDF text. Scanned PDFs require OCR.');raw=box.innerHTML;warnings.push('PDF text extraction only: images, tables, columns and original layout are not reconstructed. Review reading order.');}finally{await pdf.destroy()}
 }else throw Error('Choose a DOCX, PDF or TXT file.');
 raw=clean(raw);return {raw,formatted:autoFormat(raw),warnings};
}
