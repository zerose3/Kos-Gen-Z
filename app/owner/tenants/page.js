import Link from 'next/link';
import {need} from '@/lib/auth';
import {saveTenant,reviewStay,endStay,assignRoom} from '@/actions/owner';
import {Title,Flash,Field,Select,Badge,Table} from '@/components/ui';
import {cx} from '@/lib/ui';
import {tgl,today,rp} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const [t,st,rm]=await Promise.all([s.from('tenants').select('*').order('id',{ascending:false}),s.from('stays').select('*,rooms(room_no)').order('id',{ascending:false}),s.from('rooms').select('id,room_no,type,price,status').order('room_no')]);
 const tenants=t.data||[],stays=st.data||[],free=(rm.data||[]).filter(r=>r.status==='Tersedia');
 const by=id=>stays.filter(x=>x.tenant_id===id);
 const open=id=>by(id).find(x=>['Menunggu','Aktif'].includes(x.status));
 const pend=stays.filter(x=>x.status==='Menunggu').map(x=>({...x,t:tenants.find(y=>y.id===x.tenant_id)}));
 const waiting=tenants.filter(x=>!open(x.id));
 const e=tenants.find(x=>String(x.id)===searchParams.edit);
 return <><Title>Penyewa</Title><Flash msg={searchParams.msg}/>
  {pend.length>0&&<><h2 className="mb-3 font-bold text-slate-900">Pemesanan menunggu persetujuan ({pend.length})</h2><div className="mb-6 grid gap-4 md:grid-cols-2">{pend.map(x=><div key={x.id} className={cx.card}>
   <div className="flex items-center justify-between"><b className="text-slate-900">{x.t?.name}</b><Badge s="Menunggu"/></div>
   <p className="mt-1 text-sm text-slate-500">Kamar {x.rooms?.room_no} · masuk {tgl(x.move_in)}</p><p className="text-sm text-slate-500">NIK {x.t?.nik} · HP {x.t?.phone}</p>
   <form action={reviewStay} className="mt-3 flex gap-2"><input type="hidden" name="id" value={x.id}/><button name="approve" value="1" className={cx.btn}>Setujui</button><button name="approve" value="0" className={cx.btnRose}>Tolak</button></form></div>)}</div></>}
  <h2 className="mb-3 font-bold text-slate-900">Belum punya kamar ({waiting.length})</h2>
  {waiting.length===0?<p className="mb-6 text-sm text-slate-500">Semua penyewa sudah punya kamar. Penyewa baru muncul di sini setelah mengisi data diri.</p>:<div className="mb-6 grid gap-4 md:grid-cols-2">{waiting.map(x=><div key={x.id} className={cx.card}>
   <b className="text-slate-900">{x.name}</b><p className="text-sm text-slate-500">NIK {x.nik} · HP {x.phone}</p><p className="text-sm text-slate-500">{x.occupation}, {x.address}</p>
   <form action={assignRoom} className="mt-3 space-y-3"><input type="hidden" name="tenant_id" value={x.id}/>
    <Select label="Tempatkan di kamar" name="room_id" options={free.map(r=>[r.id,r.room_no+' · '+r.type+' · '+rp(r.price)])}/>
    <Field label="Tanggal masuk" name="move_in" type="date" defaultValue={today()} required/>
    <button className={cx.btn} disabled={!free.length}>Tempatkan</button>{!free.length&&<p className="text-xs text-slate-500">Tidak ada kamar yang tersedia.</p>}</form></div>)}</div>}
  <h2 className="mb-3 font-bold text-slate-900">Daftar penyewa</h2>
  <Table head={['Nama','Kamar saat ini','No. HP','Status','Riwayat','']}>{tenants.map(x=>{const o=open(x.id);return <tr key={x.id}><td className={cx.td}><b>{x.name}</b><br/><span className="text-xs text-slate-500">NIK {x.nik}</span></td><td className={cx.td}>{o?.rooms?.room_no||'-'}</td><td className={cx.td}>{x.phone}</td><td className={cx.td}>{o?<Badge s={o.status}/>:<span className="text-slate-400">Tidak aktif</span>}</td><td className={cx.td}>{by(x.id).length}x tinggal</td><td className={cx.td}><Link href={'/owner/tenants?edit='+x.id} className={cx.btn2}>Detail</Link></td></tr>;})}</Table>
  {e&&<div className="mt-6 grid gap-5 lg:grid-cols-2">
   <form action={saveTenant} key={e.id} className={cx.card+' space-y-4'}><h2 className="font-bold text-slate-900">Data {e.name}</h2><input type="hidden" name="id" value={e.id}/>
    <Field label="NIK" name="nik" defaultValue={e.nik} required pattern="[0-9]{16}"/><Field label="Nama" name="name" defaultValue={e.name} required/>
    <Select label="Jenis kelamin" name="gender" defaultValue={e.gender} options={[['L','Laki-laki'],['P','Perempuan']]}/><Field label="No. HP" name="phone" defaultValue={e.phone} required pattern="08[0-9]{8,11}"/>
    <Field label="Email" name="email" type="email" defaultValue={e.email||''} required={false}/><Field label="Alamat asal" name="address" defaultValue={e.address} required/><Field label="Pekerjaan" name="occupation" defaultValue={e.occupation} required/>
    <Field label="Kontak darurat" name="emergency_name" defaultValue={e.emergency_name} required/><Field label="HP kontak darurat" name="emergency_phone" defaultValue={e.emergency_phone} required pattern="08[0-9]{8,11}"/>
    <div className="flex gap-2"><button className={cx.btn}>Simpan</button><Link href="/owner/tenants" className={cx.btn2}>Tutup</Link></div></form>
   <div className="space-y-4"><div className={cx.card+' !p-0 overflow-x-auto'}><h2 className="p-5 pb-2 font-bold text-slate-900">Riwayat tinggal</h2><table className="w-full min-w-[420px]"><thead className="border-y border-slate-100 bg-slate-50"><tr>{['Kamar','Masuk','Keluar','Status'].map(h=><th key={h} className={cx.th}>{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{by(e.id).map(x=><tr key={x.id}><td className={cx.td}>{x.rooms?.room_no||'-'}</td><td className={cx.td}>{tgl(x.move_in)}</td><td className={cx.td}>{tgl(x.move_out)}</td><td className={cx.td}><Badge s={x.status}/></td></tr>)}</tbody></table></div>
    {by(e.id).filter(x=>x.status==='Aktif').map(x=><form key={x.id} action={endStay} className={cx.card+' space-y-3'}><h3 className="font-bold text-slate-900">Akhiri masa tinggal (kamar {x.rooms?.room_no})</h3><input type="hidden" name="id" value={x.id}/><Field label="Tanggal keluar" name="move_out" type="date" defaultValue={today()} required/><button className={cx.btnRose}>Akhiri masa tinggal</button></form>)}</div></div>}</>;}
