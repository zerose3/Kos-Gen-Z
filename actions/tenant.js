'use server';
import {revalidatePath} from 'next/cache';
import {need,back} from '@/lib/auth';
import {today} from '@/lib/util';
async function up(s,bucket,uid,f){
 if(!f||!f.size)return null;
 if(f.size>4e6||!/^(image\/|application\/pdf)/.test(f.type))return false;
 const path=uid+'/'+Date.now()+'-'+f.name.replace(/[^a-zA-Z0-9._-]/g,'_');
 const {error}=await s.storage.from(bucket).upload(path,f,{contentType:f.type});
 return error?false:path;}
export async function submitProof(fd){
 const {s,user}=await need('tenant');
 const path=await up(s,'payment-proofs',user.id,fd.get('proof'));
 if(path===false)return back('/tenant/payments','Bukti harus gambar atau PDF maksimal 4 MB.');
 const {error}=await s.rpc('submit_payment',{p_bill:+fd.get('id'),p_method:fd.get('method'),p_date:fd.get('paid_at'),p_amount:+fd.get('paid_amount'),p_path:path});
 return back('/tenant/payments',error?'Gagal mengirim bukti.':'Bukti terkirim, menunggu verifikasi pemilik.');}
export async function createComplaint(fd){
 const {s,user}=await need('tenant');
 const {data:t}=await s.from('tenants').select('id').eq('user_id',user.id).maybeSingle();
 if(!t)return back('/tenant/complaints','Lengkapi data diri terlebih dahulu.');
 const path=await up(s,'complaint-attachments',user.id,fd.get('file'));
 if(path===false)return back('/tenant/complaints','Lampiran harus gambar atau PDF maksimal 4 MB.');
 const {error}=await s.from('complaints').insert({tenant_id:t.id,type:fd.get('type'),message:fd.get('message'),attachment_path:path});
 return back('/tenant/complaints',error?'Gagal mengirim.':'Pesan terkirim.');}
export async function bookRoom(fd){
 const {s}=await need('tenant');const v=Object.fromEntries(fd),here='/rooms/'+v.room_id+'/book';
 if(!/^\d{16}$/.test(v.nik))return back(here,'NIK harus 16 digit angka.');
 if(!/^08\d{8,11}$/.test(v.phone)||!/^08\d{8,11}$/.test(v.emergency_phone))return back(here,'No. HP harus diawali 08 (10 sampai 13 digit).');
 if(!v.move_in||v.move_in<today())return back(here,'Tanggal masuk tidak boleh sebelum hari ini.');
 const {error}=await s.rpc('book_room',{p_nik:v.nik,p_name:v.name.trim(),p_gender:v.gender,p_phone:v.phone,p_email:'',p_address:v.address,p_occupation:v.occupation,p_emergency_name:v.emergency_name,p_emergency_phone:v.emergency_phone,p_room_id:+v.room_id,p_move_in:v.move_in});
 if(error){const m=error.message||'';
  return back(here,/one_open_stay_per_tenant/.test(m)?'Anda masih punya pemesanan yang sedang berjalan.':/tenants_nik_key/.test(m)?'NIK sudah dipakai akun lain.':/tidak tersedia|one_open_stay_per_room/.test(m)?'Kamar sudah tidak tersedia.':'Gagal memesan kamar.');}
 revalidatePath('/');return back('/tenant','Pemesanan terkirim. Menunggu persetujuan pemilik.');}
export async function cancelBooking(fd){
 const {s}=await need('tenant');
 const {error}=await s.rpc('cancel_booking',{p_stay:+fd.get('id')});revalidatePath('/');
 return back('/tenant',error?'Pemesanan tidak bisa dibatalkan.':'Pemesanan dibatalkan.');}
