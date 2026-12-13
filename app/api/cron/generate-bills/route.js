import {NextResponse} from 'next/server';
import {admin} from '@/lib/supabase';
import {generateBills} from '@/lib/bills';
export const dynamic='force-dynamic';
export async function GET(req){
 if(!process.env.CRON_SECRET||req.headers.get('authorization')!=='Bearer '+process.env.CRON_SECRET)return new NextResponse('Unauthorized',{status:401});
 const period=new Date(Date.now()+7*36e5).toISOString().slice(0,7);
 const n=await generateBills(admin(),period);
 return NextResponse.json({period,created:n});}
