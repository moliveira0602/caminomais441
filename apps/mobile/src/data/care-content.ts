/**
 * Conteúdo da aba «Cuidados e alimentação». Orientação geral para quem caminha vários dias seguidos;
 * não substitui aconselhamento médico (aviso sempre visível no ecrã). Escrito em pt, en e es.
 */
export type CareSectionId = "eat" | "water" | "feet" | "care" | "kit";
export type CareItem = { title: string; body: string };
export type CareSection = { id: CareSectionId; label: string; intro: string; items: CareItem[] };
export type KitItem = { id: string; label: string };
export type CareLocale = "pt" | "en" | "es";

export const CARE_UI: Record<CareLocale, {
  title: string; today: string; waterTip: string; fountains: string; pharmacies: string; food: string;
  seeWater: string; seeHealth: string; disclaimer: string; sos: string; sosBody: string; kitCount: string; kitNote: string; waterNote: string;
}> = {
  pt: {
    title: "Cuidados e alimentação",
    today: "Hoje · Etapa {n}",
    waterTip: "Leve cerca de {l} L de água",
    waterNote: "Estimativa de meio litro por hora de caminhada. Beba mais com calor, subidas ou vento.",
    fountains: "Fontes de água", pharmacies: "Farmácias", food: "Comida e lojas",
    seeWater: "Fontes", seeHealth: "Farmácias",
    disclaimer: "Informação geral para peregrinos. Não substitui aconselhamento médico: em caso de dúvida, fale com um farmacêutico ou médico.",
    sos: "Precisa de ajuda?", sosBody: "Em caso de emergência ligue 112 ou abra o SOS.",
    kitCount: "{a} de {b} na mochila", kitNote: "Peso ideal da mochila: até 10 % do seu peso. A lista fica guardada neste telemóvel.",
  },
  en: {
    title: "Care & nutrition",
    today: "Today · Stage {n}",
    waterTip: "Carry about {l} L of water",
    waterNote: "Estimate of half a litre per hour of walking. Drink more in heat, on climbs or in wind.",
    fountains: "Water fountains", pharmacies: "Pharmacies", food: "Food & shops",
    seeWater: "Fountains", seeHealth: "Pharmacies",
    disclaimer: "General information for pilgrims. It does not replace medical advice: if in doubt, talk to a pharmacist or doctor.",
    sos: "Need help?", sosBody: "In an emergency call 112 or open SOS.",
    kitCount: "{a} of {b} packed", kitNote: "Ideal pack weight: up to 10% of your body weight. The list is saved on this phone.",
  },
  es: {
    title: "Cuidados y alimentación",
    today: "Hoy · Etapa {n}",
    waterTip: "Lleva unos {l} L de agua",
    waterNote: "Estimación de medio litro por hora de camino. Bebe más con calor, cuestas o viento.",
    fountains: "Fuentes de agua", pharmacies: "Farmacias", food: "Comida y tiendas",
    seeWater: "Fuentes", seeHealth: "Farmacias",
    disclaimer: "Información general para peregrinos. No sustituye el consejo médico: ante la duda, consulta a un farmacéutico o médico.",
    sos: "¿Necesitas ayuda?", sosBody: "En una emergencia llama al 112 o abre SOS.",
    kitCount: "{a} de {b} en la mochila", kitNote: "Peso ideal de la mochila: hasta el 10 % de tu peso. La lista se guarda en este teléfono.",
  },
};

