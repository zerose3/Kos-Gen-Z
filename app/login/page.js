import Link from 'next/link';
import {login} from '@/actions/auth';
import {Field,Flash} from '@/components/ui';
import {cx} from '@/lib/ui';
import {RULES} from '@/lib/util';
export default function Login({searchParams}){
 return <main className="mx-auto max-w-md px-4 py-12"><Link href="/" className="mb-6 flex items-center gap-2 text-lg font-extrabold text-slate-900"><span className="h-7 w-7 rounded-lg bg-emerald-500"/>KOS GEN Z</Link>
  <h1 className="text-2xl font-bold text-slate-900">Masuk</h1><p className="mb-5 text-slate-500">Untuk pemilik dan penghuni kos.</p><Flash msg={searchParams.msg}/>
  <form action={login} className={cx.card+' space-y-4'}><Field label="Email" name="email" type="email" required/><Field label="Password" name="password" type="password" required/>
   <details className="rounded-xl bg-slate-50 p-3 text-sm"><summary className="cursor-pointer font-medium">Baca peraturan kost</summary><ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600">{RULES.map(r=><li key={r}>{r}</li>)}</ol></details>
   <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="rules" className="mt-1"/>Saya telah membaca dan menyetujui peraturan kost.</label>
   <button className={cx.btn+' w-full'}>Masuk</button><p className="text-center text-sm text-slate-500">Belum punya akun? <Link href="/register" className="font-semibold text-emerald-600">Daftar</Link></p></form></main>;}
