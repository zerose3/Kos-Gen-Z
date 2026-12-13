import {need} from '@/lib/auth';
import {createComplaint} from '@/actions/tenant';
import {Title,Flash,Area,Select,Badge} from '@/components/ui';
import {cx} from '@/lib/ui';
import {tgl} from '@/lib/util';
export default async function Page({searchParams}){
 const {s,user}=await need('tenant');
 const {data:t}=await s.from('tenants').select('id').eq('user_id',user.id).maybeSingle();
 const {data}=t?await s.from('complaints').select('*').eq('tenant_id',t.id).order('id',{ascending:false}):{data:[]};
 return <><Title>Keluhan</Title><Flash msg={searchParams.msg}/>
  <form action={createComplaint} className={cx.card+' mb-6 max-w-xl space-y-4'}><Select label="Jenis" name="type" options={[['Keluhan','Keluhan'],['Informasi','Permintaan informasi']]}/><Area label="Isi pesan" name="message" required/>
   <div><label className={cx.label}>Lampiran (opsional, gambar atau PDF, maks. 4 MB)</label><input type="file" name="file" accept="image/*,.pdf" className="text-sm"/></div><button className={cx.btn}>Kirim</button></form>
  <div className="space-y-3">{(data||[]).map(c=><div key={c.id} className={cx.card}><div className="flex items-center gap-2"><Badge s={c.status}/><span className="text-sm text-slate-500">{c.type} · {tgl(c.created_at?.slice(0,10))}</span></div><p className="mt-2">{c.message}</p>{c.response&&<p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800"><b>Tanggapan:</b> {c.response}</p>}</div>)}</div></>;}
