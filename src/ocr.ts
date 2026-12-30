import {createWorker} from 'tesseract.js';
export async function readImages(files:File[],language:string,progress:(s:string)=>void){
 if(!files.length||files.length>20)throw Error('Choose 1–20 images.');
 if(files.some(f=>!f.type.startsWith('image/')||f.size>20*1024*1024))throw Error('Choose images smaller than 20 MB each.');
 const worker=await createWorker(language,1,{logger:m=>{if(m.status==='recognizing text')progress(`Reading text: ${Math.round(m.progress*100)}%`)}});
 try{const pages:string[]=[];for(let i=0;i<files.length;i++){progress(`Reading image ${i+1} of ${files.length}`);const {data}=await worker.recognize(files[i]);pages.push(data.text.trim());}return pages;}finally{await worker.terminate();}
}
