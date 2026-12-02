import {NextResponse} from 'next/server';
import {database} from '../../../lib/db';

const unavailable = () => NextResponse.json({error:'Agenda indisponível no momento.'},{status:503});
const invalid = () => NextResponse.json({error:'Confira os dados informados.'},{status:400});
const identifier = (value: unknown) => typeof value==='number' && Number.isInteger(value) && value>0 && value<2147483648;
export async function GET(request: Request) {
  const db = database();
  if (!db) return unavailable();
  const query = new URL(request.url).searchParams;
  const variant = Number(query.get('variant'));
  const date = query.get('date');
  if (!identifier(variant) || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return invalid();
  const {data,error} = await db.rpc('available_slots',{p_variant:variant,p_day:date});
  return error ? unavailable() : NextResponse.json({slots:data ?? []},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request: Request) {
  const db = database();
  if (!db) return unavailable();
  const input = await request.json().catch(()=>null);
  if (!input || typeof input.name!=='string' || typeof input.phone!=='string') return invalid();
  const name = input.name.trim();
  const digits = input.phone.replace(/\D/g,'');
  const phone = digits.length===10 || digits.length===11 ? '55'+digits : digits;
  const isService = identifier(input.variant) && input.session==null;
  const isCourse = identifier(input.session) && input.variant==null;
  if ((!isService && !isCourse) || name.length<2 || name.length>100 || !/^\d{12,15}$/.test(phone)) return invalid();
  if (isService && (typeof input.start!=='string' || !Number.isFinite(Date.parse(input.start)))) return invalid();
  const {error} = await db.rpc('book',{
    p_variant:isService ? input.variant : null, p_date:isCourse ? input.session : null,
    p_start:isService ? new Date(input.start).toISOString() : null,
    p_name:name,p_phone:phone,p_review:input.review===true,
  });
  if (error?.code==='P0001') return NextResponse.json({error:error.message},{status:409});
  if (error) return unavailable();
  return NextResponse.json({status:'Pendente'},{status:201});
}
