import Link from 'next/link';
import {need} from '@/lib/auth';
import {saveRoom,deleteRoom} from '@/actions/owner';
import {Title,Flash,Field,Area,Select} from '@/components/ui';
import RoomCard from '@/components/RoomCard';
import {cx} from '@/lib/ui';
import {photoUrl} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const {data}=await s.from('rooms').select('*').order('room_no');const rooms=data||[];
 const e=rooms.find(r=>String(r.id)===searchParams.edit)||{};
 return <><Title>Kamar</Title><Flash msg={searchParams.msg}/>
  <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rooms.map(r=><div key={r.id}><RoomCard r={r}/><Link href={'/owner/rooms?edit='+r.id} className={cx.btn2+' mt-2 w-full'}>Ubah kamar</Link></div>)}</div>
  <form action={saveRoom} key={e.id||'baru'} className={cx.card+' max-w-xl space-y-4'}><h2 className="font-bold text-slate-900">{e.id?'Ubah kamar '+e.room_no:'Tambah kamar'}</h2>
   <input type="hidden" name="id" defaultValue={e.id||''}/>
   <Field label="Nomor kamar (A01 sampai C99)" name="room_no" defaultValue={e.room_no} required pattern="[A-Ca-c][0-9]{2}"/>
   <Select label="Tipe" name="type" defaultValue={e.type||'Standar'} options={[['Standar','Standar'],['Deluxe','Deluxe']]}/>
   <Field label="Fasilitas (pisahkan dengan koma)" name="facilities" defaultValue={e.facilities} placeholder="Kasur, lemari, AC, WiFi"/>
   <Area label="Deskripsi" name="description" defaultValue={e.description}/>
   <Field label="Harga sewa per bulan" name="price" type="number" min="1" defaultValue={e.price} required/>
   <Select label="Status" name="status" defaultValue={e.status||'Tersedia'} options={[['Tersedia','Tersedia'],['Terisi','Terisi'],['Perbaikan','Perbaikan']]}/>
   {e.photos?.length>0&&<div><p className={cx.label}>Foto saat ini (centang untuk menghapus)</p><div className="grid grid-cols-3 gap-2">{e.photos.map(p=><label key={p} className="relative block"><img src={photoUrl(p)} alt="" className="h-20 w-full rounded-xl object-cover"/><input type="checkbox" name="remove" value={p} className="absolute right-1 top-1"/></label>)}</div></div>}
   <div><label className={cx.label}>Tambah foto (maks. 4 MB per foto)</label><input type="file" name="photos" accept="image/*" multiple className="text-sm"/></div>
   <div className="flex gap-2"><button className={cx.btn}>Simpan</button>{e.id&&<Link href="/owner/rooms" className={cx.btn2}>Batal</Link>}</div></form>
  {e.id&&<form action={deleteRoom} className="mt-3"><input type="hidden" name="id" value={e.id}/><button className={cx.btnRose}>Hapus kamar ini</button></form>}</>;}
