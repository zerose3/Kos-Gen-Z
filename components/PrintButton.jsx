'use client';
import {Printer} from 'lucide-react';
import {cx} from '@/lib/ui';
export default function PrintButton(){
 return <button type="button" onClick={()=>window.print()} className={cx.btn2+' print:hidden'}><Printer size={16}/>Cetak / simpan PDF</button>;}
