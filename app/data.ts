export const profile = {
  first: "Abdelrahmene",
  last: "Tabouchi",
  email: "abdou.mister.15@gmail.com",
  linkedin: "https://www.linkedin.com/in/abdelrahmene-tabouchi/",
  github: "https://github.com/ABDELARAHMENE-TABOUCHI",
  cvFile: "Abdelrahmene-Tabouchi-CV-EN.pdf",
  cv: process.env.NEXT_PUBLIC_CV_PATH || "/CV.pdf",
};

export const featured = [0, 1, 3];
export const numberLabel = (n: number) => String(n).padStart(2, "0");
export const normalise = (input: string) =>
  input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export type Project = {
  slug: string;
  name: string;
  short: string;
  category: "IA" | "Optimisation" | "Logiciel";
  field: string;
  summary: string;
  question: string;
  approach: string;
  outcome: string;
  result: string;
  tags: string[];
  notebook?: string;
  repo?: string;
  demo?: string;
  lab?: "route" | "search" | "svm" | "camera";
};

export const projects: Project[] = [
  {
    slug: "neuromed",
    name: "NeuroMed AI",
    short: "NeuroMed AI",
    category: "IA",
    field: "Traitement du langage",
    summary:
      "Un outil qui repère les substances chimiques et les maladies dans des articles scientifiques, y compris à partir de pages numérisées.",
    question:
      "Comment passer de la reconnaissance d’entités dans des textes biomédicaux à une application légère et interactive ?",
    approach:
      "J’ai comparé BiLSTM-CRF, PubMedBERT, BioLinkBERT et une approche fondée sur Mistral sur le corpus BC5CDR. J’ai intégré trois modèles de prédiction à une API FastAPI et ajouté la lecture de texte imprimé ou manuscrit par OCR.",
    outcome:
      "Avec PubMedBERT, j’ai obtenu un F1 micro de 83,37 % sur les 1 867 entités du test BC5CDR. J’ai réparti les documents en trois groupes stratifiés, 70 % pour l’entraînement, 20 % pour la validation et 10 % pour le test. La quantification INT8 a réduit de 74,83 % la taille cumulée des modèles BERT.",
    result: "F1 micro de 83,37 % sur BC5CDR avec PubMedBERT",
    notebook: "notebooks/3.PubMedBERT_finale.ipynb",
    tags: [
      "Transformers",
      "ONNX Runtime",
      "FastAPI",
      "OCR",
      "BC5CDR",
      "INT8",
      "NLP",
      "Vercel",
    ],
    repo: "neuromed-ai",
    demo: "https://neuromed-ai-sigma.vercel.app/",
  },
  {
    slug: "emotivision",
    lab: "camera",
    name: "EmotiVision AI",
    short: "EmotiVision",
    category: "IA",
    field: "Vision par ordinateur",
    summary:
      "Une application de vision par ordinateur qui classe des expressions faciales et affiche les prédictions du modèle en temps réel.",
    question:
      "Comment comparer un réseau convolutif conçu sur mesure à un modèle préentraîné pour la classification d’expressions faciales ?",
    approach:
      "Mon étude a porté sur FER2013 et AffectNet. J’ai comparé des réseaux convolutifs à DenseNet121 avec augmentation des images et ajustement fin des poids.",
    outcome:
      "Le CNN a correctement classé 67,57 % des 3 589 images du lot de test PrivateTest de FER2013. Pour les sept classes, la précision macro atteint 64 %. Le lot PublicTest a servi à la validation. L’application Flask affiche les prédictions du modèle.",
    result: "67,57 % de bonnes classifications sur le test FER2013",
    notebook: "TP_final.ipynb",
    tags: [
      "CNN",
      "TensorFlow",
      "Keras",
      "OpenCV",
      "Flask",
      "DenseNet121",
      "Python",
    ],
    repo: "emotivision-ai",
  },
  {
    slug: "recherche",
    name: "Recherche intelligente",
    short: "Recherche",
    category: "IA",
    field: "Recherche d’information",
    summary:
      "Un moteur de recherche qui compare trois façons de retrouver des documents dans la collection scientifique CISI.",
    question:
      "Comment le choix d’une méthode de recherche change-t-il le classement des documents pour une même requête ?",
    approach:
      "J’ai lemmatisé le texte et construit un index inversé. J’ai ensuite comparé le modèle vectoriel, la recherche floue et l’indexation sémantique latente.",
    outcome:
      "Le corpus de travail regroupe 1 460 documents. Le laboratoire du portfolio illustre le classement par mots-clés sur un petit jeu de textes distinct de CISI.",
    result: "1 460 documents indexés",
    tags: ["Python", "VSM", "LSI", "Index inversé", "Recherche floue", "CISI"],
    lab: "search",
  },
  {
    slug: "classification",
    lab: "svm",
    name: "Classification SVM",
    short: "Classification",
    category: "IA",
    field: "Apprentissage automatique",
    summary:
      "J’ai entraîné un SVM à noyau RBF pour classer des données liées à la maladie de Parkinson.",
    question:
      "Comment évaluer la séparation des deux classes à différents seuils de décision ?",
    approach:
      "J’ai mesuré la proportion de prédictions correctes et utilisé la courbe ROC pour étudier le compromis entre sensibilité et taux de faux positifs.",
    outcome:
      "Dans cette étude universitaire, le SVM a obtenu 88,14 % de bonnes classifications et une ROC-AUC de 0,8985. Cette expérience ne permet aucun diagnostic.",
    result: "88,14 % de bonnes classifications · ROC-AUC de 0,8985",
    tags: ["Python", "Scikit-learn", "SVM", "RBF", "ROC-AUC"],
  },
  {
    slug: "optimisation",
    name: "Optimisation génétique",
    short: "Optimisation",
    category: "Optimisation",
    field: "Algorithmes évolutionnaires",
    summary:
      "Des algorithmes génétiques programmés en Python pour chercher de bonnes solutions à des problèmes combinatoires.",
    question:
      "Comment conserver les parties utiles de plusieurs solutions candidates quand l’ordre de leurs éléments compte ?",
    approach:
      "J’ai implémenté la sélection, le croisement et la mutation pour le voyageur de commerce, le sac à dos et les huit reines. J’ai comparé les stratégies de croisement PMX, OX et CX.",
    outcome:
      "La démo interactive reprend le problème du voyageur de commerce. Elle calcule dans le navigateur un circuit passant par chaque étape, avec une version simplifiée de l’algorithme.",
    result: "3 problèmes combinatoires étudiés",
    tags: ["Python", "Algorithmes génétiques", "PMX", "OX", "CX", "TSP"],
    lab: "route",
  },
  {
    slug: "diplomes",
    name: "Réseau des diplômés",
    short: "Diplômés",
    category: "Logiciel",
    field: "Développement web",
    summary:
      "Une plateforme universitaire qui aide les anciens étudiants à rester en contact après leur diplôme.",
    question:
      "Comment réunir les informations d’une communauté universitaire pour faciliter les échanges entre promotions ?",
    approach:
      "J’ai conçu une application web reliée à une base de données pour organiser les informations des anciens étudiants et permettre leur consultation.",
    outcome:
      "La plateforme rassemble les profils et les informations utiles aux échanges entre diplômés dans une même interface.",
    result: "Application web avec base de données",
    tags: ["Web", "Base de données"],
  },
  {
    slug: "unity",
    name: "Jeu sous Unity",
    short: "Unity",
    category: "Logiciel",
    field: "Développement de jeux",
    summary:
      "Un projet interactif dans lequel j’ai programmé les mécaniques de jeu et les réactions des objets de la scène.",
    question:
      "Comment faire réagir une scène de jeu aux actions du joueur en temps réel ?",
    approach:
      "J’ai utilisé Unity pour organiser la scène et des scripts C# pour définir les comportements des objets et les interactions entre eux.",
    outcome:
      "Le prototype réunit les mécaniques de jeu et leurs interactions dans une scène jouable.",
    result: "Prototype de jeu interactif",
    tags: ["Unity", "C#"],
  },
];

