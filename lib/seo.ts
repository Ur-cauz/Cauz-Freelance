import { site } from "./content";

/** Public identity only. No invented credentials, reviews, business address or search action. */
export function siteIdentity() {
  const url = site.seo.url;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url: `${url}/`,
        name: "Cauzlab",
        alternateName: ["Cauz", "Cauz Lab", "C-LAB"],
        description: site.seo.description,
        inLanguage: "en",
        publisher: { "@id": `${url}/#cauz` }
      },
      {
        "@type": "Person",
        "@id": `${url}/#cauz`,
        name: site.name,
        url: `${url}/`,
        sameAs: site.socials.filter(link => link.href.startsWith("https://")).map(link => link.href)
      },
      {
        "@type": "WebPage",
        "@id": `${url}/#webpage`,
        url: `${url}/`,
        name: site.seo.title,
        description: site.seo.description,
        isPartOf: { "@id": `${url}/#website` },
        about: { "@id": `${url}/#cauz` },
        inLanguage: "en"
      }
    ]
  };
}
