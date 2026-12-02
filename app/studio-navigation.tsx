'use client';

import {useEffect,useRef,useState} from 'react';

const links = [
  {id:'galeria',label:'Galeria'},
  {id:'servicos',label:'Serviços'},
  {id:'agendar',label:'Agendar'},
  {id:'cursos',label:'Cursos'},
  {id:'localizacao',label:'Localização'},
];

export default function StudioNavigation() {
  const header = useRef<HTMLElement>(null);
  const [active,setActive] = useState('');

  useEffect(()=>{
    const sections = links.flatMap(({id})=>{
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    let frame = 0;

    function sync() {
      frame = 0;
      const marker = (header.current?.getBoundingClientRect().bottom ?? 0)+32;
      const scroller = document.scrollingElement;
      const atBottom = scroller && scroller.scrollTop>0 &&
        scroller.scrollHeight-scroller.clientHeight-scroller.scrollTop<3;
      const current = atBottom ? sections.at(-1) :
        sections.findLast(section=>section.getBoundingClientRect().top<=marker);
      setActive(current?.id ?? '');
      const nav = header.current?.querySelector('nav');
      const link = nav?.querySelector<HTMLAnchorElement>(`a[href="#${current?.id}"]`);
      if (nav && link) {
        nav.style.setProperty('--indicator-x', link.offsetLeft+'px');
        nav.style.setProperty('--indicator-width', link.offsetWidth+'px');
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }

    const resize = new ResizeObserver(schedule);
    if (header.current) resize.observe(header.current);
    header.current?.querySelectorAll('nav a').forEach(link=>resize.observe(link));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    schedule();

    return ()=>{
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  },[]);

  return (
    <header className="header" ref={header}>
      <div className="shell nav">
        <a className="brand" href="#" aria-label="Studio Ana Luz Beauty">Studio Ana Luz <span>BEAUTY</span></a>
        <nav aria-label="Menu principal">
          <span aria-hidden="true" className="nav-indicator" data-visible={Boolean(active && active!=='agendar')}/>
          {links.filter(link=>link.id!=='agendar').map(link=>(
            <a key={link.id} href={'#'+link.id} aria-current={active===link.id?'location':undefined}>{link.label}</a>
          ))}
        </nav>
        <a className="button small nav-book" href="#agendar" aria-current={active==='agendar'?'location':undefined}>Agendar</a>
      </div>
    </header>
  );
}
