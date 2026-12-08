import Shell from '@/components/Shell';
import {need} from '@/lib/auth';
const ITEMS=[{href:'/owner',label:'Dashboard',icon:'dash'},{href:'/owner/rooms',label:'Kamar',icon:'room'},{href:'/owner/tenants',label:'Penyewa',icon:'user'},{href:'/owner/payments',label:'Pembayaran',icon:'pay'},{href:'/owner/expenses',label:'Pengeluaran',icon:'exp'},{href:'/owner/reports',label:'Laporan',icon:'rep'},{href:'/owner/complaints',label:'Keluhan',icon:'msg'},{href:'/owner/announcements',label:'Pengumuman',icon:'ann'}];
export default async function Layout({children}){const {p}=await need('owner');return <Shell items={ITEMS} name={p.full_name} role="Pemilik">{children}</Shell>;}
