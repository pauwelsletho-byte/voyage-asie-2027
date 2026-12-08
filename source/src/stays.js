// Où chercher les logements, étape par étape : où exactement, quoi vérifier, sur quels sites
import { SITES } from "./booking.js";

// Conseils de sites par pays
export const STAY_SITES = [
  ["Hong Kong", "Booking ou Agoda, comparer les deux (10 à 20 % d'écart). Lire la surface en m² et vérifier qu'il y a une fenêtre."],
  ["Chine", "Trip.com en priorité : le plus de choix, et il indique si l'hôtel accepte les étrangers (indispensable). Booking et Agoda en ont peu, Airbnb n'y est plus."],
  ["Vietnam, Cambodge", "Agoda (souvent un peu moins cher, attention au prix hors taxes) et Booking. Pour les petites adresses, les contacter ensuite sur WhatsApp ou Facebook : souvent moins cher en direct."],
  ["Malaisie", "Agoda puis Booking à Kuala Lumpur. À Tioman, beaucoup de chalets ne sont sur aucun site : passer par le centre de plongée ou en direct sur WhatsApp."],
  ["Partout", "Annulation gratuite, paiement sur place si possible. Mettre le PDF de confirmation dans l'app : elle remplit la fiche toute seule."],
];

// id d'étape → [où exactement, ce qu'il faut chercher ou vérifier, sites, à réserver en premier]
export const STAYS = {
  hongkong: ["Jordan ou Austin (Kowloon), à moins de 10 min à pied de la gare de West Kowloon", "Train à 8 h le 29. Chambres minuscules : surface et fenêtre. 100 à 150 € la nuit.", ["booking", "agoda"], true],
  zhangjiajie: ["1re nuit en ville, à pied de la gare du téléphérique de Tianmen (天门山索道). Puis 2 nuits près de la porte ouest du parc (杨家界门票站), à pied du téléphérique de Yangjiajie", "Pour éviter la foule. Idées : One Step to Heaven Inn (100 m du guichet, propriétaire anglophone), Tongfu Inn (dans le parc), Whispering Mountains, No.5 Valley Lodge. Pas de restaurants autour : dîner à l'auberge. Leur faire réserver les taxis (environ 1 h depuis Tianmen, 50 min jusqu'à la gare).", ["trip", "booking"]],
  furong: ["Dans le vieux village, côté cascade", "Chambre « vue cascade » (瀑布景观). Éviter la ville neuve et les hôtels près de la gare.", ["trip"]],
  fenghuang: ["Vieille ville, au bord de la rivière Tuo, près d'une des entrées", "Chambre vue rivière (河景房). Lire les avis sur le bruit (bars sur certaines berges). Vieille ville piétonne : près d'une entrée = moins de sacs à porter.", ["trip", "booking"], true],
  huangguoshu: ["Petites guesthouses du bourg de Huangguoshu / Baishui (白水镇), à pied du guichet d'entrée", "Pas cher et suffisant pour une nuit. Idées : Qipan Xiaoyuan (800 m du guichet), Yunqi Guesthouse (rue de restaurants à côté), Bangshan Yunta (navette gratuite depuis la gare). Trier par prix sur Trip.com, vérifier « accepte les étrangers ».", ["trip"]],
  gorges: ["Halfway Guesthouse (中途客栈), sur le sentier", "Chambre double avec vue et salle de bain. Peu de chambres avec vue, et pas de vrai plan B à proximité. Alternative juste à côté : Muyun Banshan Homestay (暮云半山民宿), balcons avec vue. Comparer Trip.com, Booking et le contact direct.", ["trip", "booking"], true],
  shangrila: ["Vieille ville de Dukezong (独克宗古城)", "Hôtel-boutique tibétain. À 3 200 m les nuits sont fraîches : chauffage ou couverture chauffante.", ["trip", "booking"]],
  dali: ["Bord du lac Erhai côté Caicun ou Longkan, à 15 min de la vieille ville", "Chambre vue lac. Shuanglang est plus joli mais à près d'1 h de tout : trop loin pour 2 nuits.", ["trip", "booking"]],
  kunming: ["Près du lac Cuihu (翠湖)", "Sympa pour le soir. Le lendemain : environ 30 min de taxi jusqu'au marché aux champignons, puis l'aéroport.", ["trip", "booking"]],
  hanoi: ["Vieux quartier, côté ouest ou sud (vers Hàng Bông ou près du lac Hoàn Kiếm)", "Éviter Tạ Hiện (rue de la bière), très bruyante. Rue calme, chambre côté cour.", ["agoda", "booking"]],
  croisiere: ["À bord", "Opérateur qui dépose directement à Ninh Binh le 17. Remboursement en cas de typhon.", ["klook", "gyg"]],
  ninhbinh: ["Bungalow dans les rizières de Tam Cốc, côté Hang Múa", "Deux séjours : la nuit du 17, puis les nuits du 20 et du 21 au retour de Pù Luông (même hôtel ou deux différents). Demander au premier de garder les gros sacs et s'il loue des motos. Piscine pour le retour.", ["agoda", "booking", "whatsapp"]],
  puluong: ["Bungalow en bambou vers Bản Đôn ou Bản Hiêu", "Vue sur la vallée et les rizières. Demander l'état de la route en juillet.", ["agoda", "booking", "whatsapp"]],
  phongnha: ["Guesthouse dans la vallée de Bong Lai, à 10 min du village", "Au calme, avec piscine. Vélos ou scooters à louer sur place.", ["agoda", "booking"]],
  hoian: ["Chambre double dans une petite « villa » (hôtel-boutique de quelques chambres) avec piscine partagée, dans les rizières de Cẩm Châu, Tân An ou Cẩm Hà", "À 3 km max de la vieille ville, vélos fournis. Attention : « maison entière » ou « private pool villa » = toute une maison, 130 à 400 € la nuit. Chercher « Hội An » puis la carte, pas « Cam Chau ». L'étape la plus demandée du Vietnam.", ["agoda", "booking", "whatsapp"], true],
  quynhon: ["Front de mer du centre-ville, ou Bãi Xếp au sud (plus calme, plus « resort »)", "Centre-ville : pratique pour les fruits de mer et les bateaux pour Kỳ Co. Late check-out le 1er (train de nuit).", ["agoda", "booking"]],
  hcmc: ["District 1, près du marché Bến Thành ou de Nguyễn Huệ ; ou District 3, plus calme", "Éviter la rue Bùi Viện (bars).", ["agoda", "booking"]],
  siemreap: ["Près de la rivière ou vers Wat Bo, à 5 min en tuk-tuk de Pub Street", "Piscine indispensable. Beaucoup d'hôtels proposent un tuk-tuk pour les temples.", ["agoda", "booking"]],
  kl1: ["À pied de la gare routière TBS (Bandar Tasik Selatan)", "Juste pour dormir : le bus pour Mersing part tôt.", ["agoda", "booking"]],
  tioman: ["Salang (plus animé, centres de plongée, snorkeling) ou Air Batang (plus calme, chalets sur la plage)", "Choisir d'abord le centre de plongée PADI : beaucoup proposent cours + logement.", ["whatsapp", "agoda", "booking"]],
  kl2: ["Bukit Bintang (à côté de Jalan Alor) ou KLCC", "Piscine sur le toit. Demander la garde des sacs le 18 jusqu'au soir (vol à 2 h).", ["agoda", "booking"]],
};

