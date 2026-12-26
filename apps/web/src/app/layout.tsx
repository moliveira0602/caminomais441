import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Atkinson_Hyperlegible_Next, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/motion/provider";

const sans = Atkinson_Hyperlegible_Next({ variable: "--font-sans-body", subsets: ["latin"], display: "swap" });
/** Só para a marca (wordmark Camino+): mantém a tipografia original da logo. */
const logo = Plus_Jakarta_Sans({ variable: "--font-logo", subsets: ["latin"], display: "swap" });
const serif = Source_Serif_4({ variable: "--font-serif-editorial", subsets: ["latin"], display: "swap", style: ["normal", "italic"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3200"),
  title: { default: "Camino+ — O seu companheiro digital no Caminho de Santiago", template: "%s · Camino+" },
  description: "Planeie, navegue e viva cada etapa do Caminho de Santiago com mapas offline, alojamentos, serviços, segurança e um assistente inteligente — com informação verificada.",
  openGraph: { type: "website", locale: "pt_PT", siteName: "Camino+", images: ["/photos/caminho-galicia.jpg"] },
  icons: { icon: "/shell.svg" },
};

export const viewport: Viewport = { themeColor: "#262B24", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-PT" className={`${sans.variable} ${logo.variable} ${serif.variable} scroll-smooth antialiased`}>
      <body className="min-h-dvh bg-canvas">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-ink">
          Saltar para o conteúdo
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
