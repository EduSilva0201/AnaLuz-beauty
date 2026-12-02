'use server';

import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {administrator,session} from '../../lib/db';

const goto = (message:string,section='') => redirect('/admin?mensagem='+encodeURIComponent(message)+(section?'#'+section:''));
const field = (form:FormData,key:string) => String(form.get(key) ?? '').trim();
const checked = (form:FormData,key:string) => form.get(key)==='on';
const numeric = (form:FormData,key:string) => Number(field(form,key));
const local = (value:string) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? value+':00' : '';

export async function login(form:FormData) {
  const client = await session();
  if (!client) goto('Configure o Supabase antes de entrar.');
  const {error} = await client!.auth.signInWithPassword({email:field(form,'email'),password:String(form.get('password') ?? '')});
  if (error) goto('E-mail ou senha inválidos.');
  if (!await administrator()) {
    await client!.auth.signOut();
    goto('Esta conta não tem acesso ao painel.');
  }
  redirect('/admin');
}
export async function logout() {
  await (await session())?.auth.signOut();
  redirect('/admin');
}

export async function save(form:FormData) {
  const admin = await administrator();
  if (!admin) return goto('Entre para editar o painel.');
  const db = admin;
  const kind = field(form,'kind');
  const id = numeric(form,'id');
  const section = ({booking:'agenda',hours:'expediente',block:'expediente',service:'catalogo',variant:'catalogo',course:'cursos',date:'cursos',settings:'configuracao',gallery:'configuracao'} as Record<string,string>)[kind] ?? '';
  let result;
  try {
    const upload = async () => {
      const image = form.get('photo');
      if (!(image instanceof File) || !image.size) return undefined;
      const extensions: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif'};
      if (!extensions[image.type] || image.size>5242880) throw new Error('Envie uma imagem JPG, PNG, WebP ou AVIF de até 5 MB.');
      const file = crypto.randomUUID()+'.'+extensions[image.type];
      const {error} = await db.storage.from('studio-photos').upload(file,image,{contentType:image.type});
      if (error) throw new Error('Não foi possível enviar a foto.');
      return db.storage.from('studio-photos').getPublicUrl(file).data.publicUrl;
    };
    if (kind==='booking') {
      result = await db.rpc('change_booking',{p_id:id,p_status:field(form,'status'),p_start_local:local(field(form,'start')) || null,p_date:numeric(form,'date') || null});
    } else if (kind==='hours') {
      result = id ? await db.from('hours').delete().eq('id',id) : await db.from('hours').insert({weekday:numeric(form,'weekday'),opens:field(form,'opens'),closes:field(form,'closes')});
    } else if (kind==='block') {
      if (id) result = await db.from('blocks').delete().eq('id',id);
      else result = await db.rpc('add_block',{p_start:local(field(form,'start')),p_end:local(field(form,'end')),p_reason:field(form,'reason')});
    } else if (kind==='service' || kind==='course') {
      const table = kind==='service'?'services':'courses';
      const name = field(form,'name');
      if (!name) throw new Error('Informe o nome.');
      const image = await upload();
      const values = {name,description:field(form,'description'),active:checked(form,'active'),...(image?{image}:{}),...(kind==='course'?{price:Math.round(numeric(form,'price')*100),minutes:numeric(form,'minutes')}: {})};
      result = id ? await db.from(table).update(values).eq('id',id) : await db.from(table).insert(values);
    } else if (kind==='variant') {
      const values = {service_id:numeric(form,'service'),name:field(form,'name'),price:Math.round(numeric(form,'price')*100),minutes:numeric(form,'minutes'),min_minutes:numeric(form,'min_minutes'),maintenance:checked(form,'maintenance'),active:checked(form,'active')};
      if (!values.name) throw new Error('Informe o nome da variante.');
      result = id ? await db.from('variants').update(values).eq('id',id) : await db.from('variants').insert(values);
    } else if (kind==='date') {
      result = await db.rpc('save_course_date',{p_id:id || null,p_course:numeric(form,'course'),p_start:local(field(form,'start')) || null,p_capacity:numeric(form,'capacity'),p_published:checked(form,'published')});
    } else if (kind==='settings') {
      const address = field(form,'address');
      const uf = field(form,'uf').toUpperCase();
      const phone = field(form,'whatsapp').replace(/\D/g,'');
      if (!address || (uf && !/^[A-Z]{2}$/.test(uf)) || (phone && !/^55\d{10,11}$/.test(phone))) throw new Error('Confira endereço, UF e WhatsApp com código 55 e DDD.');
      result = await db.from('settings').update({address,uf,city:field(form,'city'),whatsapp:phone}).eq('id',1);
    } else if (kind==='gallery') {
      const image = field(form,'remove') || await upload();
      if (!image) throw new Error('Selecione uma foto.');
      result = await db.rpc('change_gallery',{p_image:image,p_remove:!!field(form,'remove')});
    } else throw new Error('Ação inválida.');
    if (result.error) throw new Error(result.error.code==='P0001' ? result.error.message : 'Não foi possível salvar. Confira os dados.');
  } catch (error) {
    return goto(error instanceof Error ? error.message : 'Não foi possível salvar.',section);
  }
  revalidatePath('/');
  revalidatePath('/admin');
  goto('Alteração salva.',section);
}
