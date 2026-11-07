'use server';
import {need,back} from '@/lib/auth';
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
