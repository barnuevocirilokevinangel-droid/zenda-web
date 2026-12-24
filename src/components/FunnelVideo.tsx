import { useId, useRef, useState } from 'react';
import { Play } from 'lucide-react';

declare const __LOCAL_MEDIA__: string[];

function Cover() {
  const id = useId();
  return (
    <svg viewBox="0 0 800 450" className="z-wave" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2=".2">
          <stop stopColor="#1E3A8A" />
          <stop offset=".27" stopColor="#1386FF" />
          <stop offset=".55" stopColor="#00E5FF" />
          <stop offset=".88" stopColor="#1965E6" />
          <stop offset="1" stopColor="#234798" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={'url(#' + id + ')'} strokeWidth=".85">
        {Array.from({ length: 58 }, (_, i) => (
          <path
            key={i}
            opacity={0.8 - i * 0.01}
            d={`M-10 ${90 + i * 5} C270 ${-50 + i * 6},450 ${590 - i * 9},810 ${210 - i * 2}
              M-10 ${310 + i * 2} C300 ${520 - i * 6},505 ${-140 + i * 8},810 ${85 + i * 4}`}
          />
        ))}
      </g>
    </svg>
  );
}

export default function FunnelVideo({ src, final = false }: { src: string; final?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const available = src && !failed && (!src.startsWith('/videos/') || __LOCAL_MEDIA__.includes(src));
  const text = final ? 'Video de confirmación' : 'Video de presentación';
  function play() {
    setPlaying(true);
    video.current?.play().catch(() => {
      setPlaying(false);
      setFailed(true);
    });
  }
  return (
    <div className="z-player">
      {available && (
        <video
          ref={video}
          controls={playing}
          playsInline
          preload="metadata"
          src={src}
          aria-label={text}
          onEnded={() => setPlaying(false)}
          onError={() => {
            setFailed(true);
            setPlaying(false);
          }}
        />
      )}
      {!playing && (
        <div className="z-cover">
          <Cover />
          <div className="z-caption">
            <img width="28" src="/isotipo-zenda.png" alt="" />
            <time>{final ? '00:30' : '01:30'}</time>
          </div>
          {available ? (
            <button
              type="button"
              className="z-play"
              onClick={play}
              aria-label={'Reproducir ' + text.toLowerCase()}
            >
              <Play fill="currentColor" />
            </button>
          ) : (
            <span className="z-play" aria-hidden="true">
              <Play fill="currentColor" />
            </span>
          )}
          <div className="z-caption">
            {text}
            {!available && ' listo para cargar'}
          </div>
        </div>
      )}
    </div>
  );
}
