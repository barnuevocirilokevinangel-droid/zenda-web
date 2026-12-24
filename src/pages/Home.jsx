import Hero from '../components/Hero.jsx';
import CaseStudies from '../components/CaseStudies.jsx';
import LeadFunnel from '../components/LeadFunnel';
import ScrollReveal from '../components/ScrollReveal.jsx';

const audit = [
  [
    'Presencia en Google',
    'Comprobamos si te encuentran al buscar tu rubro en tu zona y si es fácil llegar a tu local.',
  ],
  [
    'Velocidad de respuesta en WhatsApp',
    'Medimos cuánto espera un cliente y dónde se detiene la conversación antes de comprar.',
  ],
  [
    'Instagram en 5 segundos',
    '¿Se entiende qué vendes y cómo pedirlo? Al gestionar tus redes, grabamos y editamos videos de tus productos para llevar al cliente hasta el pedido.',
  ],
  [
    'Control de ventas y stock',
    'Seguimos una venta desde el cobro hasta el inventario para ver qué puedes dejar de anotar en el cuaderno.',
  ],
];

export default function Home() {
  return (
    <>
      <Hero />
      <ScrollReveal as="section" className="z-section z-wrap" id="metodo">
        <p className="z-label">El método</p>
        <h2>Lo que auditamos en 48 horas</h2>
        <ol className="z-method">
          {audit.map(([title, text], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </ScrollReveal>
      <CaseStudies />
      <LeadFunnel />
    </>
  );
}
