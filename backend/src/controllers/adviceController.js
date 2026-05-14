exports.getAllAdvice = async (req, res) => {
  try {
    const advicesData = [
      // ============= RIZ =============
      {
        typeculture: 'riz',
        etape: 'preparation',
        conseilMg: 'Manatsintsina sy manilava ny tany, manadio hazavazava',
        ConseilFr: 'Préparer et niveler le terrain, éliminer mauvaises herbes',
        icone: 'fas fa-shovel',
        priorite: 5,
        duree: '1-2 semaines',
        besoinsEau: 'Trempage initial 5-7 cm',
        typeSol: 'Argileux ou limoneux',
        preventionRavageurs: 'Eliminer les mauvaises herbes et débris',
        engrais: 'Fumier composté 5 tonnes/ha'
      },
      {
        typeculture: 'riz',
        etape: 'semis',
        conseilMg: 'Manahy vary sy mahasitrana azy nankany am-ponenana',
        conseilFr: 'Semer et transplanter le riz en pépinière',
        icone: 'fas fa-leaf',
        priorite: 5,
        duree: '30-45 jours',
        besoinsEau: '5 cm constant',
        typeSol: 'Inondé, riche en matière organique',
        preventionRavageurs: 'Surveillance régulière des insectes',
        engrais: 'NPK 15-15-15, puis phosphore'
      },
      {
        typeculture: 'riz',
        etape: 'croissance',
        conseilMg: 'Manomy rano ary vatsivavohina',
        conseilFr: 'Arroser régulièrement et désherber',
        icone: 'fas fa-water',
        priorite: 4,
        duree: '30-45 jours',
        besoinsEau: '5 cm constant',
        typeSol: 'Inondé',
        preventionRavageurs: 'Vérifier les foreurs de tiges',
        engrais: 'Engrais azoté lors du tallage'
      },

      // ============= MAIS =============
      {
        typeculture: 'mais',
        etape: 'semis',
        conseilMg: 'Manara-drondon-kazo, mamidy hafaka mahery',
        conseilFr: 'Semer en lignes, des graines saines et vigoureuses',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '7-10 jours',
        besoinsEau: 'Mouiller le sol avant semis',
        typeSol: 'Bien drainé, fertile',
        preventionRavageurs: 'Traiter les semences contre les insectes du sol',
        engrais: 'Fumier bien décomposé'
      },
      {
        typeculture: 'mais',
        etape: 'croissance',
        conseilMg: 'Manomy rano sy fajanona, manasa ririnina',
        conseilFr: 'Arroser régulièrement, désherber, faire les sarclages',
        icone: 'fas fa-water',
        priorite: 4,
        duree: '30-45 jours',
        besoinsEau: '50-75 mm/mois',
        typeSol: 'Bien drainé',
        preventionRavageurs: 'Vérifier les foreurs de tiges',
        engrais: 'Engrais azoté lors du tallage'
      },

      {
        typeculture: 'carotte',
        etape: 'semis',
        conseilMg: 'Manaplanta rafitra mitonon\'afar-kazo',
        conseilFr: 'Planter en rangs espacés de 20-30 cm',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '10-14 jours',
        besoinsEau: '15-25 mm/semaine',
        typeSol: 'Léger, meuble, sans cailloux',
        preventionRavageurs: 'Utiliser des semences saines',
        engrais: 'Fumier bien compostés'
      },
      {
        typeculture: 'carotte',
        etape: 'croissance',
        conseilMg: 'Safitra, vatsivavohina, manomy rano',
        conseilFr: 'Désherber, éclaircir, arroser régulièrement',
        icone: 'fas fa-water',
        priorite: 4,
        duree: '20-30 jours',
        besoinsEau: '15-25 mm/semaine',
        typeSol: 'Léger, meuble',
        preventionRavageurs: 'Éloigner les mouches de la carotte',
        engrais: 'Phosphore et potassium'
      },

      // ============= TOMATE =============
      {
        typeculture: 'tomate',
        etape: 'semis',
        conseilMg: 'Manaplanta amin\'ny ponenana manana fotsy milanila',
        conseilFr: 'Semer en pépinière avec bon drainage',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '30-40 jours',
        besoinsEau: 'Maintenir humide sans saturer',
        typeSol: 'Riche en matière organique',
        preventionRavageurs: 'Ventilation pour éviter les maladies',
        engrais: 'Compost bien décomposé'
      },
      {
        typeculture: 'tomate',
        etape: 'floraison',
        conseilMg: 'Manata sy manahy, manilava fohiohio',
        conseilFr: 'Tuteurage, arrosage régulier, tailler les gourmands',
        icone: 'fas fa-sun',
        priorite: 5,
        duree: '20-35 jours',
        besoinsEau: '25-30 mm/semaine',
        typeSol: 'Riche en matière organique',
        preventionRavageurs: 'Mildiou, flétrissement bactérien',
        engrais: 'Calcium et magnésium'
      },

      // ============= HARICOT =============
      {
        typeculture: 'haricot',
        etape: 'semis',
        conseilMg: 'Mamidy hafaka mahery, manaplanta satria-afar-kazo',
        conseilFr: 'Utiliser graines vigoureuses, semer en rangs',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '5-7 jours',
        besoinsEau: 'Trempage 12-24h avant semis',
        typeSol: 'Bien drainé, neutral pH',
        preventionRavageurs: 'Traiter contre les insectes du sol',
        engrais: 'Préférer l\'azote naturel (légumineuse)'
      },

      // ============= MANIOC =============
      {
        typeculture: 'manioc',
        etape: 'semis',
        conseilMg: 'Manaplanta hafaka mofo ny manioka',
        conseilFr: 'Planter des boutures de manioc (25-30 cm)',
        icone: 'fas fa-leaf',
        priorite: 5,
        duree: '7-14 jours',
        besoinsEau: 'Humidité modérée',
        typeSol: 'Adaptatif, bien drainé',
        preventionRavageurs: 'Utiliser du matériel sain',
        engrais: 'Organique pour meilleur rendement'
      },

      // ============= ARACHIDE =============
      {
        typeculture: 'arachide',
        etape: 'semis',
        conseilMg: 'Mamidy hafaka mahery sy manaplanta malalim',
        conseilFr: 'Graines saines, planter à 4-5 cm de profondeur',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '7-10 jours',
        besoinsEau: 'Mouiller le sol avant semis',
        typeSol: 'Bien drainé, sableux',
        preventionRavageurs: 'Rotation des cultures',
        engrais: 'Peu d\'azote (légumineuse), P et K'
      },

      // ============= OIGNON =============
      {
        typeculture: 'oignon',
        etape: 'semis',
        conseilMg: 'Manaplanta hafaka milanila ny oignon',
        conseilFr: 'Semer en pépinière ou directement',
        icone: 'fas fa-seed',
        priorite: 5,
        duree: '10-15 jours',
        besoinsEau: 'Trempage 12h avant semis',
        typeSol: 'Fertile, bien préparé',
        preventionRavageurs: 'Éviter l\'humidité excessive',
        engrais: 'Engrais équilibré NPK'
      },

      // ============= PATATE DOUCE =============
      {
        typeculture: 'patate_douce',
        etape: 'semis',
        conseilMg: 'Manaplanta hafaka mofo patata',
        conseilFr: 'Planter les boutures à 15-20 cm',
        icone: 'fas fa-leaf',
        priorite: 5,
        duree: '7-10 jours',
        besoinsEau: 'Humidité élevée initialement',
        typeSol: 'Meuble, riche en matière organique',
        preventionRavageurs: 'Utiliser du matériel sain',
        engrais: 'Riche en potassium'
      }
    ];

    // On transforme les données pour que le frontend les comprenne
    const mapped = advicesData.map((advice, index) => ({
      id: index + 1,                    // juste un numéro temporaire
      plantType: advice.typeculture,
      stage: advice.etape,
      adviceMg: advice.conseilMg,
      adviceFr: advice.conseilFr,
      advice: advice.conseilFr || advice.conseilMg,
      duration: advice.duree,
      waterNeeds: advice.besoinsEau,
      soilType: advice.typeSol,
      pestsPrevention: advice.preventionRavageurs,
      fertilizer: advice.engrais,
      icon: advice.icone,
      priority: advice.priorite
    }));

    // On trie comme avant
    mapped.sort((a, b) => {
      if (a.plantType !== b.plantType) return a.plantType.localeCompare(b.plantType);
      return b.priority - a.priority;
    });

    // On renvoie les conseils au frontend
    res.json(mapped);
  } catch (error) {
    res.status(500).json({ error: 'Erreur: ' + error.message });
  }

  
};