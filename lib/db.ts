import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';

export function database() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}) : null;
}
export async function session() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url,key,{cookies:{
    getAll:()=>jar.getAll(),
    setAll:(entries)=>{try {entries.forEach(({name,value,options})=>jar.set(name,value,options));} catch {}},
  }});
}
export async function administrator() {
  const auth = await session();
  const db = database();
  if (!auth || !db) return null;
  const {data:{user}} = await auth.auth.getUser();
  if (!user) return null;
  const {data} = await db.from('administrators').select('id').eq('id',user.id).maybeSingle();
  return data ? db : null;
}
