'use server';
import {redirect} from 'next/navigation';
import {headers} from 'next/headers';
import {db} from '@/lib/supabase';
import {back} from '@/lib/auth';
const safe=n=>n&&n.startsWith('/')&&!n.startsWith('//')?n:'';
const qs=n=>n?'?next='+encodeURIComponent(n):'';
export async function login(fd){
 const next=safe(fd.get('next')),to='/login'+qs(next);
 if(!fd.get('rules'))return back(to,'Anda harus menyetujui peraturan kost.');
 const s=db();
 const {data,error}=await s.auth.signInWithPassword({email:fd.get('email'),password:fd.get('password')});
 if(error)return back(to,'Email atau password salah.');
 await s.rpc('accept_rules');
 const {data:p}=await s.from('profiles').select('role').eq('id',data.user.id).single();
 redirect(p.role==='owner'?'/owner':next||'/tenant');}
export async function register(fd){
 const v=Object.fromEntries(fd),next=safe(v.next),to='/register'+qs(next);
 if(!v.rules)return back(to,'Anda harus menyetujui peraturan kost.');
 if(!v.name?.trim())return back(to,'Nama wajib diisi.');
 if((v.password||'').length<6)return back(to,'Password minimal 6 karakter.');
 const s=db();
 const {data,error}=await s.auth.signUp({email:v.email,password:v.password,options:{data:{full_name:v.name.trim()}}});
 if(error)return back(to,error.message);
 if(!data.session)return back(to,'Akun dibuat, tetapi belum aktif. Matikan "Confirm email" di Supabase, lalu masuk.');
 await s.rpc('accept_rules');
 redirect(next||'/tenant');}
export async function google(fd){
 const next=safe(fd.get('next')),to=(fd.get('from')==='register'?'/register':'/login')+qs(next);
 if(!fd.get('rules'))return back(to,'Anda harus menyetujui peraturan kost.');
 const h=headers(),origin=(h.get('x-forwarded-proto')||'http')+'://'+h.get('host');
 const {data,error}=await db().auth.signInWithOAuth({provider:'google',options:{redirectTo:origin+'/auth/callback'+qs(next)}});
 if(error||!data?.url)return back(to,'Login Google belum siap. Pastikan Google sudah diaktifkan di Supabase.');
 redirect(data.url);}
export async function logout(){await db().auth.signOut();redirect('/');}
