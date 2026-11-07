import Link from 'next/link';
import {BedDouble} from 'lucide-react';
import {Badge} from '@/components/ui';
import {rp,photoUrl} from '@/lib/util';
export default function RoomCard({r}){
 return <Link href={'/rooms/'+r.id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
  {r.photos?.[0]?<img src={photoUrl(r.photos[0])} alt={'Kamar '+r.room_no} className="h-44 w-full object-cover"/>:<div className="flex h-44 items-center justify-center bg-gradient-to-br from-navy to-emerald-600 text-white"><BedDouble size={40}/></div>}
  <div className="space-y-2 p-4"><div className="flex items-center justify-between"><span className="text-lg font-bold text-slate-900">Kamar {r.room_no}</span><Badge s={r.status}/></div>
   <p className="text-sm text-slate-500">{r.type} · {r.facilities||'Fasilitas dasar'}</p><p><b className="text-emerald-600">{rp(r.price)}</b> <span className="text-sm text-slate-500">/ bulan</span></p></div></Link>;}
