'use client';

import Image from 'next/image';
import {useEffect, useState} from 'react';

const scenes = [
  {src: '/campaign/leveza.webp', title: 'Unhas em tom nude'},
  {src: '/campaign/borgonha.webp', title: 'Esmaltação em tom bordô', framing: 'detail'},
];

export default function StudioHero() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setActive((active + 1) % scenes.length), 7000);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section className="studio-hero" aria-labelledby="studio-title">
      <div className="studio-stage shell">
        <div className="studio-copy">
          <h1 id="studio-title">Alongamentos com <em>acabamento natural</em></h1>
          <p className="studio-intro">Com Ana Luiza, nail designer há 8 anos.</p>
          <div className="actions">
            <a href="#agendar" className="button studio-primary">Agendar atendimento</a>
            <a href="#cursos" className="button studio-secondary">Ver cursos</a>
          </div>
        </div>
      </div>
      <div className="studio-scenes" id="studio-scenes">
        {scenes.map((scene, index) => (
          <div className="studio-scene" key={scene.src} data-framing={scene.framing} data-active={index === active} aria-hidden={index !== active}>
            <Image src={scene.src} alt={scene.title} fill sizes="100vw" preload={index === 0} loading={index === 0 ? undefined : 'eager'}/>
          </div>
        ))}
      </div>
      <div className="studio-meta" role="group" aria-label="Imagens da abertura">
        {scenes.map((scene, index) => (
          <button type="button" key={scene.src} aria-label={scene.title} aria-controls="studio-scenes"
            aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)}>
            <span aria-hidden="true"/>
          </button>
        ))}
      </div>
    </section>
  );
}
