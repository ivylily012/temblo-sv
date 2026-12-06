import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-anil-100 bg-white p-8 text-center">
      <p className="text-6xl font-extrabold text-lava-500">404</p>
      <h1 className="mt-2 text-2xl font-bold">Esta página se la tragó la tierra</h1>
      <p className="mt-2 text-anil-700">Puede que el enlace esté mal escrito o que el sismo ya no exista en el catálogo de USGS.</p>
      <Link href="/sismos" className="mt-6 inline-block rounded-full bg-anil-950 px-5 py-2.5 font-semibold text-white hover:bg-anil-800">
        Ver sismos recientes
      </Link>
    </div>
  );
}
