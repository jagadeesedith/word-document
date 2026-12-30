import {clean} from './format';
export type StructureOptions={chapters:boolean;subheadings:boolean;figures:boolean;tables:boolean;toc:boolean;references:boolean};
export const defaultStructure:StructureOptions={chapters:true,subheadings:true,figures:true,tables:true,toc:true,references:true};
export type Cover={title:string;name:string;registration:string;department:string;institution:string;date:string};
export const emptyCover:Cover={title:'',name:'',registration:'',department:'',institution:'',date:''};
export function structure(html:string,options:StructureOptions,cover?:Cover){
 const d=new DOMParser().parseFromString(clean(html),'text/html'), body=d.body;
 body.querySelectorAll('[data-structure="toc"], [data-structure="cover"], [data-structure="generated-break"]').forEach(e=>e.remove());
 const nodes=Array.from(body.children);let chapter=0,section=0,sub=0,figure=0,table=0,ref=false;
 const make=(tag:string,text:string,kind:string)=>{const e=d.createElement(tag);e.textContent=text;e.setAttribute('data-structure',kind);return e};
 const prefix=(e:Element,value:string)=>{const old=e.querySelector(':scope > span[data-number]');old?.remove();if(value){const s=d.createElement('span');s.setAttribute('data-number','true');s.textContent=value+' ';e.prepend(s)}};
 const headings:Element[]=[];
 for(const e of nodes){const kind=e.getAttribute('data-structure');if(kind==='figure-caption'||kind==='table-caption')continue;
 const tag=e.tagName; if(/^H[123]$/.test(tag)){prefix(e,'');const text=e.textContent?.trim()||'';ref=/^(references|bibliography|மேற்கோள்கள்)$/i.test(text);let number='';if(tag==='H1'){chapter++;section=0;sub=0;if(options.chapters&&!/^chapter\s+\d+|^\d+[.\s]/i.test(text))number=`${chapter}.`;}if(tag==='H2'){section++;sub=0;if(options.subheadings&&!/^\d+[.\s]/.test(text)&&!ref)number=`${chapter||1}.${section}`;}if(tag==='H3'){sub++;if(options.subheadings&&!/^\d+[.\s]/.test(text))number=`${chapter||1}.${section||1}.${sub}`;}prefix(e,number);headings.push(e);continue;}
 if(tag==='TABLE'||tag==='IMG'||(tag==='P'&&e.querySelector('img'))){const isTable=tag==='TABLE',k=isTable?'table-caption':'figure-caption';const n=isTable?++table:++figure;const enabled=isTable?options.tables:options.figures;const next=e.nextElementSibling;const existing=next?.getAttribute('data-structure')===k?next:null;const label=isTable?'Table':'Figure';if(enabled){if(existing){prefix(existing,`${label} ${n}.`)}else if(next&&new RegExp(`^${label}\\s+\\d+`,'i').test(next.textContent||'')){/* preserve existing author caption */}else{const caption=make('p','',k);prefix(caption,`${label} ${n}.`);e.after(caption)}}else if(existing){prefix(existing,'');if(!existing.textContent?.trim())existing.remove();} }
 if(tag==='P'&&kind!=='figure-caption'&&kind!=='table-caption'){if(ref&&options.references)e.setAttribute('data-structure','reference');else if(kind==='reference')e.removeAttribute('data-structure');}
 }
 const front:Element[]=[];const pageBreak=()=>{const e=make('div','','generated-break');e.setAttribute('data-page-break','true');return e};
 if(cover?.title.trim()){front.push(make('h1',cover.title,'cover'));for(const v of [cover.name,cover.registration,cover.department,cover.institution,cover.date])if(v.trim())front.push(make('p',v,'cover'));front.push(pageBreak());}
 if(options.toc&&headings.length){front.push(make('h1','Table of Contents','toc'));for(const e of headings)front.push(make('p',e.textContent||'',`toc`));front.push(pageBreak());}
 body.prepend(...front);return body.innerHTML;
}
