import {useEffect,useState} from 'react';
import {cloud} from './cloud';
import {Pages,defaultLayout,type Layout} from './layout';
type Share={id:string;token:string;permission:'view'|'edit';revoked:boolean};
type SharedDoc={id:string;name:string;html:string;layout:Layout;revision:number;permission:'view'|'edit'};
const urlFor=(token:string)=>`${location.origin}${location.pathname}#share=${token}`;
export function Sharing({id}:{id:string}){
 const [links,L]=useState<Share[]>([]),[mode,M]=useState('view'),[status,S]=useState('');
 async function refresh(){if(!cloud)return;const {data,error}=await cloud.rpc('list_shares',{doc:id});if(error)S(error.message);else L(data||[])}
 useEffect(()=>{L([]);void refresh()},[id]);
 async function create(){if(!cloud)return;const {error}=await cloud.rpc('create_share',{doc:id,mode});if(error)S(error.message);else{S('Link created');void refresh()}}
 async function change(s:Share,permission:string,revoked:boolean){if(!cloud)return;const {error}=await cloud.rpc('change_share',{share:s.id,mode:permission,revoke_link:revoked});if(error)S(error.message);else void refresh()}
 return <section className="sharing-panel"><h3>Share document</h3><select value={mode} onChange={e=>M(e.target.value)}><option value="view">View only</option><option value="edit">Can edit after sign-in</option></select><button onClick={()=>void create()}>Create link</button>{links.map(s=><div key={s.id}><input readOnly value={urlFor(s.token)} aria-label="Share URL"/><button onClick={()=>navigator.clipboard.writeText(urlFor(s.token)).then(()=>S('Copied')).catch(()=>S('Select and copy the URL manually'))}>Copy</button><select disabled={s.revoked} value={s.permission} onChange={e=>void change(s,e.target.value,false)}><option value="view">View only</option><option value="edit">Can edit</option></select><button disabled={s.revoked} onClick={()=>void change(s,s.permission,true)}>{s.revoked?'Revoked':'Revoke'}</button></div>)}<p role="status">{status}</p></section>
}
export function SharedPreview({token}:{token:string}){
 const [doc,D]=useState<SharedDoc|null>(null),[status,S]=useState('Loading shared document…');
 useEffect(()=>{let alive=true;async function refresh(){if(!cloud){S('Supabase is not configured');return}const {data,error}=await cloud.rpc('preview_share',{link:token});if(!alive)return;if(error||!data?.length){D(null);S(error?.message||'Link unavailable or revoked')}else{D(data[0]);S('Shared preview · read only')}}void refresh();const timer=setInterval(refresh,5000);return()=>{alive=false;clearInterval(timer)}},[token]);
 async function join(){if(!cloud)return;const {data:{session}}=await cloud.auth.getSession();if(!session){sessionStorage.setItem('pending-share',token);const {error}=await cloud.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)S(error.message);return}const {data,error}=await cloud.rpc('join_share',{link:token});if(error)S(error.message);else{sessionStorage.removeItem('pending-share');location.href=location.origin+location.pathname+'?open='+encodeURIComponent(data)}}
 return <><header><strong>{doc?.name||'Shared document'}</strong><span>{status}</span>{doc?.permission==='edit'&&<button onClick={()=>void join()}>Sign in / Open for editing</button>}<a href={location.pathname} onClick={()=>sessionStorage.removeItem('pending-share')}>My workspace</a></header>{doc&&<section className="desk shared-desk"><Pages html={doc.html} layout={{...defaultLayout,...doc.layout}} zoom={100}/></section>}</>
}
