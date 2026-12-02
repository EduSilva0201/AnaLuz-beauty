import {administrator} from '../../lib/db';
import {dateTime,day,money,statuses,whatsapp} from '../../lib/format';
import {login,logout,save} from './actions';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Painel | Studio Ana Luz Beauty',robots:{index:false,follow:false}};
const weekdays = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];
const photoTypes = 'image/jpeg,image/png,image/webp,image/avif';
const sections = [['agenda','Agenda'],['expediente','Expediente'],['catalogo','Catálogo'],['cursos','Cursos'],['configuracao','Configuração']];
type RecordItem = {id:number;name:string;description:string;image:string;active:boolean;price?:number;minutes?:number};
type DateItem = {id:number;course_id:number;starts:string;capacity:number;published:boolean};

function Fields({kind,id}: {kind:string;id?:number}) {
  return <><input type="hidden" name="kind" value={kind}/>{id && <input type="hidden" name="id" value={id}/>}</>;
}
function CatalogForm({kind,item}: {kind:'service'|'course';item?:RecordItem}) {
  return <form action={save} className="form-box">
    <Fields kind={kind} id={item?.id}/>
    <label>Nome<input name="name" required defaultValue={item?.name}/></label>
    <label>Descrição<textarea name="description" defaultValue={item?.description}/></label>
    {kind==='course' && <div className="admin-row"><label>Preço em reais<input name="price" type="number" min="0" step=".01" required defaultValue={item?.price===undefined?'':item.price/100}/></label><label>Duração em minutos<input name="minutes" type="number" min="15" max="720" required defaultValue={item?.minutes}/></label></div>}
    <label>Foto<input type="file" name="photo" accept={photoTypes}/></label>
    <label className="checkbox"><input type="checkbox" name="active" defaultChecked={item?.active ?? true}/>Exibir no catálogo</label>
    <button className="button">Salvar {kind==='course'?'curso':'serviço'}</button>
  </form>;
}
function VariantForm({service,item}: {service:number;item?:{id:number;name:string;price:number;min_minutes:number;minutes:number;maintenance:boolean;active:boolean}}) {
  return <form action={save} className="form-box"><Fields kind="variant" id={item?.id}/><input type="hidden" name="service" value={service}/>
    <div className="admin-row">
      <label>Variante<input name="name" defaultValue={item?.name} required/></label>
      <label>Preço em reais<input type="number" name="price" step=".01" min="0" defaultValue={item?item.price/100:''} required/></label>
      <label>Mínimo exibido em minutos<input type="number" name="min_minutes" min="15" max="720" defaultValue={item?.min_minutes} required/></label>
      <label>Duração reservada em minutos<input type="number" name="minutes" min="15" max="720" defaultValue={item?.minutes} required/></label>
    </div>
    <label className="checkbox"><input type="checkbox" name="active" defaultChecked={item?.active ?? true}/>Disponível para agendamento</label>
    <label className="checkbox"><input type="checkbox" name="maintenance" defaultChecked={item?.maintenance}/>Manutenção</label>
    <button className="button outline">Salvar variante</button>
  </form>;
}
function CourseDateForm({course,item}: {course:number;item?:DateItem}) {
  return <form action={save} className="form-box">
    <Fields kind="date" id={item?.id}/><input type="hidden" name="course" value={course}/>
    {item ? <strong>{dateTime(item.starts)}</strong> : <label>Data e hora de São Paulo<input type="datetime-local" name="start" required/></label>}
    <label>Vagas<input name="capacity" type="number" min="1" max="100" required defaultValue={item?.capacity ?? 1}/></label>
    <label className="checkbox"><input type="checkbox" name="published" defaultChecked={item?.published}/>Publicar data na agenda</label>
    <button className="button outline">Salvar data</button>
  </form>;
}
export default async function Admin({searchParams}: {searchParams:Promise<{mensagem?:string;data?:string;status?:string;tipo?:string}>}) {
  const query = await searchParams;
  const db = await administrator();
  if (!db) return <main className="shell admin login">
    <div className="admin-masthead"><a className="brand" href="/">Studio Ana Luz <span>BEAUTY</span></a><a href="/">Voltar ao site</a></div>
    <div className="login-layout">
      <div><h1>Painel do estúdio</h1>
        {query.mensagem && <p className="notice" role="status">{query.mensagem}</p>}
        <form action={login} className="form-box"><label>E-mail<input name="email" type="email" autoComplete="username" required/></label><label>Senha<input name="password" type="password" autoComplete="current-password" required/></label><button className="button">Entrar</button></form>
      </div>
      <img src="/campaign/borgonha.webp" alt="" className="login-photo"/>
    </div>
  </main>;
  const selectedDate = query.data && /^\d{4}-\d{2}-\d{2}$/.test(query.data) && Number.isFinite(Date.parse(query.data)) ? query.data : '';
  let bookingQuery = db.from('bookings').select('*').order('starts').limit(250);
  if (selectedDate) {
    const start = new Date(selectedDate+'T00:00:00-03:00');
    bookingQuery=bookingQuery.gte('starts',start.toISOString()).lt('starts',new Date(start.getTime()+86400000).toISOString());
  }
  if (query.status && Object.hasOwn(statuses,query.status)) bookingQuery=bookingQuery.eq('status',query.status);
  if (query.tipo==='servico') bookingQuery=bookingQuery.not('variant_id','is',null);
  if (query.tipo==='curso') bookingQuery=bookingQuery.not('course_date_id','is',null);
  const results = await Promise.all([
    bookingQuery,db.from('hours').select('*').order('weekday').order('opens'),db.from('blocks').select('*').order('starts'),
    db.from('services').select('*,variants(*)').order('id').order('id',{referencedTable:'variants'}),
    db.from('courses').select('*').order('id'),db.from('course_dates').select('*').order('starts'),db.from('settings').select('*').single(),
  ]);
  const [bookings,hours,blocks,services,courses,dates,config] = results.map(r=>r.data);
  const settings = config ?? {};
  return <main className="shell admin">
    <div className="admin-masthead"><a className="brand" href="/" aria-label="Ver site do Studio Ana Luz Beauty">Studio Ana Luz <span>BEAUTY</span></a><form action={logout}><button className="button outline small">Sair</button></form></div>
    <h1>Painel do estúdio</h1>
    <nav className="nav" aria-label="Seções do painel">{sections.map(([id,name])=><a href={'#'+id} key={id}>{name}</a>)}</nav>
    {query.mensagem && <p className="notice" role="status">{query.mensagem}</p>}
    {results.some(r=>r.error) && <p className="error" role="alert">Parte dos dados não carregou. Confira a configuração do banco.</p>}
    <section id="agenda"><h2>Agenda</h2>
      <form className="form-box admin-row" method="get" action="/admin#agenda">
        <label>Data<input name="data" type="date" defaultValue={selectedDate}/></label>
        <label>Status<select name="status" defaultValue={query.status ?? ''}><option value="">Todos</option>{Object.entries(statuses).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
        <label>Tipo<select name="tipo" defaultValue={query.tipo ?? ''}><option value="">Todos</option><option value="servico">Atendimento</option><option value="curso">Curso</option></select></label>
        <button className="button outline">Filtrar</button>
      </form>
      {bookings?.length===0 && <p>Nenhuma solicitação encontrada.</p>}
      {bookings?.map((b:{id:number;name:string;label:string;starts:string;phone:string;status:string;review:boolean;price:number;course_date_id:number|null})=>{
        const original = dates?.find((d:DateItem)=>d.id===b.course_date_id);
        const alternatives = (dates ?? []).filter((d:DateItem)=>d.course_id===original?.course_id && d.published && d.id!==original?.id && new Date(d.starts)>new Date());
        return <details key={b.id}><summary>{dateTime(b.starts)} · {b.name} · {statuses[b.status]}{b.review?' · Avaliação necessária':''}</summary>
          <p>{b.label} · {money(b.price)} · WhatsApp {b.phone}</p>
          <a href={whatsapp(b.phone,'Olá, '+b.name+'! Aqui é a Ana Luiza, do Studio Ana Luz Beauty. Estou entrando em contato sobre sua solicitação de '+b.label+' para '+dateTime(b.starts)+'.')} target="_blank" rel="noreferrer">Abrir conversa no WhatsApp</a>
          <form action={save} className="form-box admin-row"><Fields kind="booking" id={b.id}/>
            <label>Status<select name="status" defaultValue={b.status}>{Object.entries(statuses).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
            {b.course_date_id ? <label>Reagendar para<select name="date" defaultValue=""><option value="">Manter data</option>{alternatives.map((d:DateItem)=><option value={d.id} key={d.id}>{dateTime(d.starts)}</option>)}</select></label> : <label>Reagendar em horário de São Paulo<input type="datetime-local" name="start" min={day()+'T00:00'}/></label>}
            <button className="button">Salvar solicitação</button>
          </form>
        </details>;
      })}
    </section>
    <section id="expediente"><h2>Expediente e bloqueios</h2><p>Cadastre uma faixa por turno. Para criar um intervalo, deixe um espaço entre os turnos. Dias sem faixas ficam fechados.</p>
      <form action={save} className="form-box admin-row"><Fields kind="hours"/>
        <label>Dia da semana<select name="weekday">{weekdays.map((w,i)=><option key={w} value={i}>{w}</option>)}</select></label>
        <label>Início<input name="opens" type="time" required/></label><label>Fim<input name="closes" type="time" required/></label><button className="button">Adicionar faixa</button>
      </form>
      {hours?.map((h:{id:number;weekday:number;opens:string;closes:string})=><form key={h.id} action={save} className="admin-row"><Fields kind="hours" id={h.id}/><p>{weekdays[h.weekday]} · {h.opens.slice(0,5)} a {h.closes.slice(0,5)}</p><button className="button outline small">Remover faixa</button></form>)}
      <h3>Folgas e horários bloqueados</h3>
      <form action={save} className="form-box admin-row"><Fields kind="block"/><label>Início<input name="start" type="datetime-local" required/></label><label>Fim<input name="end" type="datetime-local" required/></label><label>Motivo<input name="reason"/></label><button className="button">Bloquear período</button></form>
      {blocks?.map((b:{id:number;starts:string;ends:string;reason:string})=><form key={b.id} action={save} className="admin-row"><Fields kind="block" id={b.id}/><p>{dateTime(b.starts)} a {dateTime(b.ends)} {b.reason}</p><button className="button outline small">Remover bloqueio</button></form>)}
    </section>
    <section id="catalogo"><h2>Catálogo</h2><details><summary>Novo serviço</summary><CatalogForm kind="service"/></details>
      {services?.map((s:RecordItem & {variants:Parameters<typeof VariantForm>[0]['item'][]})=><details key={s.id}><summary>{s.name}</summary><CatalogForm kind="service" item={s}/>
        <h3>Variantes</h3>{s.variants.map(v=><VariantForm key={v?.id} service={s.id} item={v}/>)}<details><summary>Nova variante</summary><VariantForm service={s.id}/></details>
      </details>)}
    </section>
    <section id="cursos"><h2>Cursos</h2><p>Uma vaga para aulas individuais. Para turmas, informe a capacidade de cada data.</p><details><summary>Novo curso</summary><CatalogForm kind="course"/></details>
      {courses?.map((c:RecordItem)=><details key={c.id}><summary>{c.name}</summary><CatalogForm kind="course" item={c}/>
        <h3>Datas</h3>{(dates ?? []).filter((d:DateItem)=>d.course_id===c.id).map((d:DateItem)=><CourseDateForm key={d.id} course={c.id} item={d}/>)}<details><summary>Nova data</summary><CourseDateForm course={c.id}/></details>
      </details>)}
    </section>
    <section id="configuracao"><h2>Contato e localização</h2>
      <form action={save} className="form-box"><Fields kind="settings"/><label>Endereço<input name="address" required defaultValue={settings.address}/></label><div className="admin-row"><label>Cidade<input name="city" defaultValue={settings.city}/></label><label>UF<input name="uf" maxLength={2} defaultValue={settings.uf}/></label><label>WhatsApp com código 55 e DDD<input name="whatsapp" type="tel" defaultValue={settings.whatsapp}/></label></div><button className="button">Salvar dados do estúdio</button></form>
      <h3>Galeria</h3><form action={save} className="form-box"><Fields kind="gallery"/><label>Foto<input name="photo" type="file" accept={photoTypes} required/></label><button className="button">Adicionar foto</button></form>
      <div className="gallery">{settings.gallery?.map((url:string)=><form key={url} action={save}><Fields kind="gallery"/><img src={url} alt="Foto da galeria"/><button className="button outline small" name="remove" value={url}>Remover foto</button></form>)}</div>
    </section>
  </main>;
}
