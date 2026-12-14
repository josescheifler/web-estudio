import { staticFile, delayRender, continueRender } from "remotion";
const FONTS: [string, string, string, string][] = [
  ["Fraunces", "fraunces-latin-300-normal.woff2", "300", "normal"],
  ["Fraunces", "fraunces-latin-300-italic.woff2", "300", "italic"],
  ["Inter", "inter-latin-400-normal.woff2", "400", "normal"],
  ["Inter", "inter-latin-500-normal.woff2", "500", "normal"],
  ["Inter", "inter-latin-600-normal.woff2", "600", "normal"],
];
const w = window as unknown as { __fontsLoading?: boolean };
if (!w.__fontsLoading) {
  w.__fontsLoading = true;
  const h = delayRender("fonts", { timeoutInMilliseconds: 60000, retries: 2 });
  Promise.all(FONTS.map(([f, file, wt, st]) => new FontFace(f, `url(${staticFile(file)})`, { weight: wt, style: st }).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
export const SERIF = "Fraunces";
export const SANS = "Inter";
