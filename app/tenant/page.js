import Link from 'next/link';
import {MessageCircle} from 'lucide-react';
import {need} from '@/lib/auth';
import {Title,Badge,Flash} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,tgl,bstat} from '@/lib/util';
import {waLink} from '@/lib/kost';
export default async function Page({searchParams}){
 const {s,user,p}=await need('tenant');
 const {data:t}=await s.from('tenants').select('*').eq('user_id',user.id).maybeSingle();
 const {data:stays}=t?await s.from('stays').select('*,rooms(room_no,type,price)').eq('tenant_id',t.id).order('id',{ascending:false}):{data:[]};
 const cur=(stays||[]).find(x=>['Menunggu','Aktif'].includes(x.status)),hist=(stays||[]).filter(x=>x!==cur);
 const [b,a]=await Promise.all([t?s.from('bills').select('*').eq('tenant_id',t.id).order('id',{ascending:false}).limit(1):{data:[]},s.from('announcements').select('*').order('id',{ascending:false}).limit(3)]);
 const bill=b.data?.[0];const nama=(t?.name||p?.full_name||'').split(' ')[0]||'Penyewa';
 return <><Title>Halo, {nama}</Title><Flash msg={searchParams.msg}/>
  <div className="mb-6 grid gap-4 md:grid-cols-2">
   <div className={cx.card}><p className="text-sm text-slate-500">Kamar saya</p>
    {cur?<><p className="mt-1 text-2xl font-bold text-slate-900">Kamar {cur.rooms?.room_no}</p><p className="text-slate-500">{cur.rooms?.type} · {rp(cur.rooms?.price)} / bulan</p><p className="mt-1 text-sm text-slate-500">Masuk {tgl(cur.move_in)}</p><div className="mt-2"><Badge s={cur.status}/></div>{cur.status==='Menunggu'&&<p className="mt-2 text-sm text-slate-600">Menunggu konfirmasi pemilik.</p>}</>
    :t?<><p className="mt-1 text-slate-600">Anda belum ditempatkan di kamar. Pemilik akan menempatkan Anda setelah data diri Anda lengkap.</p><div className="mt-3"><a href={waLink('Halo, saya '+t.name+', penyewa KOS GEN Z. Mohon dibantu penempatan kamar.')} target="_blank" rel="noreferrer" className={cx.btn}><MessageCircle size={16}/>Hubungi pemilik</a></div></>
    :<><p className="mt-1 text-slate-600">Data diri Anda belum lengkap.</p><div className="mt-3"><Link href="/tenant/profile" className={cx.btn}>Lengkapi data diri</Link></div></>}</div>
   <div className={cx.card}><p className="text-sm text-slate-500">Tagihan terbaru</p>{bill?<><p className="mt-1 text-2xl font-bold text-slate-900">{rp(bill.amount)}</p><p className="mb-2 text-slate-500">Jatuh tempo {tgl(bill.due_date)}</p><Badge s={bstat(bill)}/></>:<p className="mt-1 text-slate-500">Belum ada tagihan.</p>}<div className="mt-3"><Link href="/tenant/payments" className={cx.btn2}>Lihat pembayaran</Link></div></div></div>
  {hist.length>0&&<><h2 className="mb-3 font-bold text-slate-900">Riwayat tinggal</h2><div className="mb-6 space-y-2">{hist.map(x=><div key={x.id} className={cx.card+' flex items-center justify-between !py-3'}><span>Kamar {x.rooms?.room_no||'-'} · {tgl(x.move_in)}{x.move_out?' sampai '+tgl(x.move_out):''}</span><Badge s={x.status}/></div>)}</div></>}
  <h2 className="mb-3 font-bold text-slate-900">Pengumuman</h2><div className="space-y-3">{(a.data||[]).map(x=><div key={x.id} className={cx.card}><b>{x.title}</b><p className="text-slate-600">{x.body}</p></div>)}{!a.data?.length&&<p className="text-slate-500">Belum ada pengumuman.</p>}</div></>;}
