import { Link, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { funnel, dayLabel } from '../config/funnel';
import { readAppointment } from '../lib/appointment';
import FunnelVideo from '../components/FunnelVideo';
import usePageMeta from '../lib/usePageMeta.js';

export default function Confirmation() {
  usePageMeta({ title: 'Confirma tu auditoría | Zenda', noindex: true });
  const appointment = readAppointment(useLocation().state);
  if (!appointment)
    return (
      <section className="z-wrap z-confirm">
        <h1>Agenda tu auditoría</h1>
        <p className="z-intro">
          No encontramos una solicitud en esta pestaña. Elige un horario para continuar.
        </p>
        <Link to="/#contacto" className="z-button">
          Elegir horario
        </Link>
      </section>
    );
  const { name, business, date, time, modality, whatsappSent } = appointment;
  const day = dayLabel(date);
  const message = `Hola, soy ${name} de ${business}. Confirmo mi auditoría para el ${day} a las ${time}`;
  return (
    <section className="z-wrap z-confirm">
      <p className="z-label">Auditoría pendiente de confirmación</p>
      <h1>Paso final obligatorio para asegurar tu cupo</h1>
      <dl>
        {Object.entries({
          Nombre: name,
          Negocio: business,
          Día: day,
          Hora: time + ' (Perú)',
          Modalidad: modality,
        }).map(([field, value]) => (
          <div key={field}>
            <dt>{field}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="z-stage">
        <FunnelVideo final src={funnel.confirmation} />
      </div>
      <p className="z-intro">
        {whatsappSent
          ? "Te acabamos de escribir a tu WhatsApp. Responde 'CONFIRMADO' para bloquear tu espacio en agenda; de lo contrario, el cupo se libera."
          : "Confirma tu horario por WhatsApp con el botón de abajo. Si ya recibiste nuestro mensaje, responde 'CONFIRMADO' para asegurar tu cupo."}
      </p>
      <a
        className="z-button z-secondary"
        href={'https://wa.me/' + funnel.whatsapp + '?text=' + encodeURIComponent(message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={19} />
        Confirmar ahora por WhatsApp
      </a>
    </section>
  );
}
