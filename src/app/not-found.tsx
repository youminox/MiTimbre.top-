import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-28 text-center">
      <span className="rounded-full bg-[#c8101a] px-4 py-1 font-mono text-[12px] font-bold uppercase tracking-wider text-white">
        Error 404
      </span>
      <h1 className="ravel-h mt-5 text-[clamp(40px,6vw,78px)]">
        Página no encontrada.
      </h1>
      <p className="mt-4 max-w-md text-[18px] text-[#100d0c]/75">
        La ruta que buscas no existe o fue movida. Puedes volver al inicio o usar nuestro selector
        interactivo de timbres y videoporteros.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn">
          Ir al inicio
        </Link>
        <Link href="/selector/" className="more">
          Abrir selector
        </Link>
      </div>
    </section>
  );
}
