// Extrai da GlassKit (MIT, © Jungherz GmbH) somente os componentes usados na loja.
// A biblioteca completa tem ~273 KB minificada; o site usa navegação, botões,
// cartão, selo, botão circular e overlay. Rode `npm run glass` após atualizar o pacote.
import { readFileSync, writeFileSync } from "node:fs";
import postcss from "postcss";

const USED = ["glass-tab-bar", "glass-btn", "glass-card", "glass-badge", "glass-pill", "glass-modal-overlay"];
const SKIP = /slotted|:host|--(vertical|interactive|media|auto-x|accessory-left|sidebar|rail|left|right|top|docked|labels|danger|warning|error|success|tone|secondary|sm|lg|nested|dot)\b|__(accessory|badge|place|before|after|brand|footer|header)|droplet|is-dragging|glass-modal__|data-gl-|glass-chip|glass-(sheet|modal|list|segmented|popover|toast|split|bg|dialog)(?!-overlay)/;
const pkg = "node_modules/@jungherz-de/glasskit";
const { version } = JSON.parse(readFileSync(`${pkg}/package.json`, "utf8"));
const root = postcss.parse(readFileSync(`${pkg}/glasskit.css`, "utf8"));

const isToken = (s) => /^(:root|\[data-theme="dark"\])$/.test(s.trim());
const isUsed = (s) => USED.some((c) => s.includes(`.${c}`)) && !SKIP.test(s);

root.walkComments((c) => c.remove());
root.walkRules((rule) => {
  if (rule.parent.type === "atrule" && /keyframes/.test(rule.parent.name)) return;
  const inMedia = rule.parent.type === "atrule";
  const keep = rule.selectors.filter((s) => (isToken(s) && !inMedia) || isUsed(s));
  if (!keep.length) rule.remove();
  else rule.selectors = keep.map((s) => (isToken(s) ? ":root" : s)).filter((s, i, a) => a.indexOf(s) === i);
});
root.walkAtRules((at) => {
  if (at.name === "media" && /print/.test(at.params)) at.remove();
});

// Remove tokens e keyframes que nenhuma regra mantida consulta (até estabilizar).
for (let changed = true; changed; ) {
  changed = false;
  const css = root.toString();
  const refs = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  root.walkDecls(/^--/, (d) => {
    if (!refs.has(d.prop)) { d.remove(); changed = true; }
  });
  root.walkAtRules("keyframes", (k) => {
    if (!new RegExp(`animation[^;]*${k.params}`).test(css)) { k.remove(); changed = true; }
  });
  root.walk((n) => {
    if ((n.type === "rule" || n.type === "atrule") && n.nodes && n.nodes.length === 0) { n.remove(); changed = true; }
  });
}

// O minificador do Next guarda só a última das duas formas quando são iguais:
// a versão sem prefixo precisa vir depois, senão o desfoque some fora do Safari antigo.
root.walkDecls("-webkit-backdrop-filter", (d) => {
  const standard = d.parent.nodes.find((n) => n.prop === "backdrop-filter");
  if (standard) d.after(standard.remove());
});

const banner = `/* GlassKit v${version} — subconjunto gerado por scripts/build-glasskit.mjs. Não edite.\n   MIT License © 2026 Jungherz GmbH — licença completa em licenses/GlassKit-LICENSE.txt */\n`;
writeFileSync("src/styles/glasskit.subset.css", banner + root.toString().replace(/\n\s*\n+/g, "\n"));
console.log(`GlassKit ${version}: ${(root.toString().length / 1024).toFixed(1)} KB`);
