// Builds assets/overview.svg and assets/activity.svg from the token owner's
// full GitHub activity (public, private and organization). Totals only, no repo names.
import { writeFileSync, mkdirSync } from "node:fs";

const TOKEN = process.env.GH_TOKEN;
if (!TOKEN) throw new Error("GH_TOKEN is missing");

const gql = async (query, variables) => {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: variables || {} }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
};

const base = await gql(
  "query { viewer { createdAt " +
    "repositories(ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER], isFork: false) { totalCount } " +
    "pullRequests { totalCount } } }",
);
const viewer = base.viewer;
let repoCount = 0;
for (let page = 1; ; page++) {
  const res = await fetch(
    "https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100&page=" + page,
    { headers: { Authorization: "Bearer " + TOKEN, Accept: "application/vnd.github+json" } },
  );
  const batch = await res.json();
  repoCount += batch.filter((r) => !r.fork).length;
  if (batch.length < 100) break;
}
const created = new Date(viewer.createdAt);
const now = new Date();

const YEAR_Q =
  "query($from: DateTime!, $to: DateTime!) { viewer { contributionsCollection(from: $from, to: $to) { " +
  "totalCommitContributions " +
  "contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }";

const years = [];
const days = [];
let commits = 0;
for (let y = created.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
  const from = new Date(Math.max(created.getTime(), Date.UTC(y, 0, 1)));
  const to = new Date(Math.min(now.getTime(), Date.UTC(y, 11, 31, 23, 59, 59)));
  const c = (await gql(YEAR_Q, { from: from.toISOString(), to: to.toISOString() })).viewer.contributionsCollection;
  commits += c.totalCommitContributions;
  years.push([String(y), c.contributionCalendar.totalContributions]);
  for (const w of c.contributionCalendar.weeks) for (const d of w.contributionDays) days.push(d);
}

days.sort((a, b) => (a.date < b.date ? -1 : 1));
const seen = new Set();
const uniq = days.filter((d) => (seen.has(d.date) ? false : (seen.add(d.date), true)));
let longest = 0, run = 0;
for (const d of uniq) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}
const contributions = years.reduce((a, [, v]) => a + v, 0);

// last 12 months
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const months = [];
for (let i = 11; i >= 0; i--) {
  const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
  const key = dt.toISOString().slice(0, 7);
  const total = uniq.filter((d) => d.date.startsWith(key)).reduce((a, d) => a + d.contributionCount, 0);
  months.push([MONTHS[dt.getUTCMonth()], total]);
}
const lastYearTotal = months.reduce((a, [, v]) => a + v, 0);

// ---------- rendering ----------
const fmt = (n) => (n >= 10000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : n.toLocaleString("en-US"));
const STYLE =
  "<style>" +
  ".h{font:600 18px 'Segoe UI',Ubuntu,Sans-Serif;fill:#70a5fd}" +
  ".s{font:400 12px 'Segoe UI',Ubuntu,Sans-Serif;fill:#9aa5ce}" +
  ".k{font:700 26px 'Segoe UI',Ubuntu,Sans-Serif;fill:#c0caf5}" +
  ".kl{font:400 12px 'Segoe UI',Ubuntu,Sans-Serif;fill:#38bdae}" +
  ".v{font:600 11px 'Segoe UI',Ubuntu,Sans-Serif;fill:#c0caf5}" +
  ".l{font:400 11px 'Segoe UI',Ubuntu,Sans-Serif;fill:#9aa5ce}" +
  ".bar{transform-box:fill-box;transform-origin:50% 100%;animation:grow .9s cubic-bezier(.2,.8,.2,1) both}" +
  "@keyframes grow{from{transform:scaleY(0)}}" +
  ".lbl{animation:fadein .6s ease-out both}@keyframes fadein{from{opacity:0}}" +
  "</style>";
const card = (w, h) => '<rect x="0.5" y="0.5" rx="6" width="' + (w - 1) + '" height="' + (h - 1) + '" fill="#1a1b27"/>';

const bars = (data, x0, y0, w, h, color) => {
  const max = Math.max(1, ...data.map((d) => d[1]));
  const slot = w / data.length;
  const bw = Math.min(slot * 0.62, 56);
  return data
    .map(([label, v], i) => {
      const bh = Math.max(2, (v / max) * (h - 34));
      const x = x0 + i * slot + (slot - bw) / 2;
      const y = y0 + h - 18 - bh;
      const cx = (x + bw / 2).toFixed(1);
      return (
        '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="3" fill="' + color + '" class="bar" style="animation-delay:' + (i * 0.07).toFixed(2) + 's"/>' +
        '<text x="' + cx + '" y="' + (y - 5).toFixed(1) + '" class="v lbl" text-anchor="middle" style="animation-delay:' + (0.5 + i * 0.07).toFixed(2) + 's">' + (v ? fmt(v) : "") + "</text>" +
        '<text x="' + cx + '" y="' + (y0 + h - 2) + '" class="l" text-anchor="middle">' + label + "</text>"
      );
    })
    .join("");
};

// overview.svg
{
  const W = 1000, H = 360, P = 25;
  const kpis = [
    ["Repositories", repoCount],
    ["Commits", commits],
    ["Pull requests", viewer.pullRequests.totalCount],
    ["Contributions", contributions],
    ["Longest streak", longest + (longest === 1 ? " day" : " days")],
  ];
  const tw = (W - P * 2 - 4 * 14) / 5;
  const tiles = kpis
    .map(([label, v], i) => {
      const x = P + i * (tw + 14);
      return (
        '<rect x="' + x.toFixed(1) + '" y="64" width="' + tw.toFixed(1) + '" height="78" rx="6" fill="#24283b"/>' +
        '<text x="' + (x + 16).toFixed(1) + '" y="102" class="k">' + (typeof v === "number" ? fmt(v) : v) + "</text>" +
        '<text x="' + (x + 16).toFixed(1) + '" y="126" class="kl">' + label + "</text>"
      );
    })
    .join("");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
    STYLE + card(W, H) +
    '<text x="' + P + '" y="34" class="h">GitHub activity across all repositories</text>' +
    '<text x="' + P + '" y="52" class="s">Public, private &amp; organization · since ' + created.getUTCFullYear() + "</text>" +
    tiles +
    '<text x="' + P + '" y="176" class="s">Contributions per year · last 6 years</text>' +
    bars(years.slice(-6), P, 186, W - P * 2, 160, "#7aa2f7") +
    "</svg>";
  mkdirSync("assets", { recursive: true });
  writeFileSync("assets/overview.svg", svg);
}

// activity.svg (same size as languages.svg)
{
  const W = 495, H = 240, P = 25;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
    STYLE + card(W, H) +
    '<text x="' + P + '" y="34" class="h">Last 12 months</text>' +
    '<text x="' + P + '" y="52" class="s">' + fmt(lastYearTotal) + " contributions · public, private &amp; organization</text>" +
    bars(months, P, 64, W - P * 2, 166, "#bb9af7") +
    "</svg>";
  writeFileSync("assets/activity.svg", svg);
}

console.log("repos=" + repoCount + " commits=" + commits + " contributions=" + contributions + " longest=" + longest);
