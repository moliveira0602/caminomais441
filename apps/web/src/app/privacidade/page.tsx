import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { ENTITY } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Que dados a Camino+ guarda no seu dispositivo, o que envia para serviços externos e quais os seus direitos.",
  alternates: { canonical: "/privacidade" },
  robots: ENTITY ? undefined : { index: false },
};

export default function Privacidade() {
  return (
    <LegalPage title="Política de privacidade">
      <p>A Camino+ não tem contas, publicidade nem ferramentas de análise de utilização. Aplica-se ao site e à app.</p>

      <h2>O que fica no seu dispositivo</h2>
      <p>Nome, fotografia de perfil, preferências, etapas concluídas, percurso gravado por GPS, diário, contactos de emergência, carimbos e favoritos ficam apenas no seu telemóvel ou browser. Não temos acesso a estes dados. No ecrã Perfil pode exportá-los ou apagá-los. Se apagar a app ou os dados do browser, perde-os.</p>

      <h2>Localização</h2>
      <p>Só é usada com a sua autorização, para mostrar a sua posição, calcular o progresso e avisar se sair do traçado. Nas apps para iPhone e Android, enquanto uma etapa está em curso, continua a ser lida com o ecrã bloqueado, com um indicador visível do sistema; para quando pausa ou termina a etapa. Na versão web, só com a app aberta. Sai do dispositivo apenas nos casos indicados abaixo ou quando a partilha.</p>

      <h2>Serviços externos</h2>
      <p>Para funcionar, a app faz pedidos diretos a estes serviços, que recebem o seu endereço IP e os dados indicados:</p>
      <ul>
        <li><strong>OpenFreeMap</strong> (mapa): a zona do mapa que está a ver ou a guardar.</li>
        <li><strong>unpkg</strong> (biblioteca do mapa): o pedido do ficheiro.</li>
        <li><strong>FOSSGIS, routing.openstreetmap.de</strong> (indicações a pé): a sua posição e o destino, quando pede indicações.</li>
        <li><strong>Photon, komoot</strong> (pesquisa de localidades): o texto que escreve ou a sua posição, quando usa «Descobrir».</li>
        <li><strong>Open-Meteo</strong> (meteorologia): as coordenadas de pontos da etapa.</li>
        <li><strong>Vercel e Expo</strong> (alojamento do site e da app): dados técnicos dos pedidos.</li>
      </ul>

      <h2>Partilhas que faz</h2>
      <p>A localização, o check-in e os ficheiros exportados só são enviados quando escolhe fazê-lo, pela aplicação que indicar.</p>

      <h2>Os seus direitos</h2>
      <p>Ao abrigo do RGPD, pode pedir acesso, retificação, apagamento, limitação ou oposição ao tratamento, usando o contacto abaixo, e apresentar reclamação à <a href="https://www.cnpd.pt">CNPD</a> (Portugal) ou à <a href="https://www.aepd.es">AEPD</a> (Espanha).</p>
    </LegalPage>
  );
}
