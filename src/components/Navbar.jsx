import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="z-header print:hidden">
      <nav className="z-wrap" aria-label="Navegación principal">
        <Link className="z-brand" to="/" aria-label="Zenda, inicio">
          <img width="34" height="34" src="/isotipo-zenda.png" alt="" />
          zenda
        </Link>
        <Link to="/#metodo">Método</Link>
        <Link to="/#casos">Casos</Link>
        <Link to="/#contacto">
          Agendar <ArrowUpRight size={16} />
        </Link>
      </nav>
    </header>
  );
}
