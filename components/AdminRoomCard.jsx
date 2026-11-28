import Link from 'next/link';
import {BedDouble,Pencil,ExternalLink,Images} from 'lucide-react';
import {Badge} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,photoUrl} from '@/lib/util';
export default function AdminRoomCard({r,stay}){
 const who=stay?(stay.status==='Aktif'?'Dihuni ':'Dipesan oleh ')+(stay.tenants?.name||'-'):'Belum dihuni';
 return <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
  <div className="relative">{r.photos?.[0]?<img src={photoUrl(r.photos[0])} alt="" className="h-40 w-full object-cover"/>:<div className="flex h-40 items-center justify-center bg-gradient-to-br from-navy to-emerald-600 text-white"><BedDouble size={36}/></div>}
   <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white"><Images size={12}/>{r.photos?.length||0} foto</span></div>
  <div className="space-y-2 p-4"><div className="flex items-center justify-between"><b className="text-lg text-slate-900">Kamar {r.room_no}</b><Badge s={r.status}/></div>
   <p className="text-sm text-slate-500">{r.type} · {who}</p>
   <p className="line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">{r.facilities||'Fasilitas belum diisi'}</p>
   <p><b className="text-emerald-600">{rp(r.price)}</b> <span className="text-sm text-slate-500">/ bulan</span></p>
   <div className="flex gap-2"><Link href={'/owner/rooms/'+r.id} className={cx.btn+' flex-1'}><Pencil size={16}/>Ubah</Link><Link href={'/rooms/'+r.id} target="_blank" className={cx.btn2}><ExternalLink size={16}/>Situs</Link></div></div></div>;}
