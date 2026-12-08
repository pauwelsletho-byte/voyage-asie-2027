// Mode voyage : déroulé heure par heure de chaque jour (essai sur 3 jours)
// [heure, icône, quoi, détail, { r: morceau du titre de la réservation liée, loc: [texte local, texte français, langue] }]
export const PLAN = {
  "2027-07-02": [
    ["07:00", "🚡", "Téléphérique de Yangjiajie", "5 à 15 min à pied de l'auberge", { loc: ["杨家界索道", "Téléphérique de Yangjiajie", "zh-CN"] }],
    ["07:30", "🥾", "Wulong puis Tianbo", "2 h 30 à 3 h · petit sac seulement", { r: "Parc de Wulingyuan" }],
    ["11:00", "🛏", "Retour à l'auberge, sacs, check-out", "", { r: "Auberge porte ouest" }],
    ["11:30", "🚕", "Taxi → gare de Zhangjiajie-Ouest", "50 min · réservé la veille par l'auberge", { loc: ["张家界西站", "Gare de Zhangjiajie-Ouest", "zh-CN"] }],
    ["13:30", "🚆", "Train → Furongzhen", "23 min", { r: "Zhangjiajie-Ouest → Furongzhen" }],
    ["14:00", "🚐", "Navette de l'auberge", "15 min jusqu'au village", { r: "Auberge Furong" }],
    ["15:00", "💧", "Cascade et village", "Le chemin passe derrière le rideau d'eau"],
    ["19:30", "✨", "Illuminations", "Les plus belles vues depuis le pont en contrebas"],
  ],
  "2027-07-22": [
    ["08:00", "🛶", "Tràng An en barque", "2 h 30 à 3 h · y être tôt, avant la chaleur", { loc: ["Tràng An", "Tràng An", "vi-VN"] }],
    ["11:30", "🍜", "Déjeuner", ""],
    ["12:30", "🛏", "Repos à l'hôtel, piscine", "Chambre gardée jusqu'au soir", { r: "Hôtel Ninh Binh (2 nuits" }],
    ["16:00", "🛵", "Option : Vân Long ou Kênh Gà", "Seulement si l'envie est là"],
    ["19:00", "🍲", "Dîner, douche, sacs prêts", ""],
    ["22:45", "🚕", "Taxi → gare de Ninh Binh", "15 min", { loc: ["Ga Ninh Bình", "Gare de Ninh Binh", "vi-VN"] }],
    ["23:59", "🚆", "Train de nuit SE1 → Đồng Hới", "Couchette à 4, arrivée vers 7 h", { r: "Train de nuit SE1" }],
  ],
  "2027-08-07": [
    ["04:30", "🛺", "Tuk-tuk → Angkor Vat", "Pass acheté en ligne, ou au guichet en passant (ouvre à 5 h)"],
    ["05:15", "🌅", "Lever du soleil sur Angkor Vat", "Se placer à gauche du bassin nord"],
    ["06:30", "🛕", "Visite d'Angkor Vat", "2 h, avant la chaleur et les groupes"],
    ["09:00", "🗿", "Bayon et Angkor Thom", "Les visages de pierre"],
    ["11:00", "🌳", "Ta Prohm", "Les arbres qui avalent les murs"],
    ["12:30", "🍛", "Déjeuner, sieste, piscine", "Au plus chaud de la journée"],
    ["17:00", "🌇", "Option : coucher de soleil à Pre Rup", "Avec le même pass"],
    ["19:30", "🍽", "Dîner : Pub Street ou marché de nuit", ""],
  ],
};
