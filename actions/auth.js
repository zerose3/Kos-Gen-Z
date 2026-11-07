'use server';
import {redirect} from 'next/navigation';
import {db} from '@/lib/supabase';
import {back} from '@/lib/auth';
export async function login(fd){
 if(!fd.get('rules'))return back('/login','Anda harus menyetujui peraturan kost.');
 const s=db();
 const {data,error}=await s.auth.signInWithPassword({email:fd.get('email'),password:fd.get('password')});
 if(error)return back('/login','Email atau password salah.');
 await s.rpc('accept_rules');
 const {data:p}=await s.from('profiles').select('role').eq('id',data.user.id).single();
 redirect(p.role==='owner'?'/owner':'/tenant');}
export async function register(fd){
 const v=Object.fromEntries(fd),to='/register?room='+(v.room_id||'');
 const bad=p=>back('/register',p);
 if(!v.rules)return bad('Anda harus menyetujui peraturan kost.');
 if(!/^\d{16}$/.test(v.nik))return bad('NIK harus 16 digit angka.');
 if(!/^08\d{8,11}$/.test(v.phone)||!/^08\d{8,11}$/.test(v.emergency_phone))return bad('No. HP harus diawali 08 (10 sampai 13 digit).');
 if((v.password||'').length<6)return bad('Password minimal 6 karakter.');
 const s=db();
 let {data:{session}}=await s.auth.getSession();
 if(!session){const {data,error}=await s.auth.signUp({email:v.email,password:v.password,options:{data:{full_name:v.name}}});
  if(error)return bad(error.message);
  session=data.session;
  if(!session)return bad('Akun dibuat, tetapi belum aktif. Matikan "Confirm email" di Supabase, lalu masuk.');}
 const {error}=await s.rpc('register_tenant',{p_nik:v.nik,p_name:v.name,p_gender:v.gender,p_phone:v.phone,p_email:v.email,p_address:v.address,p_occupation:v.occupation,p_emergency_name:v.emergency_name,p_emergency_phone:v.emergency_phone,p_room_id:+v.room_id,p_move_in:v.move_in});
 if(error)return bad(/duplicate|check/.test(error.message)?'NIK sudah terdaftar atau data tidak valid.':error.message);
 await s.rpc('accept_rules');
 redirect('/tenant');}
export async function logout(){await db().auth.signOut();redirect('/');}
