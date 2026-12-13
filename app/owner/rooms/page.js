import Link from 'next/link';
import {Plus} from 'lucide-react';
import {need} from '@/lib/auth';
import {Flash} from '@/components/ui';
import AdminRoomCard from '@/components/AdminRoomCard';
import {cx} from '@/lib/ui';
export default async function Page({searchParams}){
 const {s}=await need('owner');
 const [r,t]=await Promise.all([s.from('rooms').select('*').order('room_no'),s.from('stays').select('room_id,status,tenants(name)').in('status',['Menunggu','Aktif'])]);
 const who=Object.fromEntries((t.data||[]).map(x=>[x.room_id,x]));
 return <><div className="mb-5 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold tracking-tight text-slate-900">Kamar</h1><Link href="/owner/rooms/new" className={cx.btn}><Plus size={16}/>Tambah kamar</Link></div>
  <Flash msg={searchParams.msg}/><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{(r.data||[]).map(x=><AdminRoomCard key={x.id} r={x} stay={who[x.id]}/>)}</div></>;}
