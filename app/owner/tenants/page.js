import Link from 'next/link';
import {need} from '@/lib/auth';
import {saveTenant} from '@/actions/owner';
import {Title,Flash,Field,Select,Badge,Table} from '@/components/ui';
import {cx} from '@/lib/ui';
import {tgl} from '@/lib/util';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const [t,r]=await Promise.all([s.from('tenants').select('*,rooms(room_no)').order('id',{ascending:false}),s.from('rooms').select('id,room_no,type,status')]);
 const rows=t.data||[],e=rows.find(x=>String(x.id)===searchParams.edit);
 return <><Title>Penyewa</Title><Flash msg={searchParams.msg}/>
  <Table head={['Nama','Kamar','No. HP','Masuk','Keluar','Status','']}>{rows.map(x=><tr key={x.id}><td className={cx.td}><b>{x.name}</b><br/><span className="text-xs text-slate-500">NIK {x.nik}</span></td><td className={cx.td}>{x.rooms?.room_no||'-'}</td><td className={cx.td}>{x.phone}</td><td className={cx.td}>{tgl(x.move_in)}</td><td className={cx.td}>{tgl(x.move_out)}</td><td className={cx.td}><Badge s={x.status}/></td><td className={cx.td}><Link href={'/owner/tenants?edit='+x.id} className={cx.btn2}>Ubah</Link></td></tr>)}</Table>
  <p className="mt-2 text-sm text-slate-500">Penyewa mendaftar sendiri lewat halaman Daftar. Pemilik mengubah data dan mengisi tanggal keluar di sini.</p>
  {e&&<form action={saveTenant} key={e.id} className={cx.card+' mt-6 max-w-xl space-y-4'}><h2 className="font-bold text-slate-900">Ubah {e.name}</h2><input type="hidden" name="id" value={e.id}/>
   <Field label="NIK" name="nik" defaultValue={e.nik} required pattern="[0-9]{16}"/><Field label="Nama" name="name" defaultValue={e.name} required/>
   <Select label="Jenis kelamin" name="gender" defaultValue={e.gender} options={[['L','Laki-laki'],['P','Perempuan']]}/><Field label="No. HP" name="phone" defaultValue={e.phone} required pattern="08[0-9]{8,11}"/>
   <Field label="Email" name="email" type="email" defaultValue={e.email||''}/><Field label="Alamat asal" name="address" defaultValue={e.address} required/><Field label="Pekerjaan" name="occupation" defaultValue={e.occupation} required/>
   <Field label="Kontak darurat" name="emergency_name" defaultValue={e.emergency_name} required/><Field label="HP kontak darurat" name="emergency_phone" defaultValue={e.emergency_phone} required pattern="08[0-9]{8,11}"/>
   <Select label="Kamar" name="room_id" defaultValue={e.room_id||''} options={[['','(tanpa kamar)'],...(r.data||[]).filter(x=>x.status==='Tersedia'||x.id===e.room_id).map(x=>[x.id,x.room_no+' · '+x.type])]}/>
   <Field label="Tanggal masuk" name="move_in" type="date" defaultValue={e.move_in} required/><Field label="Tanggal keluar (kosongkan jika masih tinggal)" name="move_out" type="date" defaultValue={e.move_out||''}/>
   <div className="flex gap-2"><button className={cx.btn}>Simpan</button><Link href="/owner/tenants" className={cx.btn2}>Batal</Link></div></form>}</>;}
