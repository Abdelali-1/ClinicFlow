export const BACKOFFICE_URL =
  import.meta.env.VITE_BACKOFFICE_URL ||
  "https://clinicflow-admin-1tb.pages.dev/login";

export const CLINIC_INFO = {
  name: "ClinicFlow",
  tagline: "Centre Médical Pluridisciplinaire",
  city: "Casablanca, Maroc",
  address: "Boulevard d'Anfa, Quartier Racine · Casablanca, Maroc",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Boulevard+d'Anfa+Quartier+Racine+Casablanca+Maroc",
  phoneDisplay: "07 21 26 07 70",
  phoneHref: "tel:+212721260770",
  email: "accueil@clinicflow.ma",
  responseDelay: "Confirmation sous 24 h ouvrées",
  bookingTime: "2 minutes",
};

export const MEDICAL_CLINIC_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "ClinicFlow - Centre Médical Pluridisciplinaire",
  description:
    "Centre médical à Casablanca proposant consultation générale, pédiatrie, analyses et prélèvements, vaccination et suivi des maladies chroniques.",
  telephone: "+212721260770",
  email: "accueil@clinicflow.ma",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Boulevard d'Anfa, Quartier Racine",
    addressLocality: "Casablanca",
    addressCountry: "MA",
  },
  medicalSpecialty: ["PrimaryCare", "Pediatric", "LaboratoryScience"],
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday"],
      opens: "09:00",
      closes: "13:00",
    },
  ],
};

export const OPENING_HOURS = [
  { day: "Lundi – Vendredi", hours: "09:00 – 18:00", closed: false },
  { day: "Samedi", hours: "09:00 – 13:00", closed: false },
  { day: "Dimanche", hours: "Fermé", closed: true },
];

export const SERVICES_CATALOG = [
  {
    id: "consultation-generale",
    title: "Consultation générale",
    category: "Soins primaires",
    duration: "25 min",
    shortDesc:
      "Un médecin à l’écoute pour tous vos besoins de santé quotidiens, diagnostics et orientations.",
    longDesc:
      "Prise en charge complète des pathologies aiguës et suivi global de l'adulte. Bilan clinique approfondi, renouvellement d'ordonnances et coordination avec nos spécialistes si nécessaire.",
    symptoms: [
      "Fièvre & fatigue",
      "Douleurs aiguës",
      "Bilan annuel",
      "Certificats médicaux",
    ],
    preparation:
      "Apportez votre CIN et vos ordonnances ou résultats d'analyses récents.",
    bookingReason: "Consultation générale",
  },
  {
    id: "pediatrie",
    title: "Pédiatrie",
    category: "Mère & Enfant",
    duration: "30 min",
    shortDesc:
      "Suivi médical bienveillant des nourrissons, enfants et adolescents dans un cadre rassurant.",
    longDesc:
      "Surveillance de la croissance, développement psychomoteur, urgences pédiatriques bénignes et conseils aux parents pour accompagner chaque étape de l'enfance.",
    symptoms: [
      "Suivi nourrisson",
      "Fièvre enfant",
      "Croissance",
      "Infections ORL",
    ],
    preparation:
      "Munissez-vous du carnet de santé et du carnet de vaccination de votre enfant.",
    bookingReason: "Consultation pédiatrique",
  },
  {
    id: "analyses-prelevements",
    title: "Analyses & Prélèvements",
    category: "Diagnostic",
    duration: "15 min",
    shortDesc:
      "Prélèvements biologiques rapides sur place, sans file d'attente, avec transmission sécurisée.",
    longDesc:
      "Prises de sang, bilans métaboliques, dépistages et contrôles biologiques réalisés par une équipe infirmière qualifiée avec restitution rapide au médecin.",
    symptoms: [
      "Bilan sanguin",
      "Glycémie & HbA1c",
      "Bilan lipidique",
      "Sérologies",
    ],
    preparation:
      "Vérifiez si un jeûne de 8 à 12 heures est requis selon votre prescription.",
    bookingReason: "Analyses et prélèvements",
  },
  {
    id: "vaccination",
    title: "Vaccination",
    category: "Prévention",
    duration: "20 min",
    shortDesc:
      "Calendrier vaccinal complet pour enfants, adultes, voyageurs et rappels saisonniers.",
    longDesc:
      "Administration sécurisée des vaccins obligatoires et recommandés, mise à jour du carnet vaccinal et conseils personnalisés avant voyage.",
    symptoms: [
      "Rappels adultes",
      "Vaccins pédiatriques",
      "Grippe saisonnière",
      "Vaccin voyage",
    ],
    preparation:
      "Apportez votre carnet de vaccination et signalez toute allergie connue.",
    bookingReason: "Vaccination",
  },
  {
    id: "maladies-chroniques",
    title: "Maladies chroniques",
    category: "Suivi spécialisé",
    duration: "30 min",
    shortDesc:
      "Accompagnement structuré et régulier du diabète, de l’hypertension et de l’asthme.",
    longDesc:
      "Plans de soins personnalisés, ajustement thérapeutique, prévention des complications et éducation thérapeutique en lien étroit avec votre médecin traitant.",
    symptoms: [
      "Diabète",
      "Hypertension artérielle",
      "Asthme & BPCO",
      "Suivi thyroïdien",
    ],
    preparation:
      "Apportez votre carnet d'auto-surveillance (tension, glycémie) et vos traitements.",
    bookingReason: "Suivi maladie chronique",
  },
  {
    id: "suivi-controle",
    title: "Suivi & Contrôle",
    category: "Prévention",
    duration: "20 min",
    shortDesc:
      "Bilans de santé préventifs, lecture de résultats et visites de contrôle post-traitement.",
    longDesc:
      "Évaluation post-hospitalisation ou après traitement, interprétation détaillée de vos examens biologiques et imagerie, et recommandations de prévention.",
    symptoms: [
      "Lecture d'analyses",
      "Contrôle post-soins",
      "Bilan préventif",
      "Renouvellement",
    ],
    preparation:
      "Apportez vos comptes rendus d'examens ou comptes rendus hospitaliers.",
    bookingReason: "Suivi et contrôle",
  },
];

