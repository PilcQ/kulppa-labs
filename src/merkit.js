// GitHub-merkit (Achievements) profiilisivun HTML:stä. GitHubilla ei ole niille rajapintaa.

const purku = { amp: "&", quot: '"', "#39": "'", lt: "<", gt: ">" };
const pura = (s) => s.replace(/&(amp|quot|#39|lt|gt);/g, (_, m) => purku[m]);

/** Palauttaa merkit sivun järjestyksessä: { nimi, taso?, tiedosto, kuva }. Sama merkki on sivulla kahdesti (leveä ja kapea näyttö). */
export function lueMerkit(html) {
  const merkit = new Map();
  for (const [, linkki, sisus] of html.matchAll(/<a\b([^>]*\bachievement=[^>]*)>([\s\S]*?)<\/a>/g)) {
    const id = linkki.match(/\bachievement=([a-z0-9-]+)/)?.[1];
    const img = sisus.match(/<img\b[^>]*>/)?.[0];
    const nimi = img?.match(/\balt="Achievement: ([^"]+)"/)?.[1];
    const kuva = img?.match(/\bsrc="(https:\/\/github\.githubassets\.com\/[^"]+\.png)"/)?.[1];
    if (!id || !nimi || !kuva || merkit.has(id)) continue;
    const taso = sisus.replace(/<[^>]*>/g, " ").match(/\bx\d+\b/)?.[0];
    merkit.set(id, { nimi: pura(nimi), ...(taso && { taso }), tiedosto: `${id}.png`, kuva });
  }
  return [...merkit.values()];
}
