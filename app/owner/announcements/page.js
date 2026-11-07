import {need} from '@/lib/auth';
import {saveAnnouncement,deleteAnnouncement} from '@/actions/owner';
import {Title,Flash,Field,Area} from '@/components/ui';
import {cx} from '@/lib/ui';
import {tgl} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const {data}=await s.from('announcements').select('*').order('id',{ascending:false});
 return <><Title>Pengumuman</Title><Flash msg={searchParams.msg}/>
  <form action={saveAnnouncement} className={cx.card+' mb-6 max-w-xl space-y-4'}><Field label="Judul" name="title" required/><Area label="Isi pengumuman" name="body" required/><button className={cx.btn}>Terbitkan</button></form>
  <div className="space-y-4">{(data||[]).map(a=><div key={a.id} className={cx.card}><b className="text-slate-900">{a.title}</b> <span className="text-sm text-slate-500">{tgl(a.created_at?.slice(0,10))}</span><p className="my-2 text-slate-600">{a.body}</p><form action={deleteAnnouncement}><input type="hidden" name="id" value={a.id}/><button className={cx.btnRose}>Hapus</button></form></div>)}</div></>;}
