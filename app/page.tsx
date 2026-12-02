import {database} from '../lib/db';
import catalog from '../lib/catalog.json';
import {duration,money,whatsapp,type Course,type Service,type Settings} from '../lib/format';
import Booking from './booking';

export const dynamic = 'force-dynamic';
export default async function Home() {
  const db = database();
  let services: Service[] = catalog;
  let courses: Course[] = [];
  let settings: Settings & {gallery:string[]} = {address:'Condomínio Buritis, Rua 9, loja 357',city:'',uf:'',whatsapp:'',gallery:['/catalog/molde-f1.jpg','/catalog/blindagem.jpg','/catalog/manicure-pedicure.jpg']};
  if (db) {
    const [serviceRows,courseRows,settingRow] = await Promise.all([
      db.from('services').select('*, variants(*)').eq('active',true).order('id').order('id',{referencedTable:'variants'}),
      db.rpc('public_courses'),
      db.from('settings').select('*').eq('id',1).single(),
    ]);
    if (serviceRows.data) services = serviceRows.data.map(s=>({...s,variants:s.variants.filter((v: {active:boolean})=>v.active)}));
    if (courseRows.data) courses = courseRows.data;
    if (settingRow.data) settings = settingRow.data;
  }
  const gallery = settings.gallery;
  return <>
    <header className="header"><div className="shell nav"><a className="brand" href="#" aria-label="Studio Ana Luz Beauty">Studio Ana Luz <span>BEAUTY</span></a><nav aria-label="Menu principal"><a href="#servicos">Serviços</a><a href="#cursos">Cursos</a><a href="#localizacao">Localização</a></nav><a className="button small nav-book" href="#agendar">Agendar</a></div></header>
    <main>
      <section className="hero"><div className="shell hero-grid"><div className="hero-copy"><p className="eyebrow">NAIL DESIGNER · ANA LUIZA</p><h1>Studio Ana Luz <em>Beauty</em></h1><p className="intro">Alongamentos com acabamento natural e cuidado em cada detalhe.</p><div className="actions"><a href="#agendar" className="button">Agendar atendimento</a><a href="#cursos" className="button outline">Ver cursos</a></div></div><div className="hero-photo">{catalog[1].image && <img src={catalog[1].image} alt="Alongamento com acabamento natural, do catálogo do estúdio"/>}</div></div></section>
      <section id="servicos" className="shell section"><p className="eyebrow">CATÁLOGO</p><h2>Serviços do estúdio</h2><div className="cards">{services.filter(s=>s.variants.length).map(s=><article className="card" key={s.id}>
        {s.image && <img className="card-photo" src={s.image} alt={s.name} loading="lazy"/>}
        <div className="card-body"><h3>{s.name}</h3><p>{s.description}</p><div className="prices">{s.variants.map(v=><div key={v.id}><span>{s.variants.length>1 ? v.name : 'Valor'} <small>{duration(v.min_minutes)}{v.minutes!==v.min_minutes && ' a '+duration(v.minutes)}</small></span><strong>{money(v.price)}</strong></div>)}</div><a className="button outline" href={'?servico='+s.id+'#agendar'}>Agendar</a></div>
      </article>)}</div><details><summary>Cutilagem russa</summary><p>Manicure combinada com broca 659 e alicate ou tesoura, usada para trabalhar cutículas mais profundas com precisão. O catálogo indica seu uso nos procedimentos de unhas.</p><img className="technique-photo" src="/catalog/cutilagem-russa.jpg" alt="Acabamento após cutilagem russa" loading="lazy"/></details></section>
      <section className="soft section" id="agendar"><div className="shell booking-layout"><div><p className="eyebrow">ATENDIMENTOS</p><h2>Agende seu atendimento</h2><p>Escolha seu serviço e envie uma solicitação. A confirmação é feita pelo estúdio.</p></div><Booking services={services} courses={[]} mode="service" connected={Boolean(db)}/></div></section>
      <section className="section shell" id="cursos"><p className="eyebrow">CURSOS</p><h2>Aprenda com Ana Luiza</h2>
        {courses.map(c=><article className="course" key={c.id}>{c.image && <img src={c.image} alt={c.name} loading="lazy"/>}<div><h3>{c.name}</h3><p>{c.description}</p><p>{duration(c.minutes)} · {money(c.price)}</p></div></article>)}
        {courses.some(c=>c.sessions.length) ? <Booking services={[]} courses={courses} mode="course" connected={Boolean(db)}/> : <><p>Novas datas em breve</p>{settings.whatsapp && <a className="button outline" href={whatsapp(settings.whatsapp,'Olá, Ana Luiza! Gostaria de saber mais sobre os cursos do estúdio.')}>Consultar Ana Luiza</a>}</>}
      </section>
      <section id="galeria" className="soft section"><div className="shell"><div className="about"><img src="/catalog/ana.jpg" alt="Ana Luiza" loading="lazy"/><div><p className="eyebrow">SOBRE O ESTÚDIO</p><h2>Prazer, Ana Luiza</h2><p>Nail designer há 8 anos, especializada em alongamentos com acabamento natural.</p></div></div>{gallery.length>0 && <div className="gallery">{gallery.map((image,i)=><img key={image+i} src={image} loading="lazy" alt="Trabalho do Studio Ana Luz Beauty"/>)}</div>}<a href="https://www.instagram.com/studioanaluzbeauty/">@studioanaluzbeauty</a></div></section>
      <section id="localizacao" className="section shell info-grid"><div><h2>Localização</h2><address>{settings.address}{settings.city && <><br/>{settings.city}{settings.uf && ' · '+settings.uf}</>}{!settings.city && settings.uf && <><br/>{settings.uf}</>}</address>{settings.whatsapp && <p><a href={whatsapp(settings.whatsapp,'Olá! Gostaria de falar com o Studio Ana Luz Beauty.')}>Fale com o estúdio</a></p>}</div>
      <div id="regulamento"><h2>Regulamento</h2><details><summary>Manutenção e duração</summary><p>A manutenção de trabalhos feitos por outras profissionais depende de avaliação. Procedimentos de alongamento podem levar de 2h30 a 3h.</p></details><details><summary>Desmarcações e atrasos</summary><p>Desmarcações com menos de 24 horas só podem ser reagendadas mediante sinal de 30% do valor do procedimento. Em caso de novo não comparecimento, o sinal não é reembolsado. A tolerância é de até 15 minutos, desde que você avise antes.</p></details><details><summary>Formas de pagamento</summary><p>O estúdio aceita débito, crédito e Pix. Toda cobrança, incluindo eventual sinal, é tratada diretamente pelo estúdio.</p></details></div></section>
    </main><footer><div className="shell nav"><a className="brand" href="#">Studio Ana Luz <span>BEAUTY</span></a><a href="/admin">Painel administrativo</a></div></footer>
  </>;
}
