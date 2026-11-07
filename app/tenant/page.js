import Link from 'next/link';
import {need} from '@/lib/auth';
import {Title,Badge} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,tgl,bstat} from '@/lib/util';
export default async function Page(){
 const {s,user}=await need('tenant');
 const {data:t}=await s.from('tenants').select('*,rooms(*)').eq('user_id',user.id).maybeSingle();
 if(!t)return <><Title>Dashboard</Title><div className={cx.card}>Data diri Anda belum lengkap. <Link href="/register" className="font-semibold text-emerald-600">Lengkapi pendaftaran</Link></div></>;
 const [b,a]=await Promise.all([s.from('bills').select('*').eq('tenant_id',t.id).order('id',{ascending:false}).limit(1),s.from('announcements').select('*').order('id',{ascending:false}).limit(3)]);
 const bill=b.data?.[0];
 return <><Title>Halo, {t.name.split(' ')[0]}</Title>
  <div className="mb-6 grid gap-4 md:grid-cols-2"><div className={cx.card}><p className="text-sm text-slate-500">Kamar saya</p><p className="mt-1 text-2xl font-bold text-slate-900">{t.rooms?'Kamar '+t.rooms.room_no:'Belum ada kamar'}</p>{t.rooms&&<p className="text-slate-500">{t.rooms.type} · {rp(t.rooms.price)} / bulan</p>}</div>
   <div className={cx.card}><p className="text-sm text-slate-500">Tagihan terbaru</p>{bill?<><p className="mt-1 text-2xl font-bold text-slate-900">{rp(bill.amount)}</p><p className="mb-2 text-slate-500">Jatuh tempo {tgl(bill.due_date)}</p><Badge s={bstat(bill)}/></>:<p className="mt-1 text-slate-500">Belum ada tagihan.</p>}<div className="mt-3"><Link href="/tenant/payments" className={cx.btn2}>Lihat pembayaran</Link></div></div></div>
  <h2 className="mb-3 font-bold text-slate-900">Pengumuman</h2><div className="space-y-3">{(a.data||[]).map(x=><div key={x.id} className={cx.card}><b>{x.title}</b><p className="text-slate-600">{x.body}</p></div>)}{!a.data?.length&&<p className="text-slate-500">Belum ada pengumuman.</p>}</div></>;}
