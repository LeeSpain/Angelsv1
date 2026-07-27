import React from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { PublicNav, PublicFooter } from "../components/public/PublicShell";

const copy = {
  en: {
    seoTitle: "Page not found | Angels Nursing Care",
    seoDesc: "The page you are looking for does not exist or has moved.",
    title: "Page not found.",
    text: "The page you're looking for doesn't exist or has moved.",
    back: "Back to home",
  },
  es: {
    seoTitle: "Página no encontrada | Angels Nursing Care",
    seoDesc: "La página que buscas no existe o se ha movido.",
    title: "Página no encontrada.",
    text: "La página que buscas no existe o se ha movido.",
    back: "Volver al inicio",
  },
};

export default function NotFound() {
  const { language } = useLanguage();
  const c = copy[language];
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />
      <Seo title={c.seoTitle} description={c.seoDesc} path={"/404"} />
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-24">
        <div className="max-w-md text-center">
          <p className="text-7xl font-extrabold tracking-tight text-red-tint">404</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.02em]">{c.title}</h1>
          <p className="mt-3 leading-relaxed text-ink-soft">{c.text}</p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-red-dark px-6 py-3.5 font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
          >
            <Home className="h-4 w-4" /> {c.back}
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
