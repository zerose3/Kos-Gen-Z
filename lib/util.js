export const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
export const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
export const bulan=()=>today().slice(0,7);
export const bstat=b=>b.status==='Belum Bayar'&&b.due_date<today()?'Menunggak':b.status;
export const photoUrl=p=>`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/room-photos/${p}`;
export const tgl=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'-';
export const sum=a=>a.reduce((x,y)=>x+(+y.amount||0),0);
export const RULES=['Jam malam pukul 23.00; tamu wajib lapor ke pengelola.','Sewa dibayar paling lambat tanggal 5 setiap bulan.','Dilarang membawa hewan peliharaan, merokok di dalam kamar, dan membawa barang berbahaya.','Jaga kebersihan kamar dan area bersama, serta jaga ketenangan setelah pukul 22.00.','Kerusakan fasilitas akibat kelalaian penghuni menjadi tanggung jawab penghuni.'];
export const FACILITIES=['AC','WiFi','Kamar mandi dalam','Kasur','Lemari','Meja belajar','Kipas angin','Water heater','Dapur bersama','Parkir motor'];