export const CARE_SECTIONS: Record<CareLocale, CareSection[]> = {
  pt: [
    {
      id: "eat", label: "Comer",
      intro: "Caminhar 5 a 8 horas por dia gasta muita energia. Coma pouco e muitas vezes, sem esperar pela fome.",
      items: [
        { title: "Pequeno-almoço a sério", body: "Pão ou cereais com fruta, queijo ou ovos, e café ou chá. Sair em jejum cansa-o cedo." },
        { title: "Um lanche a cada 1 a 2 horas", body: "Fruta, frutos secos, barras de cereais ou pão com queijo. Leve sempre algo na mochila: nem todas as etapas têm café ou loja." },
        { title: "Almoço leve", body: "Sopa, massa, arroz, sandes ou prato do dia. Refeições muito pesadas dão sono e peso nas pernas à tarde." },
        { title: "Jantar do peregrino", body: "Muitos albergues e restaurantes têm menu do peregrino a preço fixo, com sopa, prato e sobremesa. Pergunte à chegada a que horas abre a cozinha." },
        { title: "Álcool com moderação", body: "O vinho faz parte da tradição, mas desidrata e piora o descanso e a recuperação das bolhas." },
        { title: "Alergias e dietas", body: "Se tem alergia, intolerância ou dieta vegetariana, diga-o logo ao pedir e leve a indicação escrita em português e espanhol." },
      ],
    },
    {
      id: "water", label: "Água",
      intro: "Beber cedo e pouco de cada vez funciona melhor do que beber muito de uma só vez.",
      items: [
        { title: "Quanto beber", body: "Como referência, cerca de meio litro por hora de caminhada; mais com calor, subidas ou vento. Não espere ter sede." },
        { title: "O sinal da urina", body: "Urina clara quer dizer bem hidratado. Escura e pouca quer dizer que deve beber mais." },
        { title: "Dias de calor", body: "Comece cedo, pare na sombra, molhe a nuca e o chapéu. Comida salgada ou sais de reidratação ajudam a repor minerais." },
        { title: "Fontes no caminho", body: "Encha as garrafas nas fontes assinaladas como potáveis. A informação vem dos dados do mapa: confirme no local (água potável / agua potable) e, se tiver dúvidas, compre água." },
        { title: "Cafeína e álcool", body: "Em excesso desidratam. Um café de manhã não faz mal." },
      ],
    },
    {
      id: "feet", label: "Pés e calçado",
      intro: "Os pés decidem o Caminho: a maioria das desistências são bolhas e dores nos pés.",
      items: [
        { title: "Ténis ou botas", body: "Calçado de caminhada ou trail já usado antes, meio número acima do habitual (os pés incham ao longo do dia). Teste-o com mochila em caminhadas longas semanas antes." },
        { title: "Respirável ou impermeável", body: "No verão, ténis respiráveis secam mais depressa; botas impermeáveis aquecem e fecham a humidade. Para chuva, leve capa e meias extra." },
        { title: "Meias certas", body: "Sem algodão: lã merino ou sintéticas, sem costuras grossas. Leve 2 a 3 pares e troque a meio do dia." },
        { title: "Pausas para os pés", body: "Tire o calçado e as meias nas pausas, deixe os pés respirar e seque-os. Tire areia e pedras logo que as sentir." },
        { title: "Prevenir bolhas", body: "Unhas curtas, pele hidratada à noite e vaselina ou creme antifricção nos pontos de atrito antes de sair. Pare logo que sentir um ponto quente." },
        { title: "Atacadores", body: "Aperte bem no peito do pé para não escorregar nas descidas e deixe folga à frente para os dedos." },
      ],
    },
    {
      id: "care", label: "Cuidados",
      intro: "Cuidados básicos para o dia a dia da caminhada.",
      items: [
        { title: "Bolhas", body: "Se ainda não rebentou, proteja com penso hidrocolóide. Se rebentar, limpe com água e sabão ou antissético, cubra e não arranque a pele. Muito inchada, quente, com pus ou febre: farmácia ou centro de saúde." },
        { title: "Sol", body: "Protetor solar fator 30 ou mais (reaplique), chapéu, óculos e roupa leve. Evite as horas de maior calor, entre as 12h e as 16h." },
        { title: "Assaduras", body: "Pele seca, roupa sem costuras grossas e vaselina ou pó nas zonas de fricção." },
        { title: "Músculos e tendões", body: "Alongue de leve ao fim do dia, eleve as pernas e reduza o ritmo. Dor forte e persistente no tornozelo, joelho ou tendão pede descanso e avaliação médica." },
        { title: "Percevejos", body: "Ao chegar ao albergue veja o colchão e as costuras e deixe a mochila longe da cama. Se vir sinais, avise o hospitaleiro e lave a roupa a quente." },
        { title: "Higiene", body: "Lave as mãos antes de comer; use gel quando não houver água." },
        { title: "Quando pedir ajuda", body: "Ligue 112 se tiver dor no peito, falta de ar, desmaio ou confusão, febre alta, sinais de insolação (pele quente e seca, tonturas, vómitos) ou uma lesão que o impeça de caminhar." },
      ],
    },
    { id: "kit", label: "Kit e mochila", intro: "Marque o que já levou.", items: [] },
  ],
  en: [
    {
      id: "eat", label: "Food",
      intro: "Walking 5 to 8 hours a day burns a lot of energy. Eat little and often, without waiting to feel hungry.",
      items: [
        { title: "A proper breakfast", body: "Bread or cereal with fruit, cheese or eggs, and coffee or tea. Setting off empty tires you out early." },
        { title: "A snack every 1 to 2 hours", body: "Fruit, nuts, cereal bars or bread with cheese. Always carry something: not every stage has a café or shop." },
        { title: "A light lunch", body: "Soup, pasta, rice, a sandwich or the dish of the day. Very heavy meals make you sleepy and your legs heavy in the afternoon." },
        { title: "The pilgrim's dinner", body: "Many albergues and restaurants offer a fixed-price pilgrim menu with soup, a main and dessert. Ask on arrival when the kitchen opens." },
        { title: "Alcohol in moderation", body: "Wine is part of the tradition, but it dehydrates and slows rest and blister recovery." },
        { title: "Allergies and diets", body: "If you have an allergy, intolerance or vegetarian diet, say so when ordering and carry a written note in Portuguese and Spanish." },
      ],
    },
    {
      id: "water", label: "Water",
      intro: "Drinking early and a little at a time works better than drinking a lot at once.",
      items: [
        { title: "How much", body: "As a guide, about half a litre per hour of walking; more in heat, on climbs or in wind. Don't wait until you're thirsty." },
        { title: "The urine check", body: "Pale urine means you're well hydrated. Dark and little means drink more." },
        { title: "Hot days", body: "Start early, rest in the shade, wet your neck and hat. Salty food or rehydration salts help replace minerals." },
        { title: "Fountains on the way", body: "Fill your bottles at fountains marked as drinkable. The data comes from the map data: confirm on site (agua potable) and buy water if in doubt." },
        { title: "Caffeine and alcohol", body: "In excess they dehydrate. A morning coffee is fine." },
      ],
    },
    {
      id: "feet", label: "Feet & shoes",
      intro: "Your feet decide the Camino: most people who give up do so because of blisters and foot pain.",
      items: [
        { title: "Shoes or boots", body: "Walking or trail footwear you've already used, half a size up (feet swell during the day). Test it with a pack on long walks weeks before." },
        { title: "Breathable or waterproof", body: "In summer breathable trainers dry faster; waterproof boots get hot and trap moisture. For rain, bring a poncho and spare socks." },
        { title: "The right socks", body: "No cotton: merino wool or synthetic, without thick seams. Carry 2 to 3 pairs and change midday." },
        { title: "Foot breaks", body: "Take off shoes and socks on breaks, let your feet breathe and dry them. Remove sand and stones as soon as you feel them." },
        { title: "Preventing blisters", body: "Short nails, moisturised skin at night, and petroleum jelly or anti-chafe cream on friction spots before setting off. Stop as soon as you feel a hot spot." },
        { title: "Laces", body: "Tighten over the instep so your foot doesn't slide downhill, and leave room at the front for your toes." },
      ],
    },
    {
      id: "care", label: "Care",
      intro: "Basic care for everyday walking.",
      items: [
        { title: "Blisters", body: "If it hasn't burst, protect it with a hydrocolloid plaster. If it bursts, clean with soap and water or antiseptic, cover it and don't peel the skin. Very swollen, hot, with pus or fever: see a pharmacy or health centre." },
        { title: "Sun", body: "Sunscreen SPF 30 or more (reapply), hat, sunglasses and light clothing. Avoid the hottest hours, 12:00 to 16:00." },
        { title: "Chafing", body: "Dry skin, clothes without thick seams, and petroleum jelly or powder on friction areas." },
        { title: "Muscles and tendons", body: "Stretch gently at the end of the day, raise your legs and slow down. Strong, persistent pain in an ankle, knee or tendon calls for rest and a medical check." },
        { title: "Bed bugs", body: "On arrival check the mattress and seams and keep your pack away from the bed. If you see signs, tell the hospitalero and wash clothes hot." },
        { title: "Hygiene", body: "Wash your hands before eating; use gel when there is no water." },
        { title: "When to get help", body: "Call 112 for chest pain, shortness of breath, fainting or confusion, high fever, signs of heatstroke (hot dry skin, dizziness, vomiting) or an injury that stops you walking." },
      ],
    },
    { id: "kit", label: "Kit & pack", intro: "Tick what you've packed.", items: [] },
  ],
  es: [
    {
      id: "eat", label: "Comer",
      intro: "Caminar de 5 a 8 horas al día gasta mucha energía. Come poco y a menudo, sin esperar a tener hambre.",
      items: [
        { title: "Un desayuno de verdad", body: "Pan o cereales con fruta, queso o huevos, y café o té. Salir en ayunas cansa pronto." },
        { title: "Un tentempié cada 1 o 2 horas", body: "Fruta, frutos secos, barritas de cereales o pan con queso. Lleva siempre algo: no todas las etapas tienen bar o tienda." },
        { title: "Comida ligera", body: "Sopa, pasta, arroz, bocadillo o plato del día. Las comidas muy pesadas dan sueño y piernas cargadas por la tarde." },
        { title: "La cena del peregrino", body: "Muchos albergues y restaurantes tienen menú del peregrino a precio fijo, con sopa, plato y postre. Pregunta al llegar a qué hora abre la cocina." },
        { title: "Alcohol con moderación", body: "El vino forma parte de la tradición, pero deshidrata y empeora el descanso y la recuperación de las ampollas." },
        { title: "Alergias y dietas", body: "Si tienes alergia, intolerancia o dieta vegetariana, dilo al pedir y lleva la indicación escrita en español y portugués." },
      ],
    },
    {
      id: "water", label: "Agua",
      intro: "Beber pronto y poco cada vez funciona mejor que beber mucho de golpe.",
      items: [
        { title: "Cuánto beber", body: "Como referencia, medio litro por hora de camino; más con calor, cuestas o viento. No esperes a tener sed." },
        { title: "La señal de la orina", body: "Orina clara significa buena hidratación. Oscura y escasa significa que debes beber más." },
        { title: "Días de calor", body: "Sal temprano, descansa a la sombra, moja la nuca y la gorra. La comida salada o las sales de rehidratación ayudan a reponer minerales." },
        { title: "Fuentes en el camino", body: "Llena las botellas en las fuentes marcadas como potables. Los datos vienen de los datos del mapa: confirma en el lugar (agua potable) y compra agua si dudas." },
        { title: "Cafeína y alcohol", body: "En exceso deshidratan. Un café por la mañana no hace daño." },
      ],
    },
    {
      id: "feet", label: "Pies y calzado",
      intro: "Los pies deciden el Camino: la mayoría de abandonos son por ampollas y dolor de pies.",
      items: [
        { title: "Zapatillas o botas", body: "Calzado de senderismo o trail ya usado, media talla más (los pies se hinchan durante el día). Pruébalo con mochila en caminatas largas semanas antes." },
        { title: "Transpirable o impermeable", body: "En verano las zapatillas transpirables secan antes; las botas impermeables dan calor y retienen humedad. Para la lluvia, lleva poncho y calcetines de repuesto." },
        { title: "Calcetines adecuados", body: "Sin algodón: lana merino o sintéticos, sin costuras gruesas. Lleva 2 o 3 pares y cámbialos a mediodía." },
        { title: "Descansos para los pies", body: "Quítate el calzado y los calcetines en las pausas, deja respirar los pies y sécalos. Saca arena y piedras en cuanto las notes." },
        { title: "Prevenir ampollas", body: "Uñas cortas, piel hidratada por la noche y vaselina o crema antirozaduras en los puntos de fricción antes de salir. Para en cuanto notes un punto caliente." },
        { title: "Cordones", body: "Aprieta bien sobre el empeine para que el pie no se deslice en las bajadas y deja holgura delante para los dedos." },
      ],
    },
    {
      id: "care", label: "Cuidados",
      intro: "Cuidados básicos para el día a día del camino.",
      items: [
        { title: "Ampollas", body: "Si aún no ha reventado, protégela con un apósito hidrocoloide. Si revienta, límpiala con agua y jabón o antiséptico, cúbrela y no arranques la piel. Muy hinchada, caliente, con pus o fiebre: farmacia o centro de salud." },
        { title: "Sol", body: "Protector solar factor 30 o más (reaplica), gorra, gafas y ropa ligera. Evita las horas de más calor, de 12:00 a 16:00." },
        { title: "Rozaduras", body: "Piel seca, ropa sin costuras gruesas y vaselina o polvos en las zonas de fricción." },
        { title: "Músculos y tendones", body: "Estira suave al final del día, eleva las piernas y baja el ritmo. Dolor fuerte y persistente en tobillo, rodilla o tendón pide descanso y valoración médica." },
        { title: "Chinches", body: "Al llegar al albergue revisa el colchón y las costuras y deja la mochila lejos de la cama. Si ves señales, avisa al hospitalero y lava la ropa en caliente." },
        { title: "Higiene", body: "Lávate las manos antes de comer; usa gel cuando no haya agua." },
        { title: "Cuándo pedir ayuda", body: "Llama al 112 si tienes dolor en el pecho, falta de aire, desmayo o confusión, fiebre alta, signos de golpe de calor (piel caliente y seca, mareo, vómitos) o una lesión que te impida caminar." },
      ],
    },
    { id: "kit", label: "Kit y mochila", intro: "Marca lo que ya has metido.", items: [] },
  ],
};

