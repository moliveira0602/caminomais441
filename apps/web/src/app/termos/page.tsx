import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { ENTITY } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Termos de utilização",
  description: "Condições de utilização do site e da app Camino+.",
  alternates: { canonical: "/termos" },
  robots: ENTITY ? undefined : { index: false },
};

export default function Termos() {
  return (
    <LegalPage title="Termos de utilização">
      <p>A Camino+ está em versão de pré-visualização. O essencial é gratuito; os pagamentos não estão ativos.</p>

      <h2>A informação é um apoio, não uma garantia</h2>
      <p>O traçado, as distâncias, a altimetria, os serviços e a meteorologia vêm de fontes abertas e podem estar errados ou desatualizados. Siga sempre as setas amarelas e a sinalização no terreno, e confirme horários, preços e disponibilidade junto de cada estabelecimento.</p>

      <h2>Segurança</h2>
      <p>A app não substitui o 112, não faz vigilância permanente e não tem serviço de resgate. O GPS, a bateria e a rede podem falhar. Numa emergência, ligue 112. O assistente pode não reconhecer uma urgência.</p>

      <h2>Credencial</h2>
      <p>A credencial digital é complementar à oficial e não garante a emissão da Compostela.</p>

      <h2>Utilização</h2>
      <p>É responsável pela forma como caminha e pelo que partilha. Os dados e fotografias de terceiros mantêm as respetivas licenças, indicadas junto do conteúdo.</p>

      <h2>Lei aplicável</h2>
      <p>Aplica-se a lei portuguesa, sem prejuízo dos direitos que a lei do seu país lhe dá enquanto consumidor.</p>
    </LegalPage>
  );
}
