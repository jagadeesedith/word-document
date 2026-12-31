import {profileCss,type Profile} from './sample';
import {clean} from './format';
import {defaultLayout, type Layout} from './layout';

// Native browser PDF printing keeps text selectable and avoids rasterising pages.
export async function savePdf(html:string,name:string,layout:Layout=defaultLayout,profile?:Profile){
 const win=window.open('','_blank');
 if(!win) throw new Error('Allow pop-ups for this website, then try Save as PDF again.');
 try{
  win.opener=null;
  const d=win.document;
  d.open();d.write('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>');d.close();
  d.title=name.replace(/\.docx$/i,'')||'My document';
  const margin=(n:number,f:number)=>Number.isFinite(n)?Math.max(.5,Math.min(2,n)):f;
  const css=d.createElement('style');css.textContent=`@page{size:A4 ${layout.orientation==='landscape'?'landscape':'portrait'};margin:${margin(layout.top,1)}in ${margin(layout.right,.75)}in ${margin(layout.bottom,1)}in ${margin(layout.left,1)}in}
  *{box-sizing:border-box}body{margin:0;color:#000;background:#fff;font:12pt/1.5 'Times New Roman',serif;overflow-wrap:anywhere}h1,h2,h3{font-weight:bold;line-height:1.5;margin:0 0 6pt;break-after:avoid;page-break-after:avoid}h1{font-size:16pt;text-align:center}h2{font-size:14pt;text-align:left}h3{font-size:12pt;text-align:justify}p{margin:0 0 6pt;text-align:justify;text-indent:.5in;orphans:2;widows:2}img{max-width:100%;max-height:220mm;height:auto;object-fit:contain;display:block;margin:auto;break-inside:avoid}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #000;padding:4pt}td p,th p,li p{text-indent:0}tr{break-inside:avoid}thead{display:table-header-group}[data-page-break]{break-after:page;page-break-after:always;height:0}[data-structure="cover"],[data-structure="figure-caption"],[data-structure="table-caption"]{text-align:center;text-indent:0}[data-structure="toc"]{text-align:left;text-indent:0}[data-structure="reference"]{padding-left:.5in;text-indent:-.5in}@media screen{body{max-width:175mm;margin:24px auto;padding:16px}.print-tools{font:14px system-ui;margin-bottom:24px;padding:12px;background:#eef4ff}}@media print{.print-tools{display:none}}`;
  if(profile)css.textContent+=`\n@page{size:${profile.width/1440}in ${profile.height/1440}in;margin:${layout.top}in ${layout.right}in ${layout.bottom}in ${layout.left}in}\n`+profileCss(profile);d.head.append(css);
  const tools=d.createElement('div');tools.className='print-tools';tools.textContent='Choose Save as PDF in the print dialog. Turn off browser headers and footers for a clean document. ';
  const button=d.createElement('button');button.textContent='Print / Save as PDF';button.onclick=()=>win.print();tools.append(button);d.body.append(tools);
  const content=d.createElement('article');content.innerHTML=clean(html);d.body.append(content);
  await Promise.allSettled(Array.from(content.querySelectorAll('img')).map(img=>img.decode()));await d.fonts?.ready;
  if(!win.closed){win.focus();win.print();}
 }catch(e){win.close();throw e;}
}
