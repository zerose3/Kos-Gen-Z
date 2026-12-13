import Link from 'next/link';
import {need} from '@/lib/auth';
import {saveExpense,deleteExpense} from '@/actions/owner';
import {Title,Flash,Field,Select,Table,Stat} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,tgl,today,bulan,sum} from '@/lib/util';
const CATS=['Listrik','Air','Perawatan','Gaji Penjaga','Lainnya'];
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const m=/^\d{4}-\d{2}$/.test(searchParams.m||'')?searchParams.m:bulan();
 const [y,mo]=m.split('-').map(Number),a=m+'-01',b=new Date(Date.UTC(y,mo,1)).toISOString().slice(0,10);
 const {data}=await s.from('expenses').select('*').gte('expense_date',a).lt('expense_date',b).order('expense_date',{ascending:false}).order('id',{ascending:false});
 const rows=data||[];
 const e=searchParams.edit?(await s.from('expenses').select('*').eq('id',searchParams.edit).maybeSingle()).data:null;
 const label=new Date(m+'-01T00:00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'});
 return <><Title>Pengeluaran</Title><Flash msg={searchParams.msg}/>
  <div className="mb-6 grid gap-4 sm:grid-cols-2"><Stat k={'Total pengeluaran '+label} v={rp(sum(rows))}/><Stat k="Jumlah catatan" v={rows.length}/></div>
  <form className="mb-4 flex flex-wrap items-end gap-2"><div><label className={cx.label}>Lihat bulan</label><input type="month" name="m" defaultValue={m} className={cx.input}/></div><button className={cx.btn2}>Tampilkan</button></form>
  <form action={saveExpense} key={e?.id||'baru'} className={cx.card+' mb-6 max-w-xl space-y-4'}><h2 className="font-bold text-slate-900">{e?'Ubah pengeluaran':'Catat pengeluaran'}</h2><input type="hidden" name="id" value={e?.id||''}/>
   <Field label="Tanggal" name="expense_date" type="date" defaultValue={e?.expense_date||today()} required/>
   <Select label="Kategori" name="category" defaultValue={e?.category||'Listrik'} options={CATS.map(c=>[c,c])}/>
   <Field label="Keterangan" name="description" defaultValue={e?.description||''} required/>
   <Field label="Jumlah (Rp)" name="amount" type="number" min="1" defaultValue={e?.amount||''} required/>
   <div className="flex gap-2"><button className={cx.btn}>Simpan</button>{e&&<Link href={'/owner/expenses?m='+m} className={cx.btn2}>Batal</Link>}</div></form>
  <Table head={['Tanggal','Kategori','Keterangan','Jumlah','']}>{rows.map(x=><tr key={x.id}><td className={cx.td}>{tgl(x.expense_date)}</td><td className={cx.td}>{x.category}</td><td className={cx.td}>{x.description}</td><td className={cx.td}>{rp(x.amount)}</td>
   <td className={cx.td+' flex gap-2'}><Link href={'/owner/expenses?m='+m+'&edit='+x.id} className={cx.btn2}>Ubah</Link><form action={deleteExpense}><input type="hidden" name="id" value={x.id}/><button className={cx.btnRose}>Hapus</button></form></td></tr>)}
   {rows.length===0&&<tr><td colSpan={5} className={cx.td+' text-slate-500'}>Belum ada pengeluaran pada {label}.</td></tr>}</Table></>;}
