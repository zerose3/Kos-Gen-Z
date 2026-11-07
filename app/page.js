import Link from 'next/link';
import {Search,CalendarCheck,WalletCards} from 'lucide-react';
import {db} from '@/lib/supabase';
import RoomCard from '@/components/RoomCard';
import {cx} from '@/lib/ui';
export default async function Home({searchParams}){
 const s=db();const {data:{user}}=await s.auth.getUser();
 const {data}=await s.from('rooms').select('*').order('room_no');
 let rooms=data||[];const {type,max,avail}=searchParams;
 if(type)rooms=rooms.filter(r=>r.type===type);
 if(max)rooms=rooms.filter(r=>r.price<=+max);
 if(avail)rooms=rooms.filter(r=>r.status==='Tersedia');
 const sisa=(data||[]).filter(r=>r.status==='Tersedia').length;
 return <>
  <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4"><span className="flex items-center gap-2 text-lg font-extrabold text-slate-900"><span className="h-7 w-7 rounded-lg bg-emerald-500"/>KOS GEN Z</span>
   <div className="flex gap-2">{user?<Link href="/tenant" className={cx.btn}>Dashboard</Link>:<><Link href="/login" className={cx.btn2}>Masuk</Link><Link href="/register" className={cx.btn}>Daftar</Link></>}</div></div></header>
  <section className="bg-navy py-16 text-white"><div className="mx-auto max-w-6xl px-4"><h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-5xl">Temukan tempat tinggal yang nyaman untukmu.</h1>
   <p className="mt-3 max-w-xl text-slate-300">Lihat kamar yang tersedia, daftar online, dan bayar sewa langsung dari HP. Saat ini {sisa} kamar tersedia.</p>
   <form className="mt-8 grid gap-3 rounded-2xl bg-white p-4 text-slate-800 md:grid-cols-4">
    <select name="type" defaultValue={type||''} className={cx.input}><option value="">Semua tipe</option><option>Standar</option><option>Deluxe</option></select>
    <input name="max" type="number" min="0" defaultValue={max||''} placeholder="Harga maksimal" className={cx.input}/>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="avail" value="1" defaultChecked={!!avail}/>Hanya yang tersedia</label>
    <button className={cx.btn}><Search size={16}/>Cari kamar</button></form></div></section>
  <section className="mx-auto max-w-6xl px-4 py-10"><h2 className="mb-5 text-xl font-bold text-slate-900">{rooms.length} kamar ditemukan</h2>
   {rooms.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{rooms.map(r=><RoomCard key={r.id} r={r}/>)}</div>:<p className="text-slate-500">Tidak ada kamar yang cocok dengan pencarian.</p>}</section>
  <section className="mx-auto max-w-6xl px-4 pb-14"><div className="grid gap-5 md:grid-cols-3">{[[Search,'Pilih kamar','Lihat foto, fasilitas, dan harga setiap kamar.'],[CalendarCheck,'Daftar online','Isi data diri, setujui peraturan, dan kamar langsung dipesan.'],[WalletCards,'Bayar mudah','Kirim bukti bayar dan pantau status tagihan Anda.']].map(([I,t,d])=><div key={t} className={cx.card}><I className="mb-3 text-emerald-500"/><b className="text-slate-900">{t}</b><p className="mt-1 text-sm text-slate-500">{d}</p></div>)}</div></section>
  <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">KOS GEN Z · Sistem informasi pengelolaan kos</footer></>;}
