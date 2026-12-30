// Conservative screenshot cleanup. Never generate missing assignment text.
const noise=/^(?:\+?\s*Reply to ChatGPT\b|Share a link to chat\?|This creates a copy that others can chat with|\d{6,}\s|\d{1,2}:\d{2}\s|G6 PDL$|one pg ku vara mathire$|Training and development definition kudu in$|as a short paragraph of approximately \d+ lines\.$|[=]\s)/i;
const numbered=/^(\d{1,3})[.)]\s+(.+)$/;
const key=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
export function structure(text,{screenshots=false}={}){
 const blocks=[];let buffer=[], warnings=[];
 const flush=()=>{if(buffer.length)blocks.push({tag:'p',text:buffer.join(' ')});buffer=[]};
 for(const raw of text.split(/\r?\n/)){
 let t=raw.trim();if(!t){flush();continue;}if(screenshots&&noise.test(t)){flush();continue;}
 const md=t.match(/^(#{1,6})\s+(.+)$/), bold=t.match(/^\*\*(.+)\*\*$/);if(md)t=md[2];else if(bold)t=bold[1];
 const n=t.match(numbered);let tag=md?['h1','h2','h3'][Math.min(md[1].length,3)-1]:n&&t.length<100?'h3':bold?'h2':/^(definition|definitions by authors|introduction|conclusion|objectives|references)$/i.test(t)?'h2':!blocks.length&&!buffer.length&&t.length<100&&!/[.!?]$/.test(t)?'h1':null;
 if(tag){flush();blocks.push({tag,text:t});continue;}
 if(!screenshots){flush();blocks.push({tag:'p',text:t});continue;}
 buffer.push(t);if(/[.!?]$/.test(t))flush();
 }flush();
 if(!screenshots)return {blocks,warnings};
 const groups=new Map(), prefix=[], suffix=[];let current=null;
 for(const b of blocks){const n=b.tag==='h3'&&b.text.match(numbered);if(n){const id=Number(n[1]);current={id,items:[b]};const candidates=groups.get(id)||[];candidates.push(current);groups.set(id,candidates);}else if(/^Note:/i.test(b.text)){current=null;suffix.push(b);}else if(current){current.items.push(b);}else prefix.push(b);}
 const ids=[...groups.keys()].sort((a,b)=>a-b);let output=blocks;
 if(ids.length>=3&&ids[0]===1&&ids.every((n,i)=>n===i+1)){
 output=[...prefix];if(!output.some(b=>/definitions by authors/i.test(b.text)))output.push({tag:'h2',text:'Definitions by Authors'});
 for(const id of ids){const candidates=groups.get(id);const score=c=>c.items.slice(1).map(b=>b.text).join(' ').length+(c.items.at(-1).text.endsWith('.')?1000:0);candidates.sort((a,b)=>score(b)-score(a));output.push(...candidates[0].items);if(candidates.length>1)warnings.push(`Repeated section ${id}: kept the most complete-looking version; verify against images.`);}output.push(...suffix);
 }else if(ids.length)warnings.push('Numbered sections may be incomplete or out of order. Review before downloading.');
 const seen=new Set();output=output.filter(b=>{const k=key(b.text);if(k.length>30&&seen.has(k)){warnings.push('Removed an exact repeated block.');return false;}seen.add(k);return true;});
 return {blocks:output,warnings};
}
