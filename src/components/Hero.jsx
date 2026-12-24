import { ArrowDownRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import FunnelVideo from './FunnelVideo';
import { funnel } from '../config/funnel';

export default function Hero() {
  const reduced = useReducedMotion();
  const entry = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <motion.section
      className="z-hero z-wrap"
      initial={reduced ? false : 'hidden'}
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.075 } } }}
    >
      <motion.p variants={entry} className="z-label">
        Contenido + sistemas de venta
      </motion.p>
      <motion.h1 variants={entry}>
        Atrae más clientes.
        <br />
        <em>Cierra más ventas.</em>
      </motion.h1>
      <motion.p variants={entry} className="z-intro">
        Grabamos y editamos videos de tu negocio, gestionamos tus redes y conectamos WhatsApp con tu
        sistema de ventas y stock.
      </motion.p>
      <motion.div variants={entry} className="z-stage">
        <FunnelVideo src={funnel.presentation} />
      </motion.div>
      <motion.a
        variants={entry}
        whileTap={reduced ? undefined : { scale: 0.98 }}
        className="z-button"
        href="#contacto"
      >
        Agendar mi auditoría gratuita (15 min) <ArrowDownRight size={19} />
      </motion.a>
    </motion.section>
  );
}
