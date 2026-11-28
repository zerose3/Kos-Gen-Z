import Link from 'next/link';
import {MapPin,MessageCircle,Instagram,Clock} from 'lucide-react';
import {KOST,waLink,mapLink} from '@/lib/kost';
export default function Footer(){
 return <footer className="bg-navy text-slate-300"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
  <div><img src="/logo.png" alt="Kos GenZ Logo" className="mb-3 h-12 w-auto" /><p className="text-sm">{KOST.tagline}</p></div>
  <div className="space-y-3 text-sm"><h3 className="font-semibold text-white">Hubungi kami</h3>
   <a href={mapLink()} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-white"><MapPin size={16} className="mt-0.5 shrink-0 text-emerald-400"/>{KOST.address}</a>
   <a href={waLink()} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-white"><MessageCircle size={16} className="mt-0.5 shrink-0 text-emerald-400"/>WhatsApp {KOST.whatsapp}</a>
   {KOST.instagram&&<a href={'https://instagram.com/'+KOST.instagram} target="_blank" rel="noreferrer" className="flex gap-2 hover:text-white"><Instagram size={16} className="mt-0.5 shrink-0 text-emerald-400"/>@{KOST.instagram}</a>}
   {KOST.hours&&<p className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-emerald-400"/>{KOST.hours}</p>}</div>
  <div className="text-sm"><h3 className="mb-3 font-semibold text-white">Tautan</h3><ul className="space-y-2"><li><Link href="/" className="hover:text-white">Daftar kamar</Link></li><li><Link href="/login" className="hover:text-white">Masuk</Link></li><li><Link href="/register" className="hover:text-white">Daftar</Link></li></ul></div></div>
  <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">© {new Date().getFullYear()} {KOST.name}. Hak cipta dilindungi.</div></footer>;}
