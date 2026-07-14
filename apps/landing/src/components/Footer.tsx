export function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-10 sm:px-16">
      <div className="flex flex-col gap-2 text-sm text-zinc-400">
        <span className="font-medium text-zinc-200">Forma · Estudio de Arquitectura</span>
        <a href="mailto:contacto@forma.studio" className="hover:text-zinc-200">
          contacto@forma.studio
        </a>
        <a href="tel:+541100000000" className="hover:text-zinc-200">
          +54 11 0000-0000
        </a>
      </div>
    </footer>
  );
}
