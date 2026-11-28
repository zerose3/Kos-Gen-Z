import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft} from 'lucide-react';
import {need} from '@/lib/auth';
import {saveRoom,deleteRoom} from '@/actions/owner';
import {Flash,Field,Area,Select} from '@/components/ui';
import PhotoPicker from '@/components/PhotoPicker';
import {cx} from '@/lib/ui';
import {FACILITIES,photoUrl} from '@/lib/util';
export default async function Page({params,searchParams}){
 const {s}=await need('owner');const isNew=params.id==='new';
 let e={type:'Standar',status:'Tersedia',photos:[]};
 if(!isNew){const {data}=await s.from('rooms').select('*').eq('id',params.id).maybeSingle();if(!data)notFound();e=data;}
 const {count}=isNew?{count:0}:await s.from('stays').select('id',{count:'exact',head:true}).eq('room_id',e.id).in('status',['Menunggu','Aktif']);
 const have=(e.facilities||'').split(',').map(x=>x.trim()).filter(Boolean);
 const extra=have.filter(x=>!FACILITIES.includes(x)).join(', ');
 return <><Link href="/owner/rooms" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/>Kembali ke daftar kamar</Link>
  <h1 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">{isNew?'Tambah kamar':'Ubah kamar '+e.room_no}</h1><Flash msg={searchParams.msg}/>
  <form action={saveRoom} className="space-y-6"><input type="hidden" name="id" value={e.id||''}/>
   <section className={cx.card+' space-y-4'}><h2 className="font-bold text-slate-900">Informasi kamar</h2>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Nomor kamar (A01 sampai C99)" name="room_no" defaultValue={e.room_no} required pattern="[A-Ca-c][0-9]{2}"/>
     <Select label="Tipe" name="type" defaultValue={e.type} options={[['Standar','Standar'],['Deluxe','Deluxe']]}/>
     <Field label="Harga sewa per bulan (Rp)" name="price" type="number" min="1" defaultValue={e.price} required/>
     <div><Select label="Status" name="status" defaultValue={e.status} disabled={count>0} options={[['Tersedia','Tersedia'],['Dipesan','Dipesan'],['Terisi','Terisi'],['Perbaikan','Perbaikan']]}/>{count>0&&<p className="mt-1 text-xs text-slate-500">Status diatur otomatis selama ada pemesanan atau penghuni.</p>}</div></div>
    <Area label="Deskripsi" name="description" defaultValue={e.description||''}/></section>
   <section className={cx.card+' space-y-4'}><h2 className="font-bold text-slate-900">Fasilitas</h2>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{FACILITIES.map(f=><label key={f} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" name="fac" value={f} defaultChecked={have.includes(f)}/>{f}</label>)}</div>
    <Field label="Fasilitas tambahan (pisahkan dengan koma)" name="fac_extra" defaultValue={extra} placeholder="Balkon, TV, Dispenser" required={false}/></section>
   <section className={cx.card+' space-y-4'}><h2 className="font-bold text-slate-900">Foto kamar</h2>
    {e.photos?.length>0&&<div><p className={cx.label}>Foto saat ini. Pilih satu sebagai sampul, centang untuk menghapus.</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{e.photos.map((p,i)=><div key={p} className="rounded-xl border border-slate-200 p-2"><img src={photoUrl(p)} alt="" className="h-28 w-full rounded-lg object-cover"/><div className="mt-2 flex items-center justify-between text-xs"><label className="flex items-center gap-1"><input type="radio" name="cover" value={p} defaultChecked={i===0}/>Sampul</label><label className="flex items-center gap-1 text-rose-600"><input type="checkbox" name="remove" value={p}/>Hapus</label></div></div>)}</div></div>}
    <PhotoPicker/></section>
   <div className="flex flex-wrap gap-2"><button className={cx.btn}>Simpan kamar</button><Link href="/owner/rooms" className={cx.btn2}>Batal</Link></div></form>
  {!isNew&&<form action={deleteRoom} className="mt-6"><input type="hidden" name="id" value={e.id}/><button className={cx.btnRose} disabled={count>0}>Hapus kamar ini</button>{count>0&&<p className="mt-1 text-sm text-slate-500">Kamar masih dipesan atau dihuni, tidak bisa dihapus.</p>}</form>}</>;}
