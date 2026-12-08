import { z } from "zod";

const Body = z.object({
  kind: z.enum(["partner", "institution"]),
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  organization: z.string().trim().min(2).max(200),
  consent: z.literal("yes"),
});

/**
 * Regista manifestações de interesse na tabela `interest_requests` (Supabase, ver supabase/migrations).
 * Sem credenciais de servidor configuradas, responde 503 e o formulário informa — não finge o envio.
 */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Verifique os campos do formulário." }, { status: 400 });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return Response.json({ message: "O registo de pedidos ainda não está ativo nesta pré-visualização. Nada foi guardado." }, { status: 503 });
  }

  const { kind, name, email, organization } = parsed.data;
  const res = await fetch(`${url}/rest/v1/interest_requests`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ kind, name, email, organization, consent_at: new Date().toISOString() }),
  });
  if (!res.ok) return Response.json({ message: "Não foi possível registar o pedido. Tente mais tarde." }, { status: 502 });
  return Response.json({ message: "Obrigado — recebemos o seu pedido." });
}
