import Link from 'next/link';
import {register} from '@/actions/auth';
import {db} from '@/lib/supabase';
import {Field,Select,Flash} from '@/components/ui';
import {cx} from '@/lib/ui';
import {RULES,rp,today} from '@/lib/util';
export default async function Register({searchParams}){
 const {data}=await db().from('rooms').select('id,room_no,type,price').eq('status','Tersedia').order('room_no');
 const rooms=data||[];const sel=rooms.find(r=>String(r.id)===searchParams.room)?searchParams.room:rooms[0]?.id;
 return <main className="mx-auto max-w-xl px-4 py-10"><Link href="/" className="mb-6 flex items-center gap-2 text-lg font-extrabold text-slate-900"><span className="h-7 w-7 rounded-lg bg-emerald-500"/>KOS GEN Z</Link>
  <h1 className="text-2xl font-bold text-slate-900">Daftar sebagai penghuni</h1><p className="mb-5 text-slate-500">Isi data diri dan pilih kamar yang tersedia.</p><Flash msg={searchParams.msg}/>
  <form action={register} className={cx.card+' space-y-4'}>
   <Field label="Email" name="email" type="email" required/><Field label="Password (min. 6 karakter)" name="password" type="password" required/>
   <Field label="Nama lengkap" name="name" required/><Field label="NIK (16 digit)" name="nik" required pattern="[0-9]{16}" title="NIK harus 16 digit angka"/>
   <Select label="Jenis kelamin" name="gender" options={[['L','Laki-laki'],['P','Perempuan']]}/><Field label="No. HP" name="phone" required pattern="08[0-9]{8,11}" title="Diawali 08, 10 sampai 13 digit"/>
   <Field label="Alamat asal" name="address" required/><Field label="Pekerjaan" name="occupation" required/><Field label="Kontak darurat (nama)" name="emergency_name" required/><Field label="HP kontak darurat" name="emergency_phone" required pattern="08[0-9]{8,11}"/>
   <Select label="Pilih kamar" name="room_id" defaultValue={sel} options={rooms.map(r=>[r.id,r.room_no+' · '+r.type+' · '+rp(r.price)])}/>
   <Field label="Tanggal masuk" name="move_in" type="date" defaultValue={today()} required/>
   <details className="rounded-xl bg-slate-50 p-3 text-sm"><summary className="cursor-pointer font-medium">Baca peraturan kost</summary><ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600">{RULES.map(r=><li key={r}>{r}</li>)}</ol></details>
   <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="rules" className="mt-1"/>Saya telah membaca dan menyetujui peraturan kost.</label>
   <button className={cx.btn+' w-full'} disabled={!rooms.length}>Daftar</button><p className="text-center text-sm text-slate-500">Sudah punya akun? <Link href="/login" className="font-semibold text-emerald-600">Masuk</Link></p></form></main>;}
