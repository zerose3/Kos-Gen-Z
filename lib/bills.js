export async function generateBills(s,period){
 const {data:t}=await s.from('stays').select('tenant_id,rooms(price)').eq('status','Aktif').not('room_id','is',null);
 const rows=(t||[]).filter(x=>x.rooms).map(x=>({tenant_id:x.tenant_id,period,amount:x.rooms.price,due_date:period+'-05',note:'Sewa '+period}));
 if(!rows.length)return 0;
 const {error}=await s.from('bills').upsert(rows,{onConflict:'tenant_id,period',ignoreDuplicates:true});
 return error?-1:rows.length;}
