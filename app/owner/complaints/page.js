import {need} from '@/lib/auth';
import {respondComplaint} from '@/actions/owner';
import {Title,Flash,Area,Select,Badge} from '@/components/ui';
import {cx} from '@/lib/ui';
import {tgl} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const {data}=await s.from('complaints').select('*,tenants(name)').order('id',{ascending:false});const rows=data||[];
 const paths=rows.map(x=>x.attachment_path).filter(Boolean),urls={};
 if(paths.length){const {data:u}=await s.storage.from('complaint-attachments').createSignedUrls(paths,3600);(u||[]).forEach(x=>{urls[x.path]=x.signedUrl;});}
 return <><Title>Keluhan</Title><Flash msg={searchParams.msg}/>{rows.length===0&&<p className="text-slate-500">Belum ada keluhan.</p>}
  <div className="space-y-4">{rows.map(c=><div key={c.id} className={cx.card}><div className="flex items-center gap-2"><Badge s={c.status}/><b>{c.tenants?.name}</b><span className="text-sm text-slate-500">{c.type} · {tgl(c.created_at?.slice(0,10))}</span></div>
   <p className="mt-2 text-slate-700">{c.message}</p>{urls[c.attachment_path]&&<a href={urls[c.attachment_path]} target="_blank" className="text-sm text-emerald-600 underline">Lihat lampiran</a>}
   <form action={respondComplaint} className="mt-3 grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end"><input type="hidden" name="id" value={c.id}/><Area label="Tanggapan" name="response" defaultValue={c.response||''} required/><Select label="Status" name="status" defaultValue={c.status} options={[['Baru','Baru'],['Diproses','Diproses'],['Selesai','Selesai']]}/><button className={cx.btn}>Kirim</button></form></div>)}</div></>;}
