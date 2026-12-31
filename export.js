import {RULES} from './engine.js';
function paragraph(D,b,cell=false,header=false){
 const type=b.type||'body',size=type==='title'?32:type==='heading'?28:24;
 const bold=header||['title','heading','subheading','caption'].includes(type);
 const a=cell?D.AlignmentType.LEFT:['title','caption'].includes(type)?D.AlignmentType.CENTER:type==='heading'?D.AlignmentType.LEFT:D.AlignmentType.JUSTIFIED;
 const heading=type==='title'?D.HeadingLevel.HEADING_1:type==='heading'?D.HeadingLevel.HEADING_2:type==='subheading'?D.HeadingLevel.HEADING_3:undefined;
 const text=(b.text||'').split('\n').map((s,i)=>new D.TextRun({text:s,break:i?1:undefined,font:RULES.font,size,bold,color:'000000'}));
 return new D.Paragraph({heading,children:text,alignment:a,spacing:{line:RULES.line,before:cell?0:type==='heading'?240:type==='subheading'?120:0,after:cell?0:type==='title'?240:120},indent:cell?undefined:type==='body'?{firstLine:RULES.indent}:type==='list'?{left:432,hanging:288}:undefined,keepNext:!cell&&['title','heading','subheading','caption'].includes(type),keepLines:!cell&&['title','heading','subheading'].includes(type),pageBreakBefore:!cell&&b.type==='title'&&!!b.pageBreak,widowControl:true});
}
export function buildDocument(D,blocks){
 const children=[];
 for(const b of blocks){
  if(b.type==='table'){
   const colCount=Math.max(...b.rows.map(r=>r.reduce((n,c)=>n+(c.span||1),0))),available=RULES.width-RULES.left-RULES.right,w=Math.floor(available/colCount);
   const rows=b.rows.map((r,i)=>new D.TableRow({tableHeader:i===0,cantSplit:true,children:r.map(c=>new D.TableCell({columnSpan:c.span||1,width:{size:w*(c.span||1),type:D.WidthType.DXA},children:[paragraph(D,{text:c.text,type:'body'},true,i===0)]}))}));
   children.push(new D.Table({width:{size:available,type:D.WidthType.DXA},columnWidths:Array(colCount).fill(w),layout:D.TableLayoutType.FIXED,margins:{top:80,bottom:80,left:80,right:80},rows}));
  }else if(b.type==='image'){
   const scale=Math.min(1,620/b.width,820/b.height);
   children.push(new D.Paragraph({alignment:D.AlignmentType.CENTER,spacing:{after:120},children:[new D.ImageRun({type:b.format,data:b.data,transformation:{width:Math.round(b.width*scale),height:Math.round(b.height*scale)}})]}));
  }else children.push(paragraph(D,b));
 }
 const document=new D.Document({creator:'WordMaker',title:'College Project',styles:{default:{document:{run:{font:RULES.font,size:24,color:'000000'},paragraph:{spacing:{line:360,after:120}}},heading1:{run:{font:RULES.font,size:32,bold:true,color:'000000'},paragraph:{alignment:D.AlignmentType.CENTER}},heading2:{run:{font:RULES.font,size:28,bold:true,color:'000000'},paragraph:{alignment:D.AlignmentType.LEFT}},heading3:{run:{font:RULES.font,size:24,bold:true,color:'000000'},paragraph:{alignment:D.AlignmentType.JUSTIFIED}}}},sections:[{properties:{page:{size:{width:RULES.width,height:RULES.height},margin:{top:RULES.top,right:RULES.right,bottom:RULES.bottom,left:RULES.left,header:720,footer:720}}},footers:{default:new D.Footer({children:[new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({children:[D.PageNumber.CURRENT],font:RULES.font,size:24})]})]})},children}]});
 return document;
}
