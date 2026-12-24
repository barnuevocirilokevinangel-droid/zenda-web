import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Maximize2 } from 'lucide-react';

function CaseMedia({ slide, name }) {
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState('loading');
  const label = name + ' · ' + slide.alt;
  if (slide.video && __LOCAL_MEDIA__.includes(slide.video) && !failed) {
    return (
      <video
        className="z-phone-frame"
        aria-label={label}
        poster={slide.src}
        src={slide.video}
        controls
        playsInline
        preload="none"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <a
      href={slide.src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={'Ampliar en otra pestaña · ' + label}
    >
      {status === 'loading' && <span role="status">Cargando captura…</span>}
      {status === 'error' && <span role="status">Abrir captura original</span>}
      <img
        className={slide.vertical ? 'z-phone-frame' : undefined}
        loading="lazy"
        decoding="async"
        src={slide.src}
        alt={label}
        style={{ opacity: status === 'ready' ? 1 : 0, transition: 'opacity 0.18s ease-out' }}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
      />
    </a>
  );
}

export default function CaseGallery({ item }) {
  const { id, name, category, description, gallery } = item;
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const tabs = useRef([]);
  const slide = gallery[active];

  function handleKey(event) {
    const count = gallery.length;
    const next = {
      ArrowRight: (active + 1) % count,
      ArrowLeft: (active + count - 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next].focus();
  }

  return (
    <article id={id} aria-labelledby={id + '-name'}>
      <div className="z-story">
        <small>{category}</small>
        <h3 id={id + '-name'}>{name}</h3>
        <p>{description}</p>
        <div role="tablist" aria-label={'Vistas de ' + name} className="z-tabs" onKeyDown={handleKey}>
          {gallery.map(({ tab }, i) => (
            <button
              key={tab}
              ref={(node) => {
                tabs.current[i] = node;
              }}
              type="button"
              className="z-tab"
              role="tab"
              id={id + '-tab-' + i}
              aria-selected={active === i}
              aria-controls={id + '-panel'}
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div
        role="tabpanel"
        id={id + '-panel'}
        aria-labelledby={id + '-tab-' + active}
        className="z-evidence"
      >
        <div className="z-case-stage" data-vertical={!!slide.vertical}>
          <AnimatePresence initial={false}>
            <motion.div
              key={slide.src}
              className="z-case-slide"
              initial={reduced ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <CaseMedia slide={slide} name={name} />
            </motion.div>
          </AnimatePresence>
        </div>
        <a className="z-expand" href={slide.src} target="_blank" rel="noopener noreferrer">
          <Maximize2 size={14} aria-hidden="true" />
          Ampliar captura
        </a>
      </div>
    </article>
  );
}
