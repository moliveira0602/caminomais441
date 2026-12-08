/**
 * Francês, alemão e italiano — traduções parciais (navegação, onboarding, início, SOS).
 * Chaves em falta recorrem ao inglês. Estado de cobertura documentado em TASKS.md.
 * Revisão por tradutor nativo pendente antes do lançamento.
 */
import type { Dict } from "./pt";

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type PartialDict = DeepPartial<Dict>;

export const fr: PartialDict = {
  common: { tagline: "Votre compagnon numérique sur le Chemin de Saint-Jacques", continue: "Continuer", back: "Retour", skip: "Passer", save: "Enregistrer", cancel: "Annuler", close: "Fermer", stage: "Étape", stages: "Étapes", offline: "Hors ligne", call: "Appeler" },
  nav: { home: "Accueil", map: "Carte", camino: "Chemin", journal: "Journal", profile: "Profil" },
  onboarding: { welcomeTitle: "Bienvenue sur le Chemin", start: "Commencer", explore: "Explorer sans compte", languageTitle: "Quelle langue préférez-vous ?", routeTitle: "Quel Chemin allez-vous faire ?", dateTitle: "Quand pensez-vous partir ?", experienceTitle: "Avez-vous déjà fait un pèlerinage ?", distanceTitle: "Combien de km par jour ?", lodgingTitle: "Où préférez-vous dormir ?", nameTitle: "Comment vous appelez-vous ?", readyTitle: "Votre Chemin est prêt", enter: "Entrer sur le Chemin" },
  home: { greeting: "Buen Camino, {name} !", greetingAnon: "Buen Camino !", statusWalking: "Vous êtes à l'étape {n} du {route}", myCamino: "Mon Chemin", mapNav: "Carte et navigation", lodging: "Hébergements", services: "Services", community: "Communauté", assistant: "Assistant IA" },
  sos: { title: "Sécurité et urgence", call112: "Appeler le 112", call112Body: "Numéro d'urgence européen — gratuit, au Portugal et en Espagne." },
};

export const de: PartialDict = {
  common: { tagline: "Ihr digitaler Begleiter auf dem Jakobsweg", continue: "Weiter", back: "Zurück", skip: "Überspringen", save: "Speichern", cancel: "Abbrechen", close: "Schließen", stage: "Etappe", stages: "Etappen", offline: "Offline", call: "Anrufen" },
  nav: { home: "Start", map: "Karte", camino: "Weg", journal: "Tagebuch", profile: "Profil" },
  onboarding: { welcomeTitle: "Willkommen auf dem Weg", start: "Los geht's", explore: "Ohne Konto erkunden", languageTitle: "Welche Sprache bevorzugen Sie?", routeTitle: "Welchen Weg gehen Sie?", dateTitle: "Wann möchten Sie starten?", experienceTitle: "Waren Sie schon einmal pilgern?", distanceTitle: "Wie viele km pro Tag?", lodgingTitle: "Wo übernachten Sie am liebsten?", nameTitle: "Wie heißen Sie?", readyTitle: "Ihr Weg ist bereit", enter: "Auf den Weg" },
  home: { greeting: "Buen Camino, {name}!", greetingAnon: "Buen Camino!", statusWalking: "Sie sind auf Etappe {n} des {route}", myCamino: "Mein Weg", mapNav: "Karte & Navigation", lodging: "Unterkünfte", services: "Services", community: "Gemeinschaft", assistant: "KI-Assistent" },
  sos: { title: "Sicherheit & Notfall", call112: "112 anrufen", call112Body: "Europäischer Notruf — kostenlos, in Portugal und Spanien." },
};

export const it: PartialDict = {
  common: { tagline: "Il tuo compagno digitale sul Cammino di Santiago", continue: "Continua", back: "Indietro", skip: "Salta", save: "Salva", cancel: "Annulla", close: "Chiudi", stage: "Tappa", stages: "Tappe", offline: "Offline", call: "Chiama" },
  nav: { home: "Home", map: "Mappa", camino: "Cammino", journal: "Diario", profile: "Profilo" },
  onboarding: { welcomeTitle: "Benvenuto sul Cammino", start: "Inizia", explore: "Esplora senza account", languageTitle: "Quale lingua preferisci?", routeTitle: "Quale Cammino farai?", dateTitle: "Quando pensi di partire?", experienceTitle: "Hai già fatto un pellegrinaggio?", distanceTitle: "Quanti km al giorno?", lodgingTitle: "Dove preferisci dormire?", nameTitle: "Come ti chiami?", readyTitle: "Il tuo Cammino è pronto", enter: "Entra nel Cammino" },
  home: { greeting: "Buen Camino, {name}!", greetingAnon: "Buen Camino!", statusWalking: "Sei alla tappa {n} del {route}", myCamino: "Il mio Cammino", mapNav: "Mappa e navigazione", lodging: "Alloggi", services: "Servizi", community: "Comunità", assistant: "Assistente IA" },
  sos: { title: "Sicurezza ed emergenza", call112: "Chiama il 112", call112Body: "Numero di emergenza europeo — gratuito, in Portogallo e Spagna." },
};
