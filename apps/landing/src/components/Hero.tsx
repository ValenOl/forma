import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative flex min-h-screen w-full items-end overflow-hidden">
      <Image
        src="/images/facade-day.png"
        alt="Fachada del proyecto"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10" />

      <div className="relative z-10 flex w-full flex-col gap-6 px-6 pb-20 sm:px-16 sm:pb-28">
        <span className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-300">
          Forma · Estudio de Arquitectura
        </span>
        <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">
          Recorré el proyecto antes de que exista
        </h1>
        <p className="max-w-xl text-lg text-zinc-300">
          Un tour virtual 360° interactivo, ambiente por ambiente, con la
          fidelidad de estar ahí.
        </p>
        <div>
          <Link
            href="https://forma-tour.vercel.app"
            className="inline-flex h-14 items-center justify-center rounded-full bg-white px-8 text-base font-medium text-black transition-colors hover:bg-zinc-200"
          >
            Ver Tour Virtual 360°
          </Link>
        </div>
      </div>
    </section>
  );
}
