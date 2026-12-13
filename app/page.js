import Link from 'next/link';
import {redirect} from 'next/navigation';
import {MapPin,MessageCircle,Navigation} from 'lucide-react';
import {me} from '@/lib/auth';
import {login,google} from '@/actions/auth';
import {Field,Flash} from '@/components/ui';
import GoogleIcon from '@/components/GoogleIcon';
import {cx} from '@/lib/ui';
import {RULES} from '@/lib/util';
import {KOST,waLink,mapLink,mapEmbed} from '@/lib/kost';
export default async function Page({searchParams}){
 const m=await me();
 if(m.user)redirect(m.p?.role==='owner'?'/owner':'/tenant');
 const next=searchParams.next||'';
 return <div className="min-h-screen md:grid md:grid-cols-2">
  <section className="flex flex-col gap-6 bg-navy p-8 text-white md:justify-center md:p-12">
   <div className="flex items-center gap-2 text-xl font-extrabold"><span className="h-8 w-8 rounded-lg bg-emerald-500"/>{KOST.name}</div>
   <div className="overflow-hidden rounded-2xl border border-white/10"><iframe title="Peta lokasi kos" src={mapEmbed()} className="h-64 w-full md:h-96" loading="lazy"/></div>
   <div className="space-y-3 text-sm text-slate-300">
    <p className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-emerald-400"/>{KOST.address}</p>
    {KOST.hours&&<p className="text-slate-400">{KOST.hours}</p>}
    <div className="flex flex-wrap gap-2 pt-1">
     <a href={mapLink()} target="_blank" rel="noreferrer" className={cx.btn}><Navigation size={16}/>Buka di Google Maps</a>
     <a href={waLink()} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"><MessageCircle size={16}/>WhatsApp {KOST.whatsapp}</a></div></div></section>
  <section className="flex items-center justify-center p-6 md:p-12"><div className="w-full max-w-md">
   <h2 className="text-2xl font-bold text-slate-900">Masuk</h2><p className="mb-5 text-slate-500">Untuk pemilik dan penyewa kos.</p><Flash msg={searchParams.msg}/>
   <form action={login} className={cx.card+' space-y-4'}><input type="hidden" name="next" value={next}/><input type="hidden" name="from" value="login"/>
    <Field label="Email" name="email" type="email" required/><Field label="Password" name="password" type="password" required/>
    <details className="rounded-xl bg-slate-50 p-3 text-sm"><summary className="cursor-pointer font-medium">Baca peraturan kost</summary><ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600">{RULES.map(r=><li key={r}>{r}</li>)}</ol></details>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="rules" className="mt-1"/>Saya telah membaca dan menyetujui peraturan kost.</label>
    <button className={cx.btn+' w-full'}>Masuk</button>
    <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/>atau<span className="h-px flex-1 bg-slate-200"/></div>
    <button formAction={google} formNoValidate className={cx.btn2+' w-full'}><GoogleIcon/>Lanjutkan dengan Google</button>
    <p className="text-center text-sm text-slate-500">Belum punya akun? <Link href={'/register'+(next?'?next='+encodeURIComponent(next):'')} className="font-semibold text-emerald-600">Daftar</Link></p></form></div></section></div>;}
