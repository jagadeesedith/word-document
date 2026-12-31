import JSZip from 'jszip';
import {defaultLayout,type Layout} from './layout';
export type Role='h1'|'h2'|'h3'|'p';
export type Style={font:string;size:number;bold:boolean;align:'left'|'center'|'right'|'justify';line:number;before:number;after:number;indent:number};
export type Profile={layout:Layout;styles:Record<Role,Style>;width:number;height:number};
const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const child=(e:Element|undefined,k:string)=>Array.from(e?.children||[]).find(x=>x.localName===k);
const val=(e:Element|undefined,k='val')=>e?.getAttributeNS(ns,k)??undefined;
const num=(s:string|undefined,f:number,min=0,max=20000)=>s!==undefined&&Number.isFinite(+s)&&+s>=min&&+s<=max?+s:f;
export async function readSample(file:File):Promise<Profile>{
 if(!/\.docx$/i.test(file.name)||file.size>50*1024*1024)throw Error('Choose a Word (.docx) sample under 50 MB.');
 const zip=await JSZip.loadAsync(await file.arrayBuffer());
 async function xml(path:string){const s=await zip.file(path)?.async('string');return s?new DOMParser().parseFromString(s,'application/xml'):undefined;}
 const doc=await xml('word/document.xml'), sd=await xml('word/styles.xml');if(!doc||doc.querySelector('parsererror'))throw Error('Invalid Word sample.');
 const all=(d:Document|undefined,k:string)=>Array.from(d?.getElementsByTagNameNS(ns,k)||[]);
 const defs=all(sd,'style');const byId=(id:string|undefined)=>defs.find(e=>val(e,'styleId')===id);
 const normal=defs.find(e=>val(e,'type')==='paragraph'&&val(e,'default')==='1')||byId('Normal');
 const base=all(sd,'docDefaults')[0];
 function apply(s:Style,p:Element|undefined,r:Element|undefined){const fonts=child(r,'rFonts'),font=val(fonts,'ascii')||val(fonts,'hAnsi');if(font)s.font=font; s.size=num(val(child(r,'sz')),s.size*2,12,144)/2;const b=child(r,'b');if(b)s.bold=!['0','false','off'].includes(val(b)||'1');const a=val(child(p,'jc'));if(a==='both'||a==='distribute')s.align='justify';else if(a==='left'||a==='right'||a==='center')s.align=a;const sp=child(p,'spacing');s.before=num(val(sp,'before'),s.before);s.after=num(val(sp,'after'),s.after);if(!val(sp,'lineRule')||val(sp,'lineRule')==='auto')s.line=num(val(sp,'line'),s.line,120,1200);s.indent=num(val(child(p,'ind'),'firstLine'),s.indent);}
 function inherit(s:Style,e:Element|undefined,seen=new Set<Element>()){if(!e||seen.has(e))return;seen.add(e);inherit(s,byId(val(child(e,'basedOn'))),seen);apply(s,child(e,'pPr'),child(e,'rPr'));}
 const styles={} as Record<Role,Style>;
 for(const role of ['p','h1','h2','h3'] as const){const s:Style={font:'Times New Roman',size:role==='h1'?16:role==='h2'?14:12,bold:role!=='p',align:role==='h1'?'center':role==='h2'?'left':'justify',line:360,before:0,after:120,indent:role==='p'?720:0};apply(s,child(child(base,'pPrDefault'),'pPr'),child(child(base,'rPrDefault'),'rPr'));inherit(s,normal);const id=role==='p'?'Normal':`Heading${role[1]}`;const def=role==='p'?normal:defs.find(e=>val(e,'styleId')===id||val(child(e,'name'))?.toLowerCase()===`heading ${role[1]}`);inherit(s,def);const para=all(doc,'p').find(p=>{const ps=val(child(child(p,'pPr'),'pStyle'));return !!p.textContent?.trim()&&(role==='p'?(!ps||ps===val(normal,'styleId')):!!def&&ps===val(def,'styleId'));});if(para){apply(s,child(para,'pPr'),child(child(para,'pPr'),'rPr'));const run=Array.from(para.children).find(e=>e.localName==='r'&&e.textContent?.trim());apply(s,undefined,child(run,'rPr'));}styles[role]=s;}
 const section=all(doc,'sectPr').pop(),m=child(section,'pgMar'),sz=child(section,'pgSz');const layout={...defaultLayout,numbers:false};for(const k of ['top','right','bottom','left'] as const)layout[k]=num(val(m,k),layout[k]*1440,0,4320)/1440;const width=num(val(sz,'w'),11906,4000,40000),height=num(val(sz,'h'),16838,4000,40000);layout.orientation=width>height?'landscape':'portrait';if((layout.left+layout.right)*1440>=width||(layout.top+layout.bottom)*1440>=height)throw Error('Sample margins leave no usable page.');return {layout,styles,width,height};
}
export function profileCss(p:Profile){return (Object.keys(p.styles) as Role[]).map(k=>{const s=p.styles[k];const font=s.font.replace(/[^\p{L}\p{N} _-]/gu,'');return `${k}{font-family:'${font}',serif!important;font-size:${s.size}pt!important;font-weight:${s.bold?'bold':'normal'}!important;text-align:${s.align}!important;line-height:${s.line/240}!important;margin:${s.before/20}pt 0 ${s.after/20}pt!important;text-indent:${s.indent/1440}in!important}`}).join('\n');}
