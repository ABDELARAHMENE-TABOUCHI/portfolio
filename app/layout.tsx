import "@fontsource-variable/inter";

import "./globals.css";
import "./ultimate.css";
import "./pro.css";
import "./day.css";
import type { Metadata, Viewport } from "next";
import { site } from "./site";
import { profile } from "./data";

const title = profile.first + " " + profile.last + " | Intelligence artificielle";
const description =
  "Étudiant en intelligence artificielle à Annaba. Trois projets à découvrir en traitement du langage, vision par ordinateur et apprentissage automatique, avec leurs résultats et méthodes d’évaluation.";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  authors: [{ name: profile.first + " " + profile.last }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    title,
    description,
    url: "/",
    images: [
      {
        url: "/circuit-ia.png",
        width: 1200,
        height: 630,
        alt:
          profile.first + " " + profile.last + " — Portfolio Intelligence artificielle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/circuit-ia.png"],
  },
  icons: { icon: "/at.svg" },
};
export const viewport: Viewport = { themeColor: "#090a0d" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: profile.first + " " + profile.last,
              sameAs: [profile.github, profile.linkedin],
              knowsAbout: ["Machine Learning", "Computer Vision", "NLP"],
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
