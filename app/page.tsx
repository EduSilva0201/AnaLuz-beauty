import {database} from '../lib/db';
import catalog from '../lib/catalog.json';
import {bookingWhatsApp,duration,money,whatsapp,type Course,type Service,type Settings} from '../lib/format';
import Booking from './booking';
import StudioHero from './studio-hero';
import StudioMotion from './studio-motion';
import StudioNavigation from './studio-navigation';
import HaloCard from './halo-card';
import WorkGallery from './work-gallery';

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
  const bookableServices = services.filter(service => service.variants.length);
  const featuredService = bookableServices.find(service => service.id === 2);
  const displayServices = featuredService
    ? [featuredService, ...bookableServices.filter(service => service !== featuredService)]
    : bookableServices;
  return <>
    <StudioNavigation />
    <main className="studio-home"><StudioMotion />
      <StudioHero />
      <section id="galeria" className="soft section"><div className="shell studio-profile">{gallery.length>0 && <WorkGallery photos={gallery.map((src,i)=>({src,title:services.find(service=>service.image===src)?.name ?? catalog.find(service=>service.image===src)?.name ?? 'Trabalho '+(i+1)}))}/>}<div className="about"><img src="/catalog/ana.jpg" alt="Ana Luiza" loading="lazy"/><div><h2>Prazer, Ana Luiza</h2><p>Nail designer há 8 anos, especializada em alongamentos com acabamento natural.</p><a href="https://www.instagram.com/studioanaluzbeauty/">@studioanaluzbeauty</a></div></div></div></section>
      <section id="servicos" className="shell section catalog-section"><div className="catalog-heading"><h2>Serviços do estúdio</h2><span>{displayServices.length} serviços</span></div><div className="cards">{displayServices.map(s=><HaloCard key={s.id} image={s.image} title={s.name}>
          <header><h3>{s.name}</h3><p>{s.description}</p></header>
          <div className="halo-content prices">
            {s.variants.map(v=><div key={v.id}><span>{s.variants.length>1 ? v.name : 'Valor'} <small>{duration(v.min_minutes)}{v.minutes!==v.min_minutes && ' a '+duration(v.minutes)}</small></span><strong>{money(v.price)}</strong></div>)}
          </div>
          <div className="halo-footer"><a className="button halo-button" data-book-service={s.id} href={'?servico='+s.id+'#agendar'}>Agendar</a></div>
        </HaloCard>)}</div><details><summary>Cutilagem russa</summary><p>Manicure combinada com broca 659 e alicate ou tesoura, usada para trabalhar cutículas mais profundas com precisão. O catálogo indica seu uso nos procedimentos de unhas.</p><img className="technique-photo" src="/catalog/cutilagem-russa.jpg" alt="Acabamento após cutilagem russa" loading="lazy"/></details></section>
      <section className="soft section booking-section" id="agendar"><div className="shell booking-layout"><div><h2>Agende seu atendimento</h2><p>Escolha seu serviço e envie uma solicitação. A confirmação é feita pelo estúdio.</p></div><Booking services={services} courses={[]} mode="service" connected={Boolean(db)}/></div></section>
      <section className="section shell course-section" id="cursos"><div className="course-intro"><img src="/catalog/cutilagem-russa.jpg" alt="" loading="lazy"/><div><p className="eyebrow">CURSOS</p><h2>Aprenda com Ana Luiza</h2>
        <p>Em um curso de nail design, a prática costuma começar pelo preparo da unha natural. Depois, você trabalha a aplicação do gel, a construção do formato e o lixamento para chegar a um acabamento uniforme.</p>
        <p>Praticar com orientação ajuda a dosar o produto, perceber diferenças de espessura e ganhar segurança para repetir a técnica nos seus atendimentos.</p>
        <a className="button" href={bookingWhatsApp('course')}>Agendar curso pelo WhatsApp</a>
      </div></div>
        {courses.length>0 && <div className="cards">{courses.map(c=><HaloCard key={c.id} image={c.image} title={c.name}>
          <header><h3>{c.name}</h3><p>{c.description}</p></header>
          <div className="halo-content prices"><div><span>{duration(c.minutes)}</span><strong>{money(c.price)}</strong></div></div>
        </HaloCard>)}</div>}
        {courses.some(c=>c.sessions.length) && <Booking services={[]} courses={courses} mode="course" connected={Boolean(db)}/>}
      </section>
      <section id="localizacao" className="section shell info-grid"><div><h2>Localização</h2><address>{settings.address}{settings.city && <><br/>{settings.city}{settings.uf && ' · '+settings.uf}</>}{!settings.city && settings.uf && <><br/>{settings.uf}</>}</address>{settings.whatsapp && <p><a href={whatsapp(settings.whatsapp,'Olá! Gostaria de falar com o Studio Ana Luz Beauty.')}>Fale com o estúdio</a></p>}</div>
      <div id="regulamento"><h2>Regulamento</h2><details><summary>Manutenção e duração</summary><p>A manutenção de trabalhos feitos por outras profissionais depende de avaliação. Procedimentos de alongamento podem levar de 2h30 a 3h.</p></details><details><summary>Desmarcações e atrasos</summary><p>Desmarcações com menos de 24 horas só podem ser reagendadas mediante sinal de 30% do valor do procedimento. Em caso de novo não comparecimento, o sinal não é reembolsado. A tolerância é de até 15 minutos, desde que você avise antes.</p></details><details><summary>Formas de pagamento</summary><p>O estúdio aceita débito, crédito e Pix. Toda cobrança, incluindo eventual sinal, é tratada diretamente pelo estúdio.</p></details></div></section>
    </main><footer><div className="shell nav"><a className="brand" href="#">Studio Ana Luz <span>BEAUTY</span></a><a href="/admin">Painel administrativo</a></div></footer>
  </>;
}
