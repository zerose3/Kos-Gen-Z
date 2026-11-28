import {redirect} from 'next/navigation';
import {db} from '@/lib/supabase';
export const back=(p,m)=>redirect(p+(p.includes('?')?'&':'?')+new URLSearchParams({msg:m}));
export async function me(){const s=db();const {data:{user}}=await s.auth.getUser();
 if(!user)return {s,user:null,p:null};
 const {data:p}=await s.from('profiles').select('role,full_name').eq('id',user.id).maybeSingle();
 return {s,user,p};}
export async function need(role){const m=await me();
 if(!m.user)redirect('/login');
 if(m.p?.role!==role)redirect(m.p?.role==='owner'?'/owner':'/tenant');
 return m;}
