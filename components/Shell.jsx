import Link from 'next/link';
import {LogOut} from 'lucide-react';
import NavLinks from './NavLinks';
import {logout} from '@/actions/auth';
import {cx} from '@/lib/ui';
export default function Shell({items,name,role,children}){
 return <div className="min-h-screen md:flex"><aside className="border-b border-slate-200 bg-white p-4 print:hidden md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
  <Link href="/" className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900"><span className="h-7 w-7 rounded-lg bg-emerald-500"/>KOS GEN Z</Link>
  <NavLinks items={items}/>
  <div className="mt-4 border-t border-slate-100 pt-4 text-sm"><p className="font-semibold text-slate-900">{name||'Pengguna'}</p><p className="mb-2 text-slate-500">{role}</p><form action={logout}><button className={cx.btn2}><LogOut size={16}/>Keluar</button></form></div></aside>
  <main className="min-w-0 flex-1 p-4 md:p-8"><div className="mx-auto max-w-5xl">{children}</div></main></div>;}