export const skills = [
  {
    title: "Intelligence artificielle",
    tools: [
      "PyTorch",
      "TensorFlow",
      "Keras",
      "Hugging Face",
      "Scikit-learn",
      "OpenCV",
    ],
    text: "Je compare les architectures, j’adapte des modèles préentraînés et j’évalue leur comportement sur des images et des textes.",
    works: [0, 1, 3],
  },
  {
    title: "Données et recherche",
    tools: ["NumPy", "Pandas", "SQL", "MySQL", "MongoDB", "Firebase"],
    text: "Je structure les données, prépare les corpus et construis des index pour retrouver les documents pertinents.",
    works: [2, 5],
  },
  {
    title: "Applications et API",
    tools: [
      "FastAPI",
      "Flask",
      "Node.js",
      "Express.js",
      "Flutter",
      "REST",
      "Git",
      "GitHub",
      "Colab",
    ],
    text: "Je relie un modèle à une interface et j’optimise son exécution pour rendre les prédictions accessibles depuis le navigateur.",
    works: [0, 1, 5],
  },
  {
    title: "Programmation",
    tools: ["Python", "Java", "C", "C++", "C#", "JavaScript", "Dart", "Unity"],
    text: "Je programme des algorithmes combinatoires en Python et des comportements interactifs en C#.",
    works: [4, 6],
  },
];
