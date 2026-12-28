import Link from "next/link";
import { ENTITY, UPDATED } from "@/lib/legal";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main id="conteudo" className="mx-auto max-w-2xl px-5 py-12 text-ink [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <Link href="/">← Camino+</Link>
      <h1 className="mt-6 text-3xl font-bold">{title}</h1>
      <p className="text-sm text-muted">Atualizado a {UPDATED}.</p>
      {children}
      <h2>Quem é responsável</h2>
      {ENTITY ? (
        <p>{ENTITY.name}, {ENTITY.address}. Contacto: <a href={`mailto:${ENTITY.email}`}>{ENTITY.email}</a>.</p>
      ) : (
        <p><strong>[Por preencher antes de publicar: nome, morada e email da entidade responsável.]</strong></p>
      )}
    </main>
  );
}
