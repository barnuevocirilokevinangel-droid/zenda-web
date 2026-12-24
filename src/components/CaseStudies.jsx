import CaseGallery from './CaseGallery.jsx';
import ScrollReveal from './ScrollReveal.jsx';

const CASES = [
  {
    id: 'caso-dolciangel',
    name: 'Dolciangel',
    category: 'Pastelería · Contenido y pedidos',
    gallery: [
      {
        id: 'content',
        tab: 'Video',
        title: 'Estrategia de Contenido & Video',
        src: '/cases/dolciangel-content.jpg',
        fit: 'contain', // vertical smartphone (Reels / TikTok)
        fallback: 'reel',
      },
      {
        id: 'web',
        tab: 'Catálogo',
        title: 'Catálogo Digital & Conversión Web',
        src: '/cases/dolciangel-web.jpg',
        fit: 'cover',
        fallback: 'catalog',
      },
      {
        id: 'whatsapp',
        tab: 'WhatsApp',
        title: 'Embudo WhatsApp',
        src: '/cases/dolciangel-whatsapp.jpg',
        fit: 'cover',
        fallback: 'whatsapp',
      },
    ],
    challenge: 'En horas punta, responder cada consulta a mano retrasaba los pedidos.',
    system: [
      'Videos que muestran los productos de la pastelería.',
      'Catálogo interactivo para elegir antes de escribir.',
      'Envío automático del pedido a WhatsApp.',
    ],
    impact: [
      'Mayor alcance de clientes y posicionamiento de marca.',
      'Reducción del tiempo operativo en la toma de pedidos.',
      'Centralización comercial multisede.',
    ],
  },
  {
    id: 'caso-zenda-core',
    name: 'Zenda Core',
    category: 'Zenda · Software y agenda',
    gallery: [
      {
        id: 'ui',
        tab: 'Web',
        title: 'Landing Page Corporativa & UI',
        src: '/cases/zenda-ui.jpg',
        fit: 'cover',
        fallback: 'landing',
      },
      {
        id: 'funnel',
        tab: 'Agenda',
        title: 'Agenda',
        src: '/cases/zenda-funnel.jpg',
        fit: 'cover',
        fallback: 'funnel',
      },
      {
        id: 'realtime',
        tab: 'Tiempo Real',
        title: 'Arquitectura en Tiempo Real',
        src: '/cases/zenda-realtime.jpg',
        fit: 'cover',
        fallback: 'realtime',
      },
    ],
    challenge: 'Al iniciar cada conversación faltaban datos para preparar la reunión.',
    system: [
      'Diagnóstico y elección de horario en tres pasos.',
      'Registro del negocio y del horario en Zenda OS.',
      'Confirmación de la cita por WhatsApp.',
    ],
    impact: ['El equipo recibe el contexto del negocio antes de la reunión.'],
  },
];

export default function CaseStudies() {
  return (
    <ScrollReveal as="section" className="z-wrap z-section" id="casos">
      <p className="z-label">Casos reales</p>
      <h2>Del primer clic al pedido o la cita</h2>
      <div className="z-cases">
        {CASES.map((item) => (
          <article key={item.id} id={item.id}>
            <CaseGallery name={item.name} slides={item.gallery} />
            <div className="z-story">
              <small>{item.category}</small>
              <h3>{item.name}</h3>
              <p>{item.challenge}</p>
              <ul>
                {item.system.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="z-impact">{item.impact.join(' ')}</p>
            </div>
          </article>
        ))}
      </div>
    </ScrollReveal>
  );
}
