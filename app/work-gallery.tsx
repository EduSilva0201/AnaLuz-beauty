'use client';

import {useEffect, useRef, useState} from 'react';
import './work-gallery.css';

type Photo = {src: string; title: string};

export default function WorkGallery({photos}: {photos: Photo[]}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const lastWheel = useRef(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = photos.length;

  function step(direction: number) {
    setActive(index => (index + direction + total) % total);
  }

  function browse(direction: number) {
    setPlaying(false);
    step(direction);
  }

  function show() {
    dialog.current?.showModal();
    setOpen(true);
    setPlaying(total > 1 && matchMedia('(min-width: 651px) and (prefers-reduced-motion: no-preference)').matches);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = previous; };
  }, [open]);

  useEffect(() => {
    if (!open || !playing || total < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(index => (index + 1) % total);
    }, 4500);
    return () => clearInterval(timer);
  }, [open, playing, total]);

  return (
    <div className="work-gallery">
      <button type="button" className="work-entry" onClick={show} aria-haspopup="dialog">
        <span className="work-stack" aria-hidden="true">
          {photos.slice(0, 3).map((photo, i) => <img key={i} src={photo.src} alt="" loading="lazy"/>)}
        </span>
        <span className="work-entry-copy">
          <span className="work-heading">Galeria de trabalhos</span>
          <span>{total} {total === 1 ? 'foto' : 'fotos'}</span>
          <span className="work-open">Abrir galeria</span>
        </span>
      </button>
      <dialog ref={dialog} className="work-dialog" aria-label="Galeria de trabalhos"
        onClose={() => { setOpen(false); setPlaying(false); }}
        onKeyDown={event => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            browse(event.key === 'ArrowRight' ? 1 : -1);
          }
        }}>
        {open && <div className="work-viewer">
          <div className="work-toolbar"><p>Galeria de trabalhos</p><button type="button" onClick={() => dialog.current?.close()}>Fechar</button></div>
          <div className="work-orbit"
            onPointerDown={event => { swipe.current = event.clientX; }}
            onPointerCancel={() => { swipe.current = null; }}
            onPointerUp={event => {
              if (swipe.current === null) return;
              const distance = event.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(distance) > 35) {
                browse(distance < 0 ? 1 : -1);
              } else if (Math.abs(distance) < 10 && event.target instanceof Element) {
                const side = event.target.closest<HTMLElement>('.work-slide[data-current="false"]');
                if (side) {
                  setPlaying(false);
                  setActive(Number(side.dataset.index));
                }
              }
            }}
            onWheel={event => {
              const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
              if (Math.abs(delta) < 10 || Date.now() - lastWheel.current < 500) return;
              lastWheel.current = Date.now();
              browse(delta > 0 ? 1 : -1);
            }}>
            {photos.map((photo, index) => {
              const offset = (index - active + total) % total;
              const slot = offset > total / 2 ? offset - total : offset;
              if (Math.abs(slot) > 2) return null;
              const depth = Math.abs(slot);
              const transform = 'translate(-50%,-50%) translateX('+slot*(depth===2?34:65)+'%) translateY('+(-depth*6)+'%) rotateY('+(-slot*13)+'deg) scale('+(1-depth*.17)+')';
              return <div key={index} className="work-slide" data-index={index} data-current={slot === 0} style={{transform, zIndex:3-depth}} aria-hidden={slot!==0}>
                <img src={photo.src} alt={photo.title} draggable={false}/>
              </div>;
            })}
          </div>
          <div className="work-bottom">
            <div className="work-description" aria-live={playing?'off':'polite'}>
              <p className="work-caption">{photos[active].title}</p>
              {total>1 && <span className="work-count">{active+1} / {total}</span>}
            </div>
            {total>1 && <div className="work-controls" aria-label="Controles da galeria" role="group"
              onTouchEnd={event => {
                const touch = event.changedTouches[0];
                if (event.touches.length || !touch || !(event.target instanceof Element)) return;
                const button = event.target.closest('button');
                if (button && button.contains(document.elementFromPoint(touch.clientX, touch.clientY))) {
                  event.preventDefault();
                  button.click();
                }
              }}>
              <button type="button" onClick={() => browse(-1)} aria-label="Foto anterior"><span className="work-chevron previous" aria-hidden="true"/></button>
              <button type="button" onClick={() => browse(1)} aria-label="Próxima foto"><span className="work-chevron" aria-hidden="true"/></button>
              <button type="button" onClick={() => setPlaying(value => !value)}>{playing?'Pausar':'Reproduzir'}</button>
            </div>}
          </div>
        </div>}
      </dialog>
    </div>
  );
}
