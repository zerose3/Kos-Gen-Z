import Link from 'next/link';
import {redirect,notFound} from 'next/navigation';
import {ArrowLeft} from 'lucide-react';
import {me} from '@/lib/auth';
import {bookRoom} from '@/actions/tenant';
import {Field,Select,Flash} from '@/components/ui';
import {cx} from '@/lib/ui';
import {rp,today} from '@/lib/util';
export default async function Book({params,searchParams}){
 const m=await me(),here='/rooms/'+params.id+'/book';
 if(!m.user)redirect('/login?next='+encodeURIComponent(here));
 if(m.p?.role==='owner')redirect('/owner');
 const {s,user}=m;
 const {data:r}=await s.from('rooms').select('*').eq('id',params.id).maybeSingle();
 if(!r)notFound();
 const {data:t}=await s.from('tenants').select('*').eq('user_id',user.id).maybeSingle();
 const {data:open}=t?await s.from('stays').select('id').eq('tenant_id',t.id).in('status',['Menunggu','Aktif']).limit(1):{data:[]};
 const Back=<Link href={'/rooms/'+r.id} className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900"><ArrowLeft size={16}/>Kembali ke kamar</Link>;
 if(open?.length)return <main className="mx-auto max-w-xl px-4 py-10">{Back}<div className={cx.card}>Anda masih punya pemesanan yang sedang berjalan. <Link href="/tenant" className="font-semibold text-emerald-600">Lihat di dashboard</Link></div></main>;
 if(r.status!=='Tersedia')return <main className="mx-auto max-w-xl px-4 py-10">{Back}<div className={cx.card}>Maaf, kamar {r.room_no} sedang tidak tersedia. <Link href="/" className="font-semibold text-emerald-600">Pilih kamar lain</Link></div></main>;
 return <main className="mx-auto max-w-xl px-4 py-10">{Back}
  <h1 className="text-2xl font-bold text-slate-900">Pesan kamar {r.room_no}</h1><p className="mb-5 text-slate-500">{r.type} · {rp(r.price)} / bulan. Pemesanan akan dikonfirmasi oleh pemilik.</p><Flash msg={searchParams.msg}/>
  <form action={bookRoom} className={cx.card+' space-y-4'}><input type="hidden" name="room_id" value={r.id}/>
   <Field label="Nama lengkap" name="name" defaultValue={t?.name||m.p?.full_name||''} required/>
   <Field label="NIK (16 digit)" name="nik" defaultValue={t?.nik||''} required pattern="[0-9]{16}" title="NIK harus 16 digit angka"/>
   <Select label="Jenis kelamin" name="gender" defaultValue={t?.gender||'L'} options={[['L','Laki-laki'],['P','Perempuan']]}/>
   <Field label="No. HP" name="phone" defaultValue={t?.phone||''} required pattern="08[0-9]{8,11}" title="Diawali 08, 10 sampai 13 digit"/>
   <Field label="Alamat asal" name="address" defaultValue={t?.address||''} required/><Field label="Pekerjaan" name="occupation" defaultValue={t?.occupation||''} required/>
   <Field label="Kontak darurat (nama)" name="emergency_name" defaultValue={t?.emergency_name||''} required/><Field label="HP kontak darurat" name="emergency_phone" defaultValue={t?.emergency_phone||''} required pattern="08[0-9]{8,11}"/>
   <Field label="Tanggal masuk" name="move_in" type="date" defaultValue={today()} min={today()} required/>
   <div className="flex gap-2"><button className={cx.btn+' flex-1'}>Kirim pemesanan</button><Link href={'/rooms/'+r.id} className={cx.btn2}>Kembali</Link></div></form></main>;}
