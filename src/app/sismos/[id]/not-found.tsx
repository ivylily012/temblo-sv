import Link from "next/link";

export default function SismoNoEncontrado() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-anil-100 bg-white p-8 text-center">
      <p className="text-5xl" aria-hidden>
        🔎
      </p>
      <h1 className="mt-3 text-2xl font-bold">No encontramos ese sismo</h1>
      <p className="mt-2 text-anil-700">El identificador no existe en el catálogo de USGS o fue revisado y fusionado con otro evento.</p>
      <Link href="/sismos" className="mt-6 inline-block rounded-full bg-anil-950 px-5 py-2.5 font-semibold text-white">
        Ver sismos recientes
      </Link>
    </div>
  );
}
