import {need} from '@/lib/auth';
import {submitProof} from '@/actions/tenant';
import {Title,Flash,Field,Select,Badge} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,tgl,today,bstat} from '@/lib/util';
export default async function Page({searchParams}){
 const {s,user}=await need('tenant');
 const {data:t}=await s.from('tenants').select('id').eq('user_id',user.id).maybeSingle();
 const {data}=t?await s.from('bills').select('*').eq('tenant_id',t.id).order('id',{ascending:false}):{data:[]};
 return <><Title>Pembayaran</Title><Flash msg={searchParams.msg}/>{!data?.length&&<p className="text-slate-500">Belum ada tagihan.</p>}
  <div className="space-y-4">{(data||[]).map(b=><div key={b.id} className={cx.card}><div className="flex items-center justify-between"><b className="text-xl text-slate-900">{rp(b.amount)}</b><Badge s={bstat(b)}/></div><p className="text-slate-500">{b.note} · periode {b.period} · jatuh tempo {tgl(b.due_date)}</p>
   {b.status==='Belum Bayar'&&<details className="mt-3"><summary className={cx.btn+' cursor-pointer'}>Kirim bukti bayar</summary>
    <form action={submitProof} className="mt-3 max-w-md space-y-3"><input type="hidden" name="id" value={b.id}/><Select label="Metode" name="method" options={[['Transfer Bank','Transfer Bank'],['Tunai','Tunai']]}/><Field label="Tanggal bayar" name="paid_at" type="date" defaultValue={today()} required/><Field label="Jumlah dibayar" name="paid_amount" type="number" min="1" defaultValue={b.amount} required/>
     <div><label className={cx.label}>Foto bukti (gambar atau PDF, maks. 4 MB)</label><input type="file" name="proof" accept="image/*,.pdf" className="text-sm"/></div><button className={cx.btn}>Kirim</button></form></details>}</div>)}</div></>;}
