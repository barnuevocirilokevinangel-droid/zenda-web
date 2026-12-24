import CaseGallery from './CaseGallery.jsx';
import ScrollReveal from './ScrollReveal.jsx';

const CASES = [
  {
    id: 'caso-dolciangel',
    name: 'Dolciangel',
    category: 'Pastelería · Web, catálogo, redes y contenido',
    description:
      'De un video en redes a la carta digital. El cliente puede ver qué postres quedan, armar su pedido y enviarlo por WhatsApp.',
    gallery: [
      { tab: 'Web', src: '/casos/dolciangel-web.jpg', alt: 'Portada de la pastelería con acceso a la carta' },
      {
        tab: 'Carta',
        src: '/casos/dolciangel-carta-destacado.jpg',
        alt: 'Red velvet artesanal con precio y opción de añadir al pedido',
      },
      {
        tab: 'Catálogo',
        src: '/casos/dolciangel-catalogo.jpg',
        alt: 'Catálogo por categorías con disponibilidad de los postres',
      },
      {
        tab: 'Redes',
        src: '/casos/dolciangel-redes.jpg',
        alt: 'Perfil de TikTok con videos de la pastelería',
        vertical: true,
      },
    ],
  },
  {
    id: 'caso-kings',
    name: "King's Barber Shop",
    category: 'Barbería · Sistema de caja, reservas y contenido',
    description:
      'Mostramos el trabajo de los barberos en video. Desde la reserva hasta el cobro, el equipo gestiona cada turno en el mismo sistema.',
    gallery: [
      {
        tab: 'Sistema / Caja',
        src: '/casos/kings-admin.jpg',
        alt: 'Caja rápida con servicios, barberos y métodos de pago',
      },
      {
        tab: 'Contenido',
        src: '/casos/kings-video-portada.jpg',
        video: '/casos/kings-video.mp4',
        alt: 'Video grabado en la barbería para redes sociales',
        vertical: true,
      },
    ],
  },
  {
    id: 'caso-lanchita',
    name: 'Cevichería La Lanchita',
    category: 'Restaurante · POS, Kardex e inventario en vivo',
    description:
      'El equipo toma pedidos por mesa y cobra desde el punto de venta. El Kardex permite revisar los movimientos de insumos y el stock disponible.',
    gallery: [
      {
        tab: 'Sistema POS',
        src: '/casos/lanchita-sistema.jpg',
        alt: 'Punto de venta con cuenta por mesa, carta y acceso al Kardex',
      },
    ],
  },
];

export default function CaseStudies() {
  return (
    <ScrollReveal as="section" className="z-wrap z-section" id="casos">
      <p className="z-label">Casos reales</p>
      <h2>De las redes a la caja</h2>
      <div className="z-cases">
        {CASES.map((item) => (
          <CaseGallery key={item.id} item={item} />
        ))}
      </div>
    </ScrollReveal>
  );
}
