'use client';

import {useCallback,useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {bookingWhatsApp,day,dateTime,time,money,duration,type Service,type Course} from '../lib/format';

export default function Booking({services,courses,mode,connected}: {services:Service[];courses:Course[];mode:'service'|'course';connected:boolean}) {
  const isService = mode==='service'; const router = useRouter();
  const [serviceId,setService] = useState(0);
  const [variantId,setVariant] = useState(0);
  const [courseId,setCourse] = useState(0);
  const [sessionId,setSession] = useState(0);
  const [date,setDate] = useState('');
  const [slot,setSlot] = useState('');
  const [slots,setSlots] = useState<string[]>([]);
  const [review,setReview] = useState(false);
  const [loading,setLoading] = useState(false);
  const [sending,setSending] = useState(false);
  const [done,setDone] = useState(false);
  const [error,setError] = useState('');
  const [reload,setReload] = useState(0);
  const service = services.find(s=>s.id===serviceId);
  const variant = service?.variants.find(v=>v.id===variantId);
  const course = courses.find(c=>c.id===courseId);
  const session = course?.sessions.find(s=>s.id===sessionId);
  const available = isService ? !!variant && !!slot : !!session;
  const chooseService = useCallback((id:number) => {
    const item = services.find(s=>s.id===id);
    setService(id); setVariant(item?.variants.length===1 ? item.variants[0].id : 0);
    setSlot(''); setSlots([]); setLoading(false); setReview(false); setError('');
  },[services]);
  useEffect(()=>{
    if (!isService) return;
    let arrival: IntersectionObserver | undefined;
    function restore() {
      arrival?.disconnect();
      const id = Number(new URLSearchParams(location.search).get('servico'));
      chooseService(services.some(s=>s.id===id) ? id : 0);
    }
    function book(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[data-book-service]');
      const section = document.getElementById('agendar');
      if (!link || !section) return;
      event.preventDefault();
      if (location.href !== link.href) history.pushState(null,'',link.href);
      restore();
      setDone(false);
      section.scrollIntoView({block:'start'});
      arrival = new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        const field = section.querySelector('select');
        field?.focus({preventScroll:true});
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          field?.animate([{boxShadow:'0 0 0 4px var(--champagne)'},{boxShadow:'0 0 0 0 transparent'}],{duration:900});
        }
        observer.disconnect();
      }, {threshold:.95});
      arrival.observe(section.querySelector('select') ?? section);
    }
    restore();
    document.addEventListener('click',book);
    window.addEventListener('popstate',restore);
    return ()=>{arrival?.disconnect();document.removeEventListener('click',book);window.removeEventListener('popstate',restore);};
  },[isService,services,chooseService]);
  useEffect(()=>{
    if (!connected || !variantId || !date) return;
    const abort = new AbortController();
    setLoading(true); setSlots([]);
    fetch('/api/agenda?variant='+variantId+'&date='+date,{signal:abort.signal})
      .then(async response=>{
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setSlots(data.slots);
      }).catch(e=>{if (!abort.signal.aborted) setError(e.message);})
      .finally(()=>{if (!abort.signal.aborted) setLoading(false);});
    return ()=>abort.abort();
  },[variantId,date,reload,connected]);
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);setError('');
    try {
      const response = await fetch('/api/agenda',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        variant:isService ? variantId : null,session:isService ? null : sessionId,start:slot,review,name:form.get('name'),phone:form.get('phone'),
      })});
      const result = await response.json();
      if (!response.ok) {
        if (response.status===409) {
          if (isService) {setSlot('');setReload(n=>n+1);}
          else {setSession(0);router.refresh();}
        }
        throw new Error(result.error);
      }
      setDone(true);
    } catch(e) {setError(e instanceof Error ? e.message : 'Não foi possível enviar. Tente novamente.');}
    finally {setSending(false);}
  }
  if (done) return <div className="form-box" role="status"><h3>Solicitação enviada</h3><p><strong>Status: Pendente</strong></p><p>A confirmação depende do estúdio, que entrará em contato pelo WhatsApp informado.</p><a href={isService?'./#agendar':'./#cursos'}>Voltar à agenda</a></div>;
  return <form className="form-box" onSubmit={send}>
    {isService ? <>
      <label>Serviço<select value={serviceId} onChange={e=>chooseService(+e.target.value)} required><option value={0} disabled>Escolha o serviço</option>{services.filter(s=>s.variants.length).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      {service && service.variants.length>1 && <label>Variante<select value={variantId} onChange={e=>{setVariant(+e.target.value);setSlot('');setSlots([]);setLoading(false);setReview(false);setError('');}}><option value={0} disabled>Escolha a variante</option>{service.variants.map(v=><option value={v.id} key={v.id}>{v.name} · {money(v.price)}</option>)}</select></label>}
      {variant && connected && <><label>Data<input type="date" min={day()} max={day(new Date(Date.now()+90*86400000))} value={date} onChange={e=>{setDate(e.target.value);setSlot('');setSlots([]);setLoading(false);setError('');}} required/></label>
      {date && <fieldset><legend>Horários disponíveis</legend><div className="slots" aria-live="polite">{loading ? 'Buscando horários…' : slots.length ? slots.map(s=><label key={s} className="slot"><input type="radio" name="slot" checked={s===slot} onChange={()=>setSlot(s)}/>{time(s)}</label>) : 'Nenhum horário disponível nessa data.'}</div></fieldset>}</>}
    </> : <>
      <label>Curso<select value={courseId} onChange={e=>{setCourse(+e.target.value);setSession(0);setError('');}}><option value={0} disabled>Escolha o curso</option>{courses.filter(c=>c.sessions.length).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      {course && <label>Data<select value={sessionId} onChange={e=>{setSession(+e.target.value);setError('');}}><option value={0} disabled>Escolha a data</option>{course.sessions.map(s=><option key={s.id} value={s.id} disabled={!s.remaining}>{dateTime(s.starts)} · {s.remaining ? s.remaining+' vaga(s)' : 'Lotado'}</option>)}</select></label>}
    </>}
    <a className="button" href={bookingWhatsApp(mode,isService ? [service?.name,variant?.name].filter(Boolean).join(' · ') : course?.name,isService ? slot : session?.starts)}>Agendar {isService ? 'atendimento' : 'curso'} pelo WhatsApp</a>
    {available && <>
      {variant?.maintenance && <label className="checkbox"><input type="checkbox" checked={review} onChange={e=>setReview(e.target.checked)}/>O trabalho foi feito por outra profissional</label>}
      <label>Seu nome<input name="name" autoComplete="name" minLength={2} maxLength={100} required/></label>
      <label>Seu WhatsApp<input name="phone" type="tel" autoComplete="tel" placeholder="DDD e número" maxLength={24} required/></label>
      <div className="summary"><strong>Resumo da solicitação</strong><p>{isService ? service?.name+' · '+variant?.name : course?.name}<br/>{dateTime(isService ? slot : session!.starts)} · {money((isService ? variant?.price : course?.price) ?? 0)}{variant && ' · '+duration(variant.minutes)}</p>{review && <p>Manutenção sujeita a avaliação.</p>}</div>
    </>}
    {error && <p className="error" role="alert">{error}</p>}
    {connected && <button className="button outline" disabled={!available || sending}>{sending?'Enviando…':isService?'Enviar solicitação pelo site':'Solicitar inscrição pelo site'}</button>}
  </form>;
}
