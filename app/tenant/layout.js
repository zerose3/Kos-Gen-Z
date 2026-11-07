import Shell from '@/components/Shell';
import {need} from '@/lib/auth';
const ITEMS=[{href:'/tenant',label:'Dashboard',icon:'dash'},{href:'/tenant/payments',label:'Pembayaran',icon:'pay'},{href:'/tenant/complaints',label:'Keluhan',icon:'msg'}];
export default async function Layout({children}){const {p}=await need('tenant');return <Shell items={ITEMS} name={p.full_name} role="Penyewa">{children}</Shell>;}
