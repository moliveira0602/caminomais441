"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import * as Icons from "@/components/brand/icons";

type Platform = "ios" | "android" | "desktop";
const noop = () => () => {};
function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "desktop";
}

/**
 * Instalação direta, sem loja: a app Camino+ é uma PWA (mesmo código da app iOS/Android em Expo).
 * Os badges das lojas aparecem desativados até a app estar publicada.
 */
export function InstallPanel({ appUrl }: { appUrl: string | null }) {
  const platform = useSyncExternalStore(noop, detectPlatform, () => "desktop" as Platform);
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    if (appUrl) QRCode.toString(appUrl, { type: "svg", margin: 1, color: { dark: "#082747", light: "#ffffff" } }).then(setQr).catch(() => setQr(null));
  }, [appUrl]);

  const steps = {
    ios: [
      { icon: <Icons.device className="size-5" />, text: "Abra a app no Safari." },
      { icon: <Icons.shareIos className="size-5" />, text: "Toque em Partilhar." },
      { icon: <Icons.addToHome className="size-5" />, text: "Escolha «Adicionar ao ecrã principal»." },
    ],
    android: [
      { icon: <Icons.device className="size-5" />, text: "Abra a app no Chrome." },
      { icon: <Icons.more className="size-5" />, text: "Toque em «Instalar app» (ou no menu ⋮)." },
      { icon: <Icons.addToHome className="size-5" />, text: "Confirme — o ícone fica no ecrã principal." },
    ],
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div>
        {appUrl ? (
          <a href={appUrl} className="inline-flex h-[54px] items-center gap-2 rounded-full bg-shell-500 px-7 text-[16px] font-bold text-navy-950 transition-colors hover:bg-shell-600">
            Abrir a app Camino+ <Icons.forward className="size-5" aria-hidden />
          </a>
        ) : (
          <p className="max-w-md rounded-lg border border-white/15 bg-white/5 p-4 text-white/80">O endereço público da app ainda não está configurado nesta pré-visualização.</p>
        )}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {(["ios", "android"] as const).map((p) => (
            <div key={p} className={`rounded-lg border p-5 ${platform === p ? "border-shell-500/60 bg-white/10" : "border-white/10 bg-white/5"}`}>
              <p className="flex items-center gap-2 font-semibold text-white">
                {p === "ios" ? <Icons.apple className="size-5" /> : <Icons.device className="size-5" />} {p === "ios" ? "iPhone e iPad" : "Android"}
                {platform === p ? <span className="rounded bg-shell-500 px-1.5 py-0.5 text-micro font-bold uppercase text-navy-950">O seu</span> : null}
              </p>
              <ol className="mt-4 space-y-3">
                {steps[p].map((s, i) => (
                  <li key={i} className="flex items-start gap-3 text-[14px] text-white/80"><span className="mt-0.5 text-shell-500">{s.icon}</span>{s.text}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-caption text-white/55">
          <span aria-disabled="true" className="rounded-md border border-white/15 px-3 py-2">App Store — em breve</span>
          <span aria-disabled="true" className="rounded-md border border-white/15 px-3 py-2">Google Play — em breve</span>
          <span>Não precisa de loja: instale já a partir deste site.</span>
        </div>
      </div>
      {qr && platform === "desktop" ? (
        <figure className="mx-auto w-[220px] rounded-xl bg-white p-4 text-center">
          <div className="[&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
          <figcaption className="mt-2 text-caption text-muted">Aponte a câmara do telemóvel para abrir a app.</figcaption>
        </figure>
      ) : null}
    </div>
  );
}
