import {MapPin,Navigation,MessageCircle,Clock} from 'lucide-react';
import {KOST,waLink,mapLink,mapEmbed} from '@/lib/kost';
import {cx} from '@/lib/ui';
export default function Lokasi(){
 return <section className="mx-auto max-w-6xl px-4 pb-14"><h2 className="mb-5 text-xl font-bold text-slate-900">Lokasi</h2>
  <div className="grid gap-5 md:grid-cols-5"><div className={cx.card+' space-y-4 md:col-span-2'}>
   <div className="flex gap-3"><MapPin className="mt-1 shrink-0 text-emerald-500"/><div><b className="text-slate-900">{KOST.name}</b><p className="text-sm text-slate-500">{KOST.address}</p></div></div>
   {KOST.hours&&<p className="flex items-center gap-2 text-sm text-slate-500"><Clock size={16}/>{KOST.hours}</p>}
   <div className="flex flex-col gap-2"><a href={mapLink()} target="_blank" rel="noreferrer" className={cx.btn}><Navigation size={16}/>Buka di Google Maps</a><a href={waLink()} target="_blank" rel="noreferrer" className={cx.btn2}><MessageCircle size={16}/>Hubungi via WhatsApp</a></div></div>
   <div className="overflow-hidden rounded-2xl border border-slate-200 md:col-span-3"><iframe title="Peta lokasi kos" src={mapEmbed()} className="h-72 w-full md:h-full md:min-h-[320px]" loading="lazy"/></div></div></section>;}
