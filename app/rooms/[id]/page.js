import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,Check} from 'lucide-react';
import {db} from '@/lib/supabase';
import {Badge} from '@/components/ui';
import {rp,photoUrl} from '@/lib/util';
import {cx} from '@/lib/ui';
import Footer from '@/components/Footer';
export default async function Detail({params}){
 const {data:r}=await db().from('rooms').select('*').eq('id',params.id).maybeSingle();
 if(!r)notFound();
 const fas=(r.facilities||'').split(',').map(x=>x.trim()).filter(Boolean);
 return <><main className="mx-auto max-w-5xl px-4 py-8"><Link href="/" className="mb-5 inline-flex items-center gap-1 text-sm text-slate-500"><ArrowLeft size={16}/>Semua kamar</Link>
  <div className="grid gap-8 md:grid-cols-2"><div className="space-y-3">{r.photos?.length?r.photos.map((p,i)=><img key={p} src={photoUrl(p)} alt={'Foto kamar '+r.room_no} className={'w-full rounded-2xl object-cover '+(i?'h-32 sm:h-40':'h-72')}/>):<div className="flex h-72 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-emerald-600 text-4xl font-bold text-white">{r.room_no}</div>}</div>
   <div><div className="flex items-center gap-3"><h1 className="text-3xl font-extrabold text-slate-900">Kamar {r.room_no}</h1><Badge s={r.status}/></div>
    <p className="mt-1 text-slate-500">Tipe {r.type}</p><p className="mt-4 text-3xl font-bold text-emerald-600">{rp(r.price)}<span className="text-base font-normal text-slate-500"> / bulan</span></p>
    {r.description&&<p className="mt-4 text-slate-600">{r.description}</p>}
    <h2 className="mb-2 mt-6 font-bold text-slate-900">Fasilitas</h2><ul className="grid grid-cols-2 gap-2">{fas.map(f=><li key={f} className="flex items-center gap-2 text-sm"><Check size={16} className="text-emerald-500"/>{f}</li>)}</ul>
    <div className="mt-8">{r.status==='Tersedia'?<Link href={'/rooms/'+r.id+'/book'} className={cx.btn}>Pesan kamar ini</Link>:<button disabled className={cx.btn}>{r.status==='Dipesan'?'Kamar sedang dipesan':'Kamar tidak tersedia'}</button>}</div></div></div></main><Footer/></>;}
