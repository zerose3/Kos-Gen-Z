'use server';
import {revalidatePath} from 'next/cache';
import {need,back} from '@/lib/auth';
import {generateBills} from '@/lib/bills';
import {bulan} from '@/lib/util';
export async function saveRoom(fd){
 const {s}=await need('owner');const id=fd.get('id');
 const row={room_no:String(fd.get('room_no')).toUpperCase(),type:fd.get('type'),description:fd.get('description'),facilities:fd.get('facilities'),price:+fd.get('price'),status:fd.get('status')};
 let photos=[];
 if(id){const {data:r}=await s.from('rooms').select('photos').eq('id',id).single();const rm=fd.getAll('remove');
  photos=(r?.photos||[]).filter(p=>!rm.includes(p));if(rm.length)await s.storage.from('room-photos').remove(rm);}
 for(const f of fd.getAll('photos')){
  if(!f.size||f.size>4e6||!f.type.startsWith('image/'))continue;
  const path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+f.name.split('.').pop();
  const {error}=await s.storage.from('room-photos').upload(path,f,{contentType:f.type});if(!error)photos.push(path);}
 row.photos=photos;
 const {error}=id?await s.from('rooms').update(row).eq('id',id):await s.from('rooms').insert(row);
 revalidatePath('/owner/rooms');revalidatePath('/');
 return back('/owner/rooms',error?'Gagal menyimpan: nomor kamar A01 sampai C99, harga wajib, dan nomor tidak boleh kembar.':'Kamar disimpan.');}
export async function deleteRoom(fd){
 const {s}=await need('owner');const id=+fd.get('id');
 const {count}=await s.from('tenants').select('id',{count:'exact',head:true}).eq('room_id',id);
 if(count)return back('/owner/rooms','Kamar masih dihuni, tidak bisa dihapus.');
 await s.from('rooms').delete().eq('id',id);revalidatePath('/');
 return back('/owner/rooms','Kamar dihapus.');}
export async function saveTenant(fd){
 const {s}=await need('owner');const id=+fd.get('id'),v=Object.fromEntries(fd);
 if(!/^\d{16}$/.test(v.nik)||!/^08\d{8,11}$/.test(v.phone)||!/^08\d{8,11}$/.test(v.emergency_phone))return back('/owner/tenants','NIK harus 16 digit dan No. HP diawali 08.');
 const {data:t}=await s.from('tenants').select('room_id').eq('id',id).single();
 const out=v.move_out||null,status=out?'Keluar':'Aktif',nr=status==='Aktif'&&v.room_id?+v.room_id:null;
 if(nr&&nr!==t.room_id){const {data:r}=await s.from('rooms').select('status').eq('id',nr).single();if(r?.status!=='Tersedia')return back('/owner/tenants','Kamar yang dipilih tidak tersedia.');}
 const {error}=await s.from('tenants').update({nik:v.nik,name:v.name,gender:v.gender,phone:v.phone,email:v.email,address:v.address,occupation:v.occupation,emergency_name:v.emergency_name,emergency_phone:v.emergency_phone,move_in:v.move_in,move_out:out,status,room_id:nr}).eq('id',id);
 if(error)return back('/owner/tenants','NIK sudah dipakai penghuni lain.');
 if(t.room_id&&t.room_id!==nr)await s.from('rooms').update({status:'Tersedia'}).eq('id',t.room_id);
 if(nr)await s.from('rooms').update({status:'Terisi'}).eq('id',nr);
 revalidatePath('/');return back('/owner/tenants','Data penghuni disimpan.');}
export async function createBill(fd){
 const {s}=await need('owner');
 const {error}=await s.from('bills').insert({tenant_id:+fd.get('tenant_id'),period:fd.get('period'),amount:+fd.get('amount'),due_date:fd.get('due_date'),note:fd.get('note')});
 return back('/owner/payments',error?'Gagal: periode ini sudah punya tagihan atau data tidak lengkap.':'Tagihan dibuat.');}
export async function genBills(){
 const {s}=await need('owner');const n=await generateBills(s,bulan());
 return back('/owner/payments',n<0?'Gagal membuat tagihan.':'Tagihan bulan ini dibuat untuk '+n+' penghuni aktif (yang sudah ada dilewati).');}
export async function verifyBill(fd){
 const {s}=await need('owner');
 await s.from('bills').update({status:'Lunas'}).eq('id',+fd.get('id')).eq('status','Menunggu Verifikasi');
 return back('/owner/payments','Tagihan ditandai Lunas.');}
export async function deleteBill(fd){
 const {s}=await need('owner');await s.from('bills').delete().eq('id',+fd.get('id'));
 return back('/owner/payments','Tagihan dihapus.');}
export async function respondComplaint(fd){
 const {s}=await need('owner');
 await s.from('complaints').update({response:fd.get('response'),status:fd.get('status'),responded_at:new Date().toISOString()}).eq('id',+fd.get('id'));
 return back('/owner/complaints','Tanggapan disimpan.');}
export async function saveAnnouncement(fd){
 const {s}=await need('owner');
 const {error}=await s.from('announcements').insert({title:fd.get('title'),body:fd.get('body')});
 return back('/owner/announcements',error?'Gagal menerbitkan.':'Pengumuman diterbitkan.');}
export async function deleteAnnouncement(fd){
 const {s}=await need('owner');await s.from('announcements').delete().eq('id',+fd.get('id'));
 return back('/owner/announcements','Pengumuman dihapus.');}