export const KIT_ITEMS: Record<CareLocale, KitItem[]> = {
  pt: [
    { id: "shoes", label: "Ténis ou botas já amaciados" }, { id: "socks", label: "2 a 3 pares de meias técnicas" }, { id: "flipflops", label: "Chinelos para o albergue" },
    { id: "blister", label: "Pensos para bolhas (hidrocolóide)" }, { id: "vaseline", label: "Vaselina ou creme antifricção" }, { id: "antiseptic", label: "Antissético e compressas" },
    { id: "tape", label: "Adesivo / fita" }, { id: "scissors", label: "Tesoura pequena ou corta-unhas" }, { id: "pain", label: "Analgésico habitual" },
    { id: "sun", label: "Protetor solar, chapéu e óculos" }, { id: "bottle", label: "Garrafa ou reservatório (1 a 1,5 L)" }, { id: "snacks", label: "Lanche e frutos secos" },
    { id: "rain", label: "Capa de chuva" }, { id: "meds", label: "Medicação pessoal e receita" }, { id: "repellent", label: "Repelente" }, { id: "towel", label: "Toalha de secagem rápida" },
  ],
  en: [
    { id: "shoes", label: "Broken-in shoes or boots" }, { id: "socks", label: "2 to 3 pairs of technical socks" }, { id: "flipflops", label: "Flip-flops for the albergue" },
    { id: "blister", label: "Blister plasters (hydrocolloid)" }, { id: "vaseline", label: "Petroleum jelly or anti-chafe cream" }, { id: "antiseptic", label: "Antiseptic and gauze" },
    { id: "tape", label: "Plaster / tape" }, { id: "scissors", label: "Small scissors or nail clippers" }, { id: "pain", label: "Your usual painkiller" },
    { id: "sun", label: "Sunscreen, hat and sunglasses" }, { id: "bottle", label: "Bottle or bladder (1 to 1.5 L)" }, { id: "snacks", label: "Snacks and nuts" },
    { id: "rain", label: "Rain poncho" }, { id: "meds", label: "Personal medication and prescription" }, { id: "repellent", label: "Insect repellent" }, { id: "towel", label: "Quick-dry towel" },
  ],
  es: [
    { id: "shoes", label: "Zapatillas o botas ya usadas" }, { id: "socks", label: "2 o 3 pares de calcetines técnicos" }, { id: "flipflops", label: "Chancletas para el albergue" },
    { id: "blister", label: "Apósitos para ampollas (hidrocoloide)" }, { id: "vaseline", label: "Vaselina o crema antirozaduras" }, { id: "antiseptic", label: "Antiséptico y gasas" },
    { id: "tape", label: "Esparadrapo / cinta" }, { id: "scissors", label: "Tijeras pequeñas o cortaúñas" }, { id: "pain", label: "Analgésico habitual" },
    { id: "sun", label: "Protector solar, gorra y gafas" }, { id: "bottle", label: "Botella o depósito (1 a 1,5 L)" }, { id: "snacks", label: "Tentempiés y frutos secos" },
    { id: "rain", label: "Poncho de lluvia" }, { id: "meds", label: "Medicación personal y receta" }, { id: "repellent", label: "Repelente" }, { id: "towel", label: "Toalla de secado rápido" },
  ],
};
