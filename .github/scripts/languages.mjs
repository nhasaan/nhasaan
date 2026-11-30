// Builds assets/languages.svg from ALL repos the token can read
// (owned, collaborator, organization member; public + private).
// Only aggregated language percentages are written: no repo names.
import { writeFileSync, mkdirSync } from "node:fs";

const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) throw new Error("GH_TOKEN is missing");

const IGNORED = new Set([
  "HTML", "CSS", "SCSS", "Less", "Shell", "Dockerfile", "Makefile",
  "Procfile", "Blade", "Jupyter Notebook", "Batchfile", "PowerShell",
]);
const LIMIT = 8;

const api = async (url) => {
  const res = await fetch(url, {
    headers: {
      Authorization: "Bearer " + TOKEN,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) throw new Error(res.status + " " + url);
  return res;
};

const repos = [];
for (let page = 1; ; page++) {
  const res = await api(
    "https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100&page=" + page,
  );
  const batch = await res.json();
  repos.push(...batch);
  if (batch.length < 100) break;
}

const totals = {};
let counted = 0;
for (const repo of repos) {
  if (repo.fork) continue;
  try {
    const langs = await (await api(repo.languages_url)).json();
    for (const [lang, bytes] of Object.entries(langs)) {
      if (IGNORED.has(lang)) continue;
      totals[lang] = (totals[lang] || 0) + bytes;
    }
    counted++;
  } catch {
    // repo not readable with this token (e.g. org blocks classic PATs): skip
  }
}

const sum = Object.values(totals).reduce((a, b) => a + b, 0);
if (!sum) throw new Error("No language data found");
const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
const top = sorted.slice(0, LIMIT).map(([n, b]) => [n, (b / sum) * 100]);
const rest = sorted.slice(LIMIT).reduce((a, [, b]) => a + b, 0);
if (rest) top.push(["Other", (rest / sum) * 100]);

const COLORS = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Go: "#00ADD8", Python: "#3572A5",
  PHP: "#4F5D95", Dart: "#00B4AB", Vue: "#41b883", "C#": "#178600", Java: "#b07219",
  Svelte: "#ff3e00", Astro: "#ff5a03", Kotlin: "#A97BFF", Swift: "#F05138",
  Rust: "#dea584", Ruby: "#701516", HCL: "#844FBA", Other: "#8b949e",
};
const color = (n, i) => COLORS[n] || ["#7aa2f7", "#bb9af7", "#9ece6a", "#e0af68", "#f7768e", "#2ac3de"][i % 6];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const W = 495, PAD = 25, BAR_W = W - PAD * 2;
const rows = Math.ceil(top.length / 2);
const H = Math.max(240, 110 + rows * 26);
let x = PAD;
const bar = top.map(([n, p], i) => {
  const w = (p / 100) * BAR_W;
  const r = '<rect x="' + x.toFixed(2) + '" y="62" width="' + w.toFixed(2) + '" height="8" fill="' + color(n, i) + '"/>';
  x += w;
  return r;
}).join("");
const items = top.map(([n, p], i) => {
  const col = i < rows ? 0 : 1, row = i < rows ? i : i - rows;
  const ix = PAD + col * (BAR_W / 2), iy = 100 + row * 26;
  return '<circle cx="' + (ix + 5) + '" cy="' + (iy - 4) + '" r="5" fill="' + color(n, i) + '"/>' +
    '<text x="' + (ix + 16) + '" y="' + iy + '" class="t">' + esc(n) + " " + p.toFixed(1) + "%</text>";
}).join("");

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
  "<style>.h{font:600 18px 'Segoe UI',Ubuntu,Sans-Serif;fill:#70a5fd}.s{font:400 12px 'Segoe UI',Ubuntu,Sans-Serif;fill:#9aa5ce}.t{font:400 13px 'Segoe UI',Ubuntu,Sans-Serif;fill:#38bdae}</style>" +
  '<rect x="0.5" y="0.5" rx="6" width="' + (W - 1) + '" height="' + (H - 1) + '" fill="#1a1b27"/>' +
  '<text x="' + PAD + '" y="34" class="h">Languages across all repositories</text>' +
  '<text x="' + PAD + '" y="52" class="s">' + counted + " repositories · public, private &amp; organization · by code size</text>" +
  '<clipPath id="c"><rect x="' + PAD + '" y="62" width="' + BAR_W + '" height="8" rx="4"/></clipPath>' +
  '<g clip-path="url(#c)">' + bar + "</g>" + items + "</svg>";

mkdirSync("assets", { recursive: true });
writeFileSync("assets/languages.svg", svg);
console.log("Counted " + counted + " repositories, " + sorted.length + " languages");
