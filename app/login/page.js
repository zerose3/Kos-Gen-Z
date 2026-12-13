import {redirect} from 'next/navigation';
export default function Login({searchParams}){
 const q=new URLSearchParams(searchParams).toString();
 redirect('/'+(q?'?'+q:''));}
