# Camino+

O companheiro digital do peregrino no Caminho de Santiago.

| Parte | Pasta | Produção |
|---|---|---|
| App (iOS, Android, PWA instalável sem loja) | `apps/mobile` (Expo) | https://camino-plus.expo.app |
| Site institucional | `apps/web` (Next.js) | https://camino-plus.vercel.app |
| Dados e marca partilhados | `packages/data` | — |

## Desenvolvimento local

```bash
cd apps/mobile && npx expo start --lan   # app (Expo Go no telemóvel, ou web em :8081)
cd apps/web && npm run dev                # site em http://localhost:3200
```

## Publicar (ficam sempre online, sem `npm run dev`)

**App (PWA) — EAS Hosting**, projeto `@moliveira0602/camino-plus`:

```bash
cd apps/mobile
npx expo export -p web
npx eas-cli deploy --prod
```

**Site — Vercel**, projeto `camino-plus` (Root Directory `apps/web`, inclui ficheiros fora da raiz para `packages/data`):

```bash
# a partir da raiz do repositório
npx vercel deploy --prod
```

Variáveis do site (Vercel → Settings → Environment Variables):

- `NEXT_PUBLIC_APP_URL` — endereço da app (https://camino-plus.expo.app); alimenta o botão «Abrir a app» e o QR de instalação.
- `NEXT_PUBLIC_SITE_URL` — endereço público do site (metadados e partilha).
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — ainda não configuradas: o formulário de contacto responde que não está ativo e não guarda nada.

## Verificações

```bash
cd apps/web && npm run typecheck && npm run lint && npm run check:icons
cd apps/mobile && npx tsc --noEmit && npm run check:icons
```
