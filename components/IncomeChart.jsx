'use client';
import {Bar,BarChart,CartesianGrid,Legend,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
export default function IncomeChart({data}){
 return <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0"/><XAxis dataKey="bulan" tickLine={false} axisLine={false} fontSize={12}/><YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={v=>v>=1e6?(v/1e6)+' jt':v}/><Tooltip formatter={v=>'Rp'+Number(v).toLocaleString('id-ID')}/><Legend/><Bar dataKey="total" name="Pemasukan" fill="#10B981" radius={[8,8,0,0]}/><Bar dataKey="keluar" name="Pengeluaran" fill="#F43F5E" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer></div>;}
