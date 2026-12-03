/**
 * React Router in modalità framework.
 * ssr: true → le pagine pubbliche (home, categorie, prodotti) arrivano già
 * complete dal server: indicizzabili dai motori di ricerca e con anteprime
 * corrette su WhatsApp/Facebook. Poi React prende il controllo nel browser.
 */
export default {
  ssr: true,
}
