import {autoFormat} from './format';
import {structure} from './engine.mjs';
export function structuredText(text:string,screenshots=false){const box=document.createElement('div');for(const b of structure(text,{screenshots}).blocks){const el=document.createElement(b.tag);el.textContent=b.text;box.append(el);}return autoFormat(box.innerHTML);}
