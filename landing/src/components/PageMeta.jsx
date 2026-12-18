import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function setMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(url) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", url);
}

export default function PageMeta({
  title,
  description,
  noindex = false,
  schema = null,
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ClinicFlow Casablanca`
      : "ClinicFlow | Centre Médical Pluridisciplinaire à Casablanca";
    document.title = fullTitle;

    const desc =
      description ||
      "Clinique médicale ClinicFlow à Casablanca : consultation générale, pédiatrie, analyses, vaccination et suivi des maladies chroniques. Prenez rendez-vous en ligne.";

    setMetaTag("name", "description", desc);
    setMetaTag("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    setMetaTag("property", "og:title", fullTitle);
    setMetaTag("property", "og:description", desc);
    setMetaTag("property", "og:type", "website");
    setMetaTag("property", "og:locale", "fr_MA");
    setMetaTag("property", "og:site_name", "ClinicFlow");
    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", fullTitle);
    setMetaTag("name", "twitter:description", desc);

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${pathname === "/" ? "" : pathname}`;
    setCanonical(canonicalUrl);
    setMetaTag("property", "og:url", canonicalUrl);

    const scriptId = "clinicflow-jsonld";
    let scriptEl = document.getElementById(scriptId);
    if (schema) {
      if (!scriptEl) {
        scriptEl = document.createElement("script");
        scriptEl.id = scriptId;
        scriptEl.type = "application/ld+json";
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(schema);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, noindex, schema, pathname]);

  return null;
}