// Prix indicatif d'une chambre double par nuit en juillet-août, milieu de gamme (estimation, à vérifier)
export const STAY_PRICE = {"hongkong": "100–150 €", "zhangjiajie": "ville 30–50 €, porte ouest 40–70 €", "furong": "40–70 €", "fenghuang": "35–60 €", "huangguoshu": "25–45 €", "gorges": "40–60 €", "shangrila": "35–60 €", "dali": "40–70 €", "kunming": "30–45 €", "hanoi": "25–45 €", "croisiere": "120–200 € par personne, tout compris", "ninhbinh": "30–50 €", "puluong": "30–55 €", "phongnha": "20–40 €", "hoian": "30–60 €", "quynhon": "25–50 €", "hcmc": "30–60 €", "siemreap": "25–50 €", "kl1": "25–40 €", "tioman": "25–50 €", "kl2": "50–80 €"};

export const staySites = (id) => (STAYS[id]?.[2] || []).map((k) => SITES[k]).filter(Boolean);

// Entrées et activités sur place sans fiche de réservation : prix par personne, estimés d'après le guide
export const ACT_EST = {
  hongkong: [["Téléphérique Ngong Ping, tram du Peak, ferries", 45]],
  zhangjiajie: [["Ascenseur Bailong (2 trajets), téléphérique de Yangjiajie", 27]],
  furong: [["Entrée du village de Furong", 14]],
  fenghuang: [["Sites de la vieille ville, barque", 15]],
  huangguoshu: [["Huangguoshu (entrée 2 jours + navettes)", 29]],
  gorges: [["Entrée des gorges", 6]],
  shangrila: [["Monastère de Songzanlin, vélo autour du lac Napa", 15]],
  dali: [["Trois Pagodes, téléphérique de Cangshan (option)", 45]],
  hanoi: [["Marionnettes sur l'eau, musées", 12]],
  ninhbinh: [["Tam Cốc, Tràng An, Hang Múa, Cúc Phương, Thung Nham", 28]],
  phongnha: [["Grotte de Phong Nha, Paradise Cave, Dark Cave", 33]],
  hoian: [["Billet vieille ville, barque aux lanternes, cours de cuisine", 33]],
  quynhon: [["Sortie bateau à Kỳ Co et snorkeling", 25]],
  hcmc: [["Delta du Mékong ou Củ Chi, musées", 32]],
  siemreap: [["Pass Angkor 3 jours (62 $), Beng Mealea, ACCB, cirque Phare", 96]],
  kl2: [["Tours Petronas", 16]],
  tioman: [["Sorties snorkeling", 15]],
};
