import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import {login,google} from '@/actions/auth';
import {Field,Flash} from '@/components/ui';
import GoogleIcon from '@/components/GoogleIcon';
import {cx} from '@/lib/ui';
import {RULES} from '@/lib/util';
export default function Login({searchParams}){
 const next=searchParams.next||'';
 return <main className="mx-auto max-w-md px-4 py-10"><Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/>Kembali ke beranda</Link>
  <h1 className="text-2xl font-bold text-slate-900">Masuk</h1><p className="mb-5 text-slate-500">Untuk pemilik dan penghuni kos.</p><Flash msg={searchParams.msg}/>
  <form action={login} className={cx.card+' space-y-4'}><input type="hidden" name="next" value={next}/><input type="hidden" name="from" value="login"/>
   <Field label="Email" name="email" type="email" required/><Field label="Password" name="password" type="password" required/>
   <details className="rounded-xl bg-slate-50 p-3 text-sm"><summary className="cursor-pointer font-medium">Baca peraturan kost</summary><ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600">{RULES.map(r=><li key={r}>{r}</li>)}</ol></details>
   <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="rules" className="mt-1"/>Saya telah membaca dan menyetujui peraturan kost.</label>
   <button className={cx.btn+' w-full'}>Masuk</button>
   <div className="flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/>atau<span className="h-px flex-1 bg-slate-200"/></div>
   <button formAction={google} formNoValidate className={cx.btn2+' w-full'}><GoogleIcon/>Lanjutkan dengan Google</button>
   <Link href="/" className={cx.btn2+' w-full'}>Batal</Link>
   <p className="text-center text-sm text-slate-500">Belum punya akun? <Link href={'/register'+(next?'?next='+encodeURIComponent(next):'')} className="font-semibold text-emerald-600">Daftar</Link></p></form></main>;}
