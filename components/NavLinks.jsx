'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {LayoutDashboard,BedDouble,Users,Wallet,MessageSquareWarning,Megaphone,MapPin,Receipt,FileText} from 'lucide-react';
const I={dash:LayoutDashboard,room:BedDouble,user:Users,pay:Wallet,msg:MessageSquareWarning,ann:Megaphone,loc:MapPin,exp:Receipt,rep:FileText};
export default function NavLinks({items}){const p=usePathname();
 return <nav className="flex gap-1 overflow-x-auto md:flex-col">{items.map(i=>{const A=I[i.icon];const on=i.href===p||(i.href.split('/').length>2&&p.startsWith(i.href));
  return <Link key={i.href} href={i.href} className={'flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium '+(on?'bg-emerald-50 text-emerald-700':'text-slate-600 hover:bg-slate-100')}><A size={18}/>{i.label}</Link>;})}</nav>;}