export const MEDICAL_TEAM = [
  {
    id: "dr-amrani",
    name: "Dr. Salma Amrani",
    role: "Médecine Générale & Prévention",
    experience: "14 ans d'expérience",
    languages: ["Français", "Arabe", "Anglais"],
    focus:
      "Bilans de santé complets, médecine interne de premier recours et coordination de parcours.",
    credentials: "Doctorat en Médecine · Faculté de Médecine de Casablanca",
    initials: "SA",
    accent: "#0B63CE",
  },
  {
    id: "dr-benali",
    name: "Dr. Karim Benali",
    role: "Pédiatrie & Néonatalogie",
    experience: "11 ans d'expérience",
    languages: ["Français", "Arabe"],
    focus:
      "Suivi du nourrisson, calendrier vaccinal, allergies respiratoires et nutrition infantile.",
    credentials: "Spécialiste en Pédiatrie · CHU Ibn Rochd",
    initials: "KB",
    accent: "#0D7C6B",
  },
  {
    id: "dr-tazi",
    name: "Dr. Nadia Tazi",
    role: "Maladies Chroniques & Suivi Métabolique",
    experience: "16 ans d'expérience",
    languages: ["Français", "Arabe", "Espagnol"],
    focus:
      "Prise en charge du diabète, hypertension artérielle et protocoles de suivi au long cours.",
    credentials: "DU Diabétologie & Maladies Métaboliques",
    initials: "NT",
    accent: "#0A2540",
  },
  {
    id: "dr-el-idrissi",
    name: "Dr. Youssef El Idrissi",
    role: "Biologie Médicale & Prévention",
    experience: "9 ans d'expérience",
    languages: ["Français", "Arabe", "Anglais"],
    focus:
      "Supervision des prélèvements, bilans biologiques rapides et médecine des voyages.",
    credentials: "Spécialiste en Biologie Clinique & Vaccination",
    initials: "YE",
    accent: "#1B4F72",
  },
];

export const PATIENT_STEPS = [
  {
    number: "01",
    title: "Demande en ligne en 2 minutes",
    description:
      "Renseignez vos coordonnées et choisissez la date et le créneau horaire qui vous conviennent sans passer d'appel.",
  },
  {
    number: "02",
    title: "Validation par notre coordination",
    description:
      "Notre équipe médicale vérifie votre motif et confirme votre rendez-vous sous 24 heures par téléphone ou email.",
  },
  {
    number: "03",
    title: "Accueil fluide le jour J",
    description:
      "Présentez votre CIN à la réception 10 minutes avant l'heure prévue pour une prise en charge sans attente.",
  },
];

export const QUALITY_METRICS = [
  { value: "2 min", label: "pour soumettre une demande en ligne" },
  { value: "< 24 h", label: "délai de confirmation par l'équipe" },
  { value: "6", label: "pôles de soins coordonnés sur place" },
  { value: "6 j / 7", label: "accueil du lundi au samedi matin" },
];

export const PATIENT_FAQS = [
  {
    question: "Quels documents dois-je apporter le jour du rendez-vous ?",
    answer:
      "Votre Carte d'Identité Nationale (CIN) est indispensable pour valider votre accueil. Pensez également à apporter vos ordonnances en cours, résultats d'analyses récents ou le carnet de santé s'il s'agit d'un enfant.",
  },
  {
    question:
      "Mon rendez-vous est-il confirmé immédiatement après l'envoi du formulaire ?",
    answer:
      "Votre demande est enregistrée instantanément et examinée par notre accueil médical. Vous recevez une confirmation définitive sous 24 heures ouvrées par téléphone ou par email.",
  },
  {
    question: "Comment modifier ou annuler un rendez-vous déjà demandé ?",
    answer:
      "Il suffit d'appeler directement notre accueil au 07 21 26 07 70 aux horaires d'ouverture afin de libérer ou déplacer votre créneau.",
  },
  {
    question:
      "Combien de temps à l'avance faut-il se présenter à la clinique ?",
    answer:
      "Nous vous recommandons d'arriver 10 minutes avant l'heure confirmée afin de finaliser l'enregistrement administratif sereinement.",
  },
  {
    question: "Que faire en cas d'urgence médicale vitale ?",
    answer:
      "ClinicFlow assure des consultations programmées et des soins de proximité. En cas d'urgence vitale, appelez immédiatement le 15 (SAMU) ou rendez-vous aux urgences hospitalières les plus proches. Pour une urgence clinique modérée aux heures d'ouverture, appelez le 07 21 26 07 70.",
  },
];
