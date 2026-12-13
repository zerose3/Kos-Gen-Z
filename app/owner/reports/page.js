import {need} from '@/lib/auth';
import {Title,Field,Select,Stat,Table,Badge} from '@/components/ui';
import PrintButton from '@/components/PrintButton';
import {cx} from '@/lib/ui';
import {rp,tgl,today,bulan,sum,bstat} from '@/lib/util';
import {KOST} from '@/lib/kost';
const CATS=['Listrik','Air','Perawatan','Gaji Penjaga','Lainnya'];
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const jenis=searchParams.jenis==='Administrasi'?'Administrasi':'Keuangan';
 const m=/^\d{4}-\d{2}$/.test(searchParams.m||'')?searchParams.m:bulan();
 const [y,mo]=m.split('-').map(Number),a=m+'-01',b=new Date(Date.UTC(y,mo,1)).toISOString().slice(0,10);
 const inR=d=>d&&d>=a&&d<b;
 const label=new Date(m+'-01T00:00:00').toLocaleDateString('id-ID',{month:'long',year:'numeric'});
 let body;
 if(jenis==='Keuangan'){
  const [bl,ex]=await Promise.all([s.from('bills').select('*,tenants(name)').eq('period',m).order('id'),s.from('expenses').select('*').gte('expense_date',a).lt('expense_date',b).order('expense_date')]);
  const B=bl.data||[],E=ex.data||[],masuk=sum(B.filter(x=>x.status==='Lunas')),keluar=sum(E);
  const tung=sum(B.filter(x=>x.status==='Belum Bayar'&&x.due_date<today()));
  const kat=CATS.map(c=>[c,sum(E.filter(x=>x.category===c))]).filter(x=>x[1]>0);
  body=<><div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat k="Total pemasukan" v={rp(masuk)}/><Stat k="Total pengeluaran" v={rp(keluar)}/><Stat k="Total tunggakan" v={rp(tung)}/><Stat k="Saldo" v={rp(masuk-keluar)}/></div>
   <h2 className="mb-3 font-bold text-slate-900">Rincian pembayaran</h2>
   <Table head={['Penyewa','Keterangan','Jatuh tempo','Jumlah','Status']}>{B.map(x=><tr key={x.id}><td className={cx.td}>{x.tenants?.name}</td><td className={cx.td}>{x.note}</td><td className={cx.td}>{tgl(x.due_date)}</td><td className={cx.td}>{rp(x.amount)}</td><td className={cx.td}><Badge s={bstat(x)}/></td></tr>)}{B.length===0&&<tr><td colSpan={5} className={cx.td+' text-slate-500'}>Tidak ada tagihan pada periode ini.</td></tr>}</Table>
   <h2 className="mb-3 font-bold text-slate-900">Pengeluaran per kategori</h2>
   <Table head={['Kategori','Jumlah']}>{kat.map(([c,v])=><tr key={c}><td className={cx.td}>{c}</td><td className={cx.td}>{rp(v)}</td></tr>)}{kat.length===0&&<tr><td colSpan={2} className={cx.td+' text-slate-500'}>Tidak ada pengeluaran pada periode ini.</td></tr>}</Table>
   <h2 className="mb-3 font-bold text-slate-900">Rincian pengeluaran</h2>
   <Table head={['Tanggal','Kategori','Keterangan','Jumlah']}>{E.map(x=><tr key={x.id}><td className={cx.td}>{tgl(x.expense_date)}</td><td className={cx.td}>{x.category}</td><td className={cx.td}>{x.description}</td><td className={cx.td}>{rp(x.amount)}</td></tr>)}{E.length===0&&<tr><td colSpan={4} className={cx.td+' text-slate-500'}>Tidak ada pengeluaran pada periode ini.</td></tr>}</Table></>;
 }else{
  const [r,st,c]=await Promise.all([s.from('rooms').select('status'),s.from('stays').select('status,move_in,move_out,tenants(name),rooms(room_no)').order('move_in',{ascending:false}),s.from('complaints').select('status,created_at')]);
  const R=r.data||[],S=st.data||[],C=(c.data||[]).filter(x=>inR(x.created_at?.slice(0,10)));
  const aktif=S.filter(x=>x.status==='Aktif'),masuk=S.filter(x=>['Aktif','Selesai'].includes(x.status)&&inR(x.move_in)),keluar=S.filter(x=>x.status==='Selesai'&&inR(x.move_out));
  const cnt=k=>R.filter(x=>x.status===k).length;
  body=<><div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat k="Total kamar" v={R.length}/><Stat k="Kamar terisi" v={cnt('Terisi')}/><Stat k="Kamar tersedia" v={cnt('Tersedia')}/><Stat k="Penghuni aktif" v={aktif.length}/></div>
   <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat k={'Penghuni masuk '+label} v={masuk.length}/><Stat k={'Penghuni keluar '+label} v={keluar.length}/><Stat k={'Keluhan masuk '+label} v={C.length}/><Stat k="Keluhan belum selesai" v={C.filter(x=>x.status!=='Selesai').length}/></div>
   <h2 className="mb-3 font-bold text-slate-900">Penghuni aktif</h2>
   <Table head={['Nama','Kamar','Tanggal masuk']}>{aktif.map((x,i)=><tr key={i}><td className={cx.td}>{x.tenants?.name}</td><td className={cx.td}>{x.rooms?.room_no||'-'}</td><td className={cx.td}>{tgl(x.move_in)}</td></tr>)}{aktif.length===0&&<tr><td colSpan={3} className={cx.td+' text-slate-500'}>Belum ada penghuni aktif.</td></tr>}</Table></>;
 }
 return <><div className="print:hidden"><Title>Laporan</Title>
  <form className={cx.card+' mb-6 flex flex-wrap items-end gap-3'}><div><label className={cx.label}>Jenis laporan</label><select name="jenis" defaultValue={jenis} className={cx.input}><option>Keuangan</option><option>Administrasi</option></select></div>
   <div><label className={cx.label}>Periode</label><input type="month" name="m" defaultValue={m} className={cx.input}/></div><button className={cx.btn}>Tampilkan</button><PrintButton/></form></div>
  <div className="mb-5"><p className="text-sm text-slate-500">{KOST.name}</p><h2 className="text-xl font-bold text-slate-900">Laporan {jenis} periode {label}</h2></div>{body}</>;}
