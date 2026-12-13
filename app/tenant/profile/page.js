import {need} from '@/lib/auth';
import {saveProfile} from '@/actions/tenant';
import {Title,Flash,Field,Select} from '@/components/ui';
import {cx} from '@/lib/ui';
export default async function Page({searchParams}){
 const {s,user,p}=await need('tenant');
 const {data:t}=await s.from('tenants').select('*').eq('user_id',user.id).maybeSingle();
 return <><Title>Data Diri</Title><Flash msg={searchParams.msg}/>
  <p className="mb-4 max-w-xl text-sm text-slate-500">Lengkapi data diri Anda. Setelah itu pemilik akan menempatkan Anda di kamar yang tersedia.</p>
  <form action={saveProfile} className={cx.card+' max-w-xl space-y-4'}>
   <Field label="Nama lengkap" name="name" defaultValue={t?.name||p?.full_name||''} required/>
   <Field label="NIK (16 digit)" name="nik" defaultValue={t?.nik||''} required pattern="[0-9]{16}" title="NIK harus 16 digit angka"/>
   <Select label="Jenis kelamin" name="gender" defaultValue={t?.gender||'L'} options={[['L','Laki-laki'],['P','Perempuan']]}/>
   <Field label="No. HP" name="phone" defaultValue={t?.phone||''} required pattern="08[0-9]{8,11}" title="Diawali 08, 10 sampai 13 digit"/>
   <Field label="Alamat asal" name="address" defaultValue={t?.address||''} required/><Field label="Pekerjaan" name="occupation" defaultValue={t?.occupation||''} required/>
   <Field label="Kontak darurat (nama)" name="emergency_name" defaultValue={t?.emergency_name||''} required/><Field label="HP kontak darurat" name="emergency_phone" defaultValue={t?.emergency_phone||''} required pattern="08[0-9]{8,11}"/>
   <button className={cx.btn}>Simpan data diri</button></form></>;}
