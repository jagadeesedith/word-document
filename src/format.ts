import DOMPurify from 'dompurify';
export const format={font:'Times New Roman',line:360,margins:{top:1440,right:1080,bottom:1440,left:1440},indent:720,sizes:{h1:16,h2:14,h3:12,p:12}};
export function clean(html:string){const safe=DOMPurify.sanitize(html,{FORBID_TAGS:['style','iframe','object','embed','form','svg','math'],ADD_ATTR:['data-page-break','data-structure','data-number']});const d=new DOMParser().parseFromString(safe,'text/html');for(const img of Array.from(d.querySelectorAll('img'))){if(!/^data:image\/(png|jpeg|jpg|gif|bmp|webp);base64,/i.test(img.getAttribute('src')||''))img.remove();}for(const el of Array.from(d.querySelectorAll<HTMLElement>('[style]'))){const align=el.style.textAlign;el.removeAttribute('style');if(['left','right','center','justify'].includes(align))el.style.textAlign=align;}return d.body.innerHTML;}
function parse(html:string){return new DOMParser().parseFromString(clean(html),'text/html');}
export function classify(text:string,first=false):string {
 const t=text.trim(); if(!t)return 'p';
 if(/^\d+\.\d+\.\d+(?:\.\d+)*\.?\s+\S/.test(t)&&t.length<120)return 'h3';
 if(/^\d+\.\d+\.?\s+\S/.test(t)&&t.length<120)return 'h2';
 if(/^(chapter|unit|அத்தியாயம்|பாடம்)\s+[\dIVX]+\b/i.test(t)&&t.length<120)return 'h1';
 if(first&&t.length<=100&&!/[.!?。]$/.test(t))return 'h1';
 if(/^(introduction|conclusion|abstract|references|bibliography|methodology|objectives|acknowledgements|அறிமுகம்|முடிவுரை|நோக்கங்கள்)$/i.test(t))return 'h2';
 return 'p';
}
export function autoFormat(html:string){const d=parse(html);const hasTitle=!!d.body.querySelector('h1');let first=true;
 for(const el of Array.from(d.body.querySelectorAll('p,h1,h2,h3,h4,h5,h6'))){
 if(el.hasAttribute('data-structure'))continue;
 const text=el.textContent||'';const protectedBlock=!!el.closest('table,li,blockquote,pre');
 if(!text.trim()&&!el.querySelector('img')&&!protectedBlock){el.remove();continue;}
 const tag=el.tagName.toLowerCase();let target=tag;
 if(!protectedBlock&&tag==='p'&&!el.querySelector('img'))target=classify(text,first&&!hasTitle);
 if(/^h[4-6]$/.test(tag))target='h3';
 if(!protectedBlock&&text.trim())first=false;
 el.removeAttribute('style');el.removeAttribute('align');
 if(target!==tag){const n=d.createElement(target);while(el.firstChild)n.append(el.firstChild);el.replaceWith(n);}
 }
 // Remove presentation overrides without discarding semantic emphasis or media.
 for(const el of Array.from(d.body.querySelectorAll('span,font'))){if(el.tagName==='FONT'){el.replaceWith(...Array.from(el.childNodes));}else{el.removeAttribute('style');}}
 return d.body.innerHTML;
}
export function fromText(text:string){const d=document.createElement('div');text.split(/\r?\n/).filter(x=>x.trim()).forEach(x=>{const e=document.createElement('p');e.textContent=x;d.append(e)});return autoFormat(d.innerHTML);}
export function inspect(html:string){const d=parse(html);const headings=Array.from(d.body.querySelectorAll('h1,h2,h3,h4,h5,h6'));const issues:{label:string;count:number}[]=[];
 const add=(label:string,count:number)=>issues.push({label,count});
 add('Missing main topic',headings.some(h=>h.tagName==='H1')?0:1);
 add('Heading hierarchy jumps',headings.filter((h,i)=>i>0&&+h.tagName[1]>+headings[i-1].tagName[1]+1).length);
 add('Unclassified numbered headings',Array.from(d.body.querySelectorAll('p')).filter(p=>!p.closest('table,li')&&classify(p.textContent||'')!=='p').length);
 add('Blank paragraphs',Array.from(d.body.querySelectorAll('p')).filter(p=>!p.closest('table,li')&&!p.textContent?.trim()&&!p.querySelector('img')).length);
 add('Manual alignment or style overrides',d.body.querySelectorAll('p[style],h1[style],h2[style],h3[style],font,span[style]').length);
 add('Possible headings — review manually',Array.from(d.body.querySelectorAll('p')).filter(p=>{const t=p.textContent?.trim()||'';return !p.closest('table,li')&&t.length>0&&t.length<65&&classify(t)==='p'&&!/[.!?]$/.test(t)&&!p.querySelector('img')}).length);
 return issues;
}
