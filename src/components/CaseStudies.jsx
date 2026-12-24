import { CASES } from '../config/cases.js';
import CaseGallery from './CaseGallery.jsx';
import ScrollReveal from './ScrollReveal.jsx';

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
