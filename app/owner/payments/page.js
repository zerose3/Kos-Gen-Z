import {need} from '@/lib/auth';
import {createBill,genBills,verifyBill,deleteBill} from '@/actions/owner';
import {Title,Flash,Field,Select,Badge,Table} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,tgl,bulan,bstat} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const [b,t]=await Promise.all([s.from('bills').select('*,tenants(name)').order('id',{ascending:false}),s.from('stays').select('tenant_id,tenants(name)').eq('status','Aktif')]);
 const rows=b.data||[],paths=rows.map(x=>x.proof_path).filter(Boolean);
 const urls={};if(paths.length){const {data}=await s.storage.from('payment-proofs').createSignedUrls(paths,3600);(data||[]).forEach(x=>{urls[x.path]=x.signedUrl;});}
 return <><Title>Pembayaran</Title><Flash msg={searchParams.msg}/>
  <div className="mb-6 grid gap-5 md:grid-cols-2">
   <div className={cx.card}><h2 className="mb-1 font-bold text-slate-900">Tagihan otomatis</h2><p className="mb-3 text-sm text-slate-500">Tagihan dibuat otomatis setiap tanggal 1 lewat Vercel Cron. Anda juga bisa membuatnya sekarang untuk bulan ini.</p><form action={genBills}><button className={cx.btn}>Buat tagihan bulan ini</button></form></div>
   <form action={createBill} className={cx.card+' space-y-3'}><h2 className="font-bold text-slate-900">Tagihan manual</h2>
    <Select label="Penyewa" name="tenant_id" options={(t.data||[]).map(x=>[x.tenant_id,x.tenants?.name])}/><Field label="Periode" name="period" type="month" defaultValue={bulan()} required/>
    <Field label="Jumlah" name="amount" type="number" min="1" required/><Field label="Jatuh tempo" name="due_date" type="date" defaultValue={bulan()+'-05'} required/><Field label="Keterangan" name="note" defaultValue="Sewa bulanan"/><button className={cx.btn}>Buat tagihan</button></form></div>
  <Table head={['Periode','Penyewa','Jumlah','Jatuh tempo','Status','Bukti','']}>{rows.map(x=><tr key={x.id}><td className={cx.td}>{x.period}</td><td className={cx.td}>{x.tenants?.name}</td><td className={cx.td}>{rp(x.amount)}</td><td className={cx.td}>{tgl(x.due_date)}</td><td className={cx.td}><Badge s={bstat(x)}/></td>
   <td className={cx.td}>{x.paid_at?<>{x.method}, {tgl(x.paid_at)}{urls[x.proof_path]&&<><br/><a href={urls[x.proof_path]} target="_blank" className="text-emerald-600 underline">Lihat bukti</a></>}</>:'-'}</td>
   <td className={cx.td+' space-y-1'}>{x.status==='Menunggu Verifikasi'&&<form action={verifyBill}><input type="hidden" name="id" value={x.id}/><button className={cx.btn}>Verifikasi</button></form>}<form action={deleteBill}><input type="hidden" name="id" value={x.id}/><button className={cx.btnRose}>Hapus</button></form></td></tr>)}</Table></>;}
