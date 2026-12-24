import { useLayoutEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { casePreview } from '../config/cases.js';

function CaseImage({ slide, label, full = false }) {
  const preview = casePreview(slide.src);
  const [src, setSrc] = useState(full ? slide.src : preview);

  return (
    <img
      className="object-contain"
      width={slide.vertical ? 1512 : 2688}
      height={slide.vertical ? 2688 : 1512}
      src={src}
      alt={label}
      loading="eager"
      decoding="async"
      onError={() => setSrc(full ? preview : slide.src)}
      style={full ? { backgroundImage: `url("${preview}")` } : undefined}
    />
  );
}

function CaseMedia({ slide, label, onExpand }) {
  const [failed, setFailed] = useState(false);
  if (slide.video && __LOCAL_MEDIA__.includes(slide.video) && !failed) {
    return (
      <video
        className="h-full w-full object-contain"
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
    <button
      type="button"
      className="z-case-preview"
      aria-label={'Ampliar captura de ' + label}
      aria-haspopup="dialog"
      onClick={onExpand}
    >
      <CaseImage slide={slide} label={label} />
    </button>
  );
}

function LightboxImage({ slide, label }) {
  const image = useRef(null);
  const [zoom, setZoom] = useState(null);

  function toggleZoom(event) {
    if (zoom) return setZoom(null);
    const rect = image.current.getBoundingClientRect();
    setZoom({
      x: event.detail ? (event.clientX - rect.left) / rect.width : 0.5,
      y: event.detail ? (event.clientY - rect.top) / rect.height : 0.5,
    });
  }

  useLayoutEffect(() => {
    if (!zoom) return;
    const dialog = image.current.closest('dialog');
    const rect = image.current.getBoundingClientRect();
    dialog.scrollBy(
      rect.left + rect.width * zoom.x - dialog.clientWidth / 2,
      rect.top + rect.height * zoom.y - dialog.clientHeight / 2,
    );
  }, [zoom]);

  return (
    <button
      ref={image}
      type="button"
      className="z-lightbox-image"
      style={{ '--ratio': slide.vertical ? '9 / 16' : '16 / 9' }}
      aria-label={zoom ? 'Ajustar a la pantalla' : 'Acercar para ver detalles'}
      aria-pressed={!!zoom}
      onClick={toggleZoom}
    >
      <CaseImage slide={slide} label={label} full />
    </button>
  );
}

export default function CaseGallery({ item }) {
  const { id, name, category, description, gallery } = item;
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef(null);
  const tabs = useRef([]);
  const slide = gallery[active];
  const label = name + ' · ' + slide.alt;

  function expand() {
    setExpanded(true);
    dialog.current.showModal();
  }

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
        <div className={slide.vertical ? 'z-phone-frame aspect-[9/16]' : 'aspect-video'}>
          <CaseMedia key={slide.src} slide={slide} label={label} onExpand={expand} />
        </div>
        <button className="z-expand" type="button" aria-haspopup="dialog" onClick={expand}>
          <Maximize2 size={14} aria-hidden="true" />
          Ampliar captura
        </button>
        <dialog
          ref={dialog}
          className="z-lightbox"
          aria-label={label}
          onClick={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.close();
          }}
          onClose={() => setExpanded(false)}
        >
          <button
            type="button"
            className="z-lightbox-close"
            aria-label="Cerrar captura"
            onClick={() => dialog.current.close()}
          >
            <X aria-hidden="true" />
          </button>
          {expanded && <LightboxImage slide={slide} label={label} />}
        </dialog>
      </div>
    </article>
  );
}
