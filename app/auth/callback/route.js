import {NextResponse} from 'next/server';
import {db} from '@/lib/supabase';
export const dynamic='force-dynamic';
export async function GET(req){
 const u=new URL(req.url),code=u.searchParams.get('code'),next=u.searchParams.get('next')||'';
 if(code){const s=db();const {error}=await s.auth.exchangeCodeForSession(code);
  if(!error){await s.rpc('accept_rules');
   const {data:{user}}=await s.auth.getUser();
   const {data:p}=await s.from('profiles').select('role').eq('id',user.id).single();
   const to=p?.role==='owner'?'/owner':(next.startsWith('/')&&!next.startsWith('//')?next:'/tenant');
   return NextResponse.redirect(new URL(to,u.origin));}}
 return NextResponse.redirect(new URL('/login?msg='+encodeURIComponent('Login Google gagal. Coba lagi.'),u.origin));}
