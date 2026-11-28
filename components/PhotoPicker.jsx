'use client';
import {useState} from 'react';
import {ImagePlus} from 'lucide-react';
export default function PhotoPicker(){
 const [files,setFiles]=useState([]);
 return <div><label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 hover:border-emerald-400"><ImagePlus/>Klik untuk memilih foto (JPG atau PNG, maks. 4 MB per foto)
  <input type="file" name="photos" accept="image/*" multiple className="hidden" onChange={e=>setFiles(Array.from(e.target.files).map(f=>({name:f.name,url:URL.createObjectURL(f),big:f.size>4e6})))}/></label>
  {files.length>0&&<div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">{files.map(f=><div key={f.name+f.url} className="relative"><img src={f.url} alt="" className="h-24 w-full rounded-xl object-cover"/>{f.big&&<span className="absolute inset-0 flex items-center justify-center rounded-xl bg-rose-600/80 p-1 text-center text-xs font-semibold text-white">Terlalu besar, tidak akan diunggah</span>}</div>)}</div>}</div>;}
