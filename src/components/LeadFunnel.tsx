import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  dayLabel,
  funnel,
  industries,
  issues,
  modes,
  peruPhone,
  validateLead,
  workingDays,
  type Lead,
} from '../config/funnel';
import { saveDocument } from '../lib/saveDocument.js';
import { remember } from '../lib/appointment';
import ScrollReveal from './ScrollReveal.jsx';

const steps = ['Tu negocio', 'Diagnóstico rápido', 'Reserva'];
const empty: Lead = {
  name: '',
  business: '',
  industry: '',
  bottleneck: '',
  whatsapp: '',
  modality: '',
  date: '',
  time: '',
};

export default function LeadFunnel() {
  const [data, setData] = useState(empty);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const form = useRef<HTMLFormElement>(null);
  const days = workingDays();

  function update(key: keyof Lead, value: string) {
    setError('');
    setData((prev) => ({ ...prev, [key]: value }));
  }

  function changeStep(next: number) {
    setError('');
    setStep(next);
    form.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  }

  function options(field: keyof Lead, values: string[]) {
    return values.map((value) => (
      <button
        key={value}
        type="button"
        aria-pressed={data[field] === value}
        onClick={() => update(field, value)}
      >
        {field === 'date' ? dayLabel(value, true) : value}
      </button>
    ));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    form.current?.querySelector<HTMLInputElement>('input:focus')?.blur();
    if (!step) {
      if (
        !/\p{L}/u.test(data.name) ||
        data.name.trim().length < 2 ||
        !data.business.trim() ||
        !data.industry
      )
        return setError('Escribe tu nombre, el de tu negocio y elige el rubro.');
      return changeStep(1);
    }
    if (step === 1) {
      if (!data.bottleneck) return setError('Elige el principal problema de tu negocio.');
      if (!peruPhone(data.whatsapp))
        return setError('Ingresa los 9 dígitos de tu celular peruano, empezando por 9.');
      return changeStep(2);
    }
    const lead = validateLead(data);
    if (!lead) return setError('Elige modalidad, día y hora de la auditoría.');
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(10000),
      });
      if (response.status === 400) {
        setError('Revisa tus datos y vuelve a elegir un horario disponible.');
        return;
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (!result.ok) throw Error();
      const storage = saveDocument('leads', {
        ...lead,
        source: 'web-zenda',
        forwarded: result.forwarded === true,
      }).catch(() => console.warn('No se pudo guardar la solicitud en Zenda OS.'));
      if (!result.forwarded) await storage;
      const appointment = remember(lead, result.whatsappSent === true);
      navigate('/confirmacion', { state: appointment });
    } catch {
      setError('No pudimos enviar tu solicitud. Revisa tu conexión y vuelve a intentarlo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollReveal as="section" id="contacto" className="z-wrap z-section z-book">
      <div>
        <p className="z-label">Agenda tu auditoría</p>
        <h2>
          Hablemos de
          <br /> tu negocio.
        </h2>
        <p className="z-intro">
          Cuéntanos qué te está frenando y elige cuándo revisar tu caso con el equipo de Zenda.
        </p>
        <p className="z-duration">
          <Clock3 size={18} /> 15 minutos · Sin costo
        </p>
      </div>
      <form className="z-form" onSubmit={submit} ref={form} noValidate>
        <div className="z-progress" aria-hidden="true">
          {steps.map((label, i) => (
            <span key={label} data-active={step >= i} />
          ))}
        </div>
        <fieldset disabled={busy}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3 aria-live="polite">
                <small>0{step + 1} / 03</small>
                {steps[step]}
              </h3>
              {step === 0 && (
                <>
                  <label>
                    Nombre completo
                    <input
                      autoComplete="name"
                      required
                      maxLength={90}
                      value={data.name}
                      onChange={(e) => update('name', e.target.value)}
                    />
                  </label>
                  <label>
                    Nombre del negocio
                    <input
                      autoComplete="organization"
                      required
                      maxLength={100}
                      value={data.business}
                      onChange={(e) => update('business', e.target.value)}
                    />
                  </label>
                  <label>
                    Rubro
                    <select
                      required
                      value={data.industry}
                      onChange={(e) => update('industry', e.target.value)}
                    >
                      <option value="">Elige tu rubro</option>
                      {industries.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              {step === 1 && (
                <>
                  <fieldset>
                    <legend>¿Cuál es hoy tu mayor cuello de botella?</legend>
                    <div className="z-choices">{options('bottleneck', issues)}</div>
                  </fieldset>
                  <label>
                    WhatsApp
                    <span className="z-phone">
                      <span>+51</span>
                      <input
                        type="tel"
                        autoComplete="tel-national"
                        inputMode="tel"
                        required
                        maxLength={20}
                        placeholder="9XX XXX XXX"
                        value={data.whatsapp}
                        onChange={(e) => update('whatsapp', e.target.value.replace(/^\+?51\s*/, ''))}
                      />
                    </span>
                  </label>
                </>
              )}
              {step === 2 && (
                <>
                  <fieldset>
                    <legend>Modalidad</legend>
                    <div className="z-choices">{options('modality', modes)}</div>
                  </fieldset>
                  <fieldset>
                    <legend>Día</legend>
                    <div className="z-choices z-days">{options('date', days)}</div>
                  </fieldset>
                  <fieldset>
                    <legend>Horario · Perú</legend>
                    {(
                      [
                        ['Mañana', funnel.morning],
                        ['Tarde', funnel.afternoon],
                      ] as const
                    ).map(
                      ([label, slots]) =>
                        slots.length > 0 && (
                          <div key={label} className="z-hours">
                            <span>{label}</span>
                            <div className="z-choices">{options('time', slots)}</div>
                          </div>
                        ),
                    )}
                  </fieldset>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          {error && <p role="alert">{error}</p>}
          <div className="z-actions">
            {step > 0 && (
              <button
                type="button"
                aria-label="Volver al paso anterior"
                onClick={() => changeStep(step - 1)}
              >
                <ArrowLeft size={19} />
              </button>
            )}
            <button type="submit" className="z-button">
              {busy ? 'Enviando…' : step === 2 ? 'Agendar auditoría' : 'Continuar'}
              {step === 2 ? <CalendarDays size={18} /> : <ArrowRight size={18} />}
            </button>
          </div>
        </fieldset>
        <p className="z-fine">
          Usaremos tus datos para coordinar tu auditoría.{' '}
          <Link to="/privacidad" target="_blank">
            Privacidad
          </Link>
        </p>
      </form>
    </ScrollReveal>
  );
}
