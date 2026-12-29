"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { projects, skills, profile } from "./data";
const english = projects.map((p, i) => {
  const [name, short, field, summary, result, question, approach, outcome] = [
    [
      "NeuroMed AI",
      "NeuroMed AI",
      "Natural language processing",
      "Find chemicals and diseases in research papers, including scanned pages.",
      "83.37% micro F1 on BC5CDR with PubMedBERT",
      "How can biomedical entity recognition run in a small interactive application?",
      "I compared BiLSTM-CRF, PubMedBERT, BioLinkBERT and a Mistral approach on BC5CDR. I integrated three predictors into a FastAPI service with OCR for printed and handwritten text.",
      "PubMedBERT reached 83.37% micro F1 on 1,867 test entities. I used a stratified split of BC5CDR documents with 70% for training, 20% for validation and 10% for testing. INT8 quantization reduced the combined BERT file size by 74.83%.",
    ],
    [
      "EmotiVision AI",
      "EmotiVision",
      "Computer vision",
      "A computer vision application that classifies facial expressions and displays predictions in real time.",
      "67.57% test accuracy on FER2013",
      "How does a custom convolutional network compare with a pre-trained model?",
      "I compared convolutional networks and DenseNet121 using augmentation and fine-tuning on FER2013 and AffectNet.",
      "The CNN correctly classified 67.57% of the 3,589 FER2013 PrivateTest images. Macro precision across seven expression classes was 64%. I used PublicTest for validation and Flask to display predictions.",
    ],
    [
      "Intelligent search",
      "Search",
      "Information retrieval",
      "A search engine comparing three methods for retrieving documents from the CISI scientific collection.",
      "1,460 documents indexed",
      "How does the choice of retrieval method affect the ranking?",
      "I lemmatized the text and built an inverted index, then compared vector space retrieval, fuzzy search and latent semantic indexing.",
      "The corpus has 1,460 documents. The portfolio lab illustrates keyword ranking on a separate, small sample.",
    ],
    [
      "SVM classification",
      "Classification",
      "Machine learning",
      "I trained an RBF kernel SVM to classify data related to Parkinson’s disease.",
      "88.14% accuracy · ROC-AUC of 0.8985",
      "How well does the model separate the two classes at different decision thresholds?",
      "I measured accuracy and used the ROC curve to examine the trade-off between sensitivity and the false positive rate.",
      "In this university study, the SVM achieved 88.14% accuracy and a ROC-AUC of 0.8985. This experiment is not for diagnosis.",
    ],
    [
      "Genetic optimization",
      "Optimization",
      "Evolutionary algorithms",
      "Genetic algorithms in Python for finding good solutions to combinatorial problems.",
      "3 combinatorial problems",
      "How can useful parts of candidate solutions be preserved when order matters?",
      "I implemented selection, crossover and mutation for the travelling salesman, knapsack and eight queens problems. I compared PMX, OX and CX crossover.",
      "The interactive demonstration uses a simplified algorithm to find a route through every stop in the browser.",
    ],
    [
      "Alumni network",
      "Alumni",
      "Web development",
      "A university platform to help graduates stay in touch.",
      "Database-backed web app",
      "How can a university bring different cohorts together?",
      "I designed a database-backed website for organizing and viewing alumni information.",
      "The platform brings profiles and useful information together to connect graduating classes.",
    ],
    [
      "Unity game",
      "Unity",
      "Game development",
      "An interactive project implementing game mechanics and object responses in a scene.",
      "Playable prototype",
      "How should a scene respond to player input in real time?",
      "I used Unity to organize the scene and C# scripts to define behaviors and interactions.",
      "The prototype combines these mechanics in a playable scene.",
    ],
  ][i];
  return {
    ...p,
    name,
    short,
    field,
    summary,
    result,
    question,
    approach,
    outcome,
    tags: p.tags.map(
      (s) =>
        (
          ({
            "Index inversé": "Inverted index",
            "Recherche floue": "Fuzzy search",
            "Algorithmes génétiques": "Genetic algorithms",
            "Base de données": "Database",
          }) as Record<string, string>
        )[s] || s,
    ),
  };
});
const enSkills = skills.map((s, i) => ({
  ...s,
  title: [
    "Artificial intelligence",
    "Data and search",
    "Apps and APIs",
    "Programming",
  ][i],
  text: [
    "I compare architectures, adapt pre-trained models and evaluate them on images and text.",
    "I structure data, prepare corpora and build indexes to retrieve relevant documents.",
    "I connect models to interfaces and optimize inference for browser applications.",
    "I build combinatorial algorithms in Python and interactive behaviors in C#.",
  ][i],
}));
const Lang = createContext({ en: false, toggle: () => {} });
export function useLang() {
  const { en, toggle } = useContext(Lang);
  return {
    en,
    toggle,
    t: (fr: string, eng: string) => (en ? eng : fr),
    projects: en ? english : projects,
    skills: en ? enSkills : skills,
  };
}
export function Language({ children }: { children: ReactNode }) {
  const [en, set] = useState(false);
  useEffect(() => {
    try {
      set(localStorage.getItem("at-language") === "en");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "fr";
    document.title =
      profile.first +
      " " +
      profile.last +
      " | " +
      (en ? "AI" : "IA") +
      " & Data Science";
  }, [en]);
  return (
    <Lang.Provider
      value={{
        en,
        toggle() {
          try {
            localStorage.setItem("at-language", en ? "fr" : "en");
          } catch {}
          set(!en);
        },
      }}
    >
      {children}
    </Lang.Provider>
  );
}
