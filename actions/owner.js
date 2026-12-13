'use server';
import {revalidatePath} from 'next/cache';
import {need,back} from '@/lib/auth';
import {generateBills} from '@/lib/bills';
import {bulan} from '@/lib/util';
const ext=n=>((n.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg');
export async function saveRoom(fd){
 const {s}=await need('owner');const id=fd.get('id'),here=id?'/owner/rooms/'+id:'/owner/rooms/new';
 const no=String(fd.get('room_no')||'').toUpperCase().trim();
 if(!/^[A-C][0-9]{2}$/.test(no)||!(+fd.get('price')>0))return back(here,'Nomor kamar harus A01 sampai C99 dan harga wajib diisi.');
 const fac=[...fd.getAll('fac'),...String(fd.get('fac_extra')||'').split(',').map(x=>x.trim()).filter(Boolean)];
 const row={room_no:no,type:fd.get('type'),description:fd.get('description'),facilities:fac.join(', '),price:+fd.get('price'),status:fd.get('status')};
 if(id){const {count}=await s.from('stays').select('id',{count:'exact',head:true}).eq('room_id',id).in('status',['Menunggu','Aktif']);if(count||!row.status)delete row.status;}
 else if(!row.status)row.status='Tersedia';
 let photos=[];
 if(id){const {data:r}=await s.from('rooms').select('photos').eq('id',id).single();const rm=fd.getAll('remove');
  photos=(r?.photos||[]).filter(p=>!rm.includes(p));if(rm.length)await s.storage.from('room-photos').remove(rm);}
 const fails=[];
 for(const f of fd.getAll('photos')){
  if(!f.size)continue;
  if(f.size>4e6){fails.push(f.name+' (lebih dari 4 MB)');continue;}
  if(!f.type.startsWith('image/')){fails.push(f.name+' (bukan gambar)');continue;}
  const path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext(f.name);
  const {error}=await s.storage.from('room-photos').upload(path,f,{contentType:f.type});
  if(error)fails.push(f.name+' ('+error.message+')');else photos.push(path);}
 const cover=fd.get('cover');if(cover&&photos.includes(cover))photos=[cover,...photos.filter(p=>p!==cover)];
 row.photos=photos;
 const {error}=id?await s.from('rooms').update(row).eq('id',id):await s.from('rooms').insert(row);
 if(error)return back(here,error.code==='23505'?'Nomor kamar sudah dipakai.':'Gagal menyimpan kamar.');
 revalidatePath('/');
 return back('/owner/rooms',fails.length?'Kamar disimpan, tetapi foto ini gagal: '+fails.join('; '):'Kamar disimpan.');}
export async function deleteRoom(fd){
 const {s}=await need('owner');const id=+fd.get('id');
 const {count}=await s.from('stays').select('id',{count:'exact',head:true}).eq('room_id',id).in('status',['Menunggu','Aktif']);
 if(count)return back('/owner/rooms/'+id,'Kamar masih dipesan atau dihuni, tidak bisa dihapus.');
 const {data:r}=await s.from('rooms').select('photos').eq('id',id).single();
 const {error}=await s.from('rooms').delete().eq('id',id);
 if(error)return back('/owner/rooms/'+id,'Kamar tidak bisa dihapus.');
 if(r?.photos?.length)await s.storage.from('room-photos').remove(r.photos);
 revalidatePath('/');return back('/owner/rooms','Kamar dihapus.');}
export async function saveTenant(fd){
 const {s}=await need('owner');const id=+fd.get('id'),v=Object.fromEntries(fd),here='/owner/tenants?edit='+id;
 if(!/^\d{16}$/.test(v.nik)||!/^08\d{8,11}$/.test(v.phone)||!/^08\d{8,11}$/.test(v.emergency_phone))return back(here,'NIK harus 16 digit dan No. HP diawali 08.');
 const {error}=await s.from('tenants').update({nik:v.nik,name:v.name,gender:v.gender,phone:v.phone,email:v.email,address:v.address,occupation:v.occupation,emergency_name:v.emergency_name,emergency_phone:v.emergency_phone}).eq('id',id);
 return back(here,error?'NIK sudah dipakai penyewa lain.':'Data penyewa disimpan.');}
export async function reviewStay(fd){
 const {s}=await need('owner');const ok=fd.get('approve')==='1';
 const {error}=await s.rpc('review_stay',{p_stay:+fd.get('id'),p_approve:ok});revalidatePath('/');
 return back('/owner/tenants',error?'Gagal memproses pemesanan.':(ok?'Pemesanan disetujui.':'Pemesanan ditolak.'));}
export async function endStay(fd){
 const {s}=await need('owner');const id=+fd.get('id'),out=fd.get('move_out');
 const {data:st}=await s.from('stays').select('room_id,status,move_in,tenant_id').eq('id',id).single();
 const here='/owner/tenants?edit='+st?.tenant_id;
 if(!st||st.status!=='Aktif')return back('/owner/tenants','Masa tinggal tidak ditemukan.');
 if(!out||out<st.move_in)return back(here,'Tanggal keluar tidak boleh sebelum tanggal masuk.');
 await s.from('stays').update({status:'Selesai',move_out:out}).eq('id',id);
 if(st.room_id)await s.from('rooms').update({status:'Tersedia'}).eq('id',st.room_id);
 revalidatePath('/');return back('/owner/tenants','Masa tinggal diakhiri, kamar kembali tersedia.');}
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
export async function assignRoom(fd){
 const {s}=await need('owner');
 const {error}=await s.rpc('assign_room',{p_tenant:+fd.get('tenant_id'),p_room:+fd.get('room_id'),p_move_in:fd.get('move_in')});
 revalidatePath('/');
 const m=error?.message||'';
 return back('/owner/tenants',error?(/tidak tersedia/.test(m)?'Kamar tidak tersedia.':/one_open_stay_per_tenant/.test(m)?'Penyewa sudah punya kamar.':'Gagal menempatkan penyewa.'):'Penyewa berhasil ditempatkan di kamar.');}
export async function saveExpense(fd){
 const {s}=await need('owner');const id=fd.get('id'),here='/owner/expenses';
 const row={expense_date:fd.get('expense_date'),category:fd.get('category'),description:String(fd.get('description')||'').trim(),amount:+fd.get('amount')};
 if(!row.expense_date||!row.description||!(row.amount>0))return back(id?here+'?edit='+id:here,'Tanggal, keterangan, dan jumlah wajib diisi.');
 const {error}=id?await s.from('expenses').update(row).eq('id',id):await s.from('expenses').insert(row);
 revalidatePath('/owner');
 return back(here+'?m='+row.expense_date.slice(0,7),error?'Gagal menyimpan pengeluaran.':'Pengeluaran disimpan.');}
export async function deleteExpense(fd){
 const {s}=await need('owner');await s.from('expenses').delete().eq('id',+fd.get('id'));
 revalidatePath('/owner');return back('/owner/expenses','Pengeluaran dihapus.');}
