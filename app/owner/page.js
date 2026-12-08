import {need} from '@/lib/auth';
import {Stat,Title} from '@/components/ui';
import IncomeChart from '@/components/IncomeChart';
import {cx} from '@/lib/ui';
import {rp,sum,bulan,today} from '@/lib/util';
export default async function Page(){
 const {s}=await need('owner');const m=bulan();
 const [r,b,c,ex]=await Promise.all([s.from('rooms').select('status'),s.from('bills').select('period,amount,status,due_date'),s.from('complaints').select('status'),s.from('expenses').select('expense_date,amount')]);
 const R=r.data||[],B=b.data||[],C=c.data||[],E=ex.data||[];
 const d=new Date(),chart=[];
 for(let i=5;i>=0;i--){const x=new Date(d.getFullYear(),d.getMonth()-i,1),p=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0');
  chart.push({bulan:x.toLocaleDateString('id-ID',{month:'short'}),total:sum(B.filter(y=>y.status==='Lunas'&&y.period===p)),keluar:sum(E.filter(y=>y.expense_date.startsWith(p)))});}
 return <><Title>Dashboard</Title>
  <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
   <Stat k="Kamar terisi" v={R.filter(x=>x.status==='Terisi').length+' dari '+R.length}/>
   <Stat k="Pemasukan bulan ini" v={rp(sum(B.filter(x=>x.status==='Lunas'&&x.period===m)))}/>
   <Stat k="Pengeluaran bulan ini" v={rp(sum(E.filter(x=>x.expense_date.startsWith(m))))}/>
   <Stat k="Tunggakan" v={rp(sum(B.filter(x=>x.status==='Belum Bayar'&&x.due_date<today())))}/>
   <Stat k="Perlu tindakan" v={B.filter(x=>x.status==='Menunggu Verifikasi').length+' bukti, '+C.filter(x=>x.status==='Baru').length+' keluhan'}/></div>
  <div className={cx.card}><h2 className="mb-3 font-bold text-slate-900">Pemasukan dan pengeluaran 6 bulan terakhir</h2><IncomeChart data={chart}/></div></>;}
