// Static profile cards (banner, results, AI pipeline, products, timeline).
// Edit the data below and re-run the workflow to regenerate.
import { writeFileSync, mkdirSync } from "node:fs";

const FONT = "'Segoe UI',Ubuntu,'Helvetica Neue',Sans-Serif";
const MONO = "Consolas,'Fira Code',Menlo,monospace";
const C = {
  bg: "#1a1b27", tile: "#24283b", line: "#3b4261", title: "#70a5fd", text: "#c0caf5",
  sub: "#9aa5ce", teal: "#38bdae", blue: "#7aa2f7", purple: "#bb9af7", green: "#9ece6a",
  orange: "#ff9e64", pink: "#f7768e", cyan: "#2ac3de", yellow: "#e0af68",
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const svg = (w, h, body, extraStyle) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
  "<style>" +
  ".h{font:600 20px " + FONT + ";fill:" + C.title + "}" +
  ".s{font:400 13px " + FONT + ";fill:" + C.sub + "}" +
  ".b{font:600 15px " + FONT + ";fill:" + C.text + "}" +
  ".t{font:400 12.5px " + FONT + ";fill:" + C.sub + "}" +
  ".chip{font:500 11px " + FONT + "}" +
  ".fade{animation:fade .8s ease-out both}" +
  "@keyframes fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
  (extraStyle || "") +
  "</style>" +
  '<rect x="0.5" y="0.5" rx="8" width="' + (w - 1) + '" height="' + (h - 1) + '" fill="' + C.bg + '"/>' +
  body + "</svg>";
const delay = (i, step) => ' style="animation-delay:' + (i * (step || 0.12)).toFixed(2) + 's"';
const chip = (x, y, label, color) => {
  const w = Math.round(label.length * 6.4 + 16);
  return {
    w,
    s:
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="20" rx="10" fill="' + color + '" fill-opacity="0.14" stroke="' + color + '" stroke-opacity="0.45"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + 14) + '" text-anchor="middle" class="chip" fill="' + color + '">' + esc(label) + "</text>",
  };
};
const chips = (x, y, labels, color) => {
  let cx = x, out = "";
  for (const l of labels) {
    const c = chip(cx, y, l, color);
    out += c.s;
    cx += c.w + 6;
  }
  return out;
};

mkdirSync("assets", { recursive: true });

// ---------- banner ----------
{
  const W = 1200, H = 300;
  const body =
    "<defs>" +
    '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2027"/><stop offset="0.5" stop-color="#203a43"/><stop offset="1" stop-color="#2c5364"/></linearGradient>' +
    '<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#fff" stroke-opacity="0.05"/></pattern>' +
    '<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#36bcf7" stop-opacity="0.45"/><stop offset="1" stop-color="#36bcf7" stop-opacity="0"/></radialGradient>' +
    "</defs>" +
    '<rect width="' + W + '" height="' + H + '" rx="18" fill="url(#bg)"/>' +
    '<rect width="' + W + '" height="' + H + '" rx="18" fill="url(#grid)"/>' +
    '<circle class="pulse" cx="1010" cy="150" r="170" fill="url(#glow)"/>' +
    '<g fill="none" stroke="#36bcf7" stroke-width="2">' +
    '<circle cx="1010" cy="150" r="70" stroke-opacity="0.5"/>' +
    '<circle class="spin" cx="1010" cy="150" r="110" stroke-opacity="0.3" stroke-dasharray="12 10"/>' +
    '<path class="flow" d="M940 150h-60M1080 150h60M1010 80V40M1010 220v40" stroke-opacity="0.6" stroke-dasharray="6 6"/>' +
    "</g>" +
    '<g fill="#36bcf7">' +
    ['880,150', '1140,150', '1010,40', '1010,260']
      .map((p, i) => '<circle class="node" cx="' + p.split(",")[0] + '" cy="' + p.split(",")[1] + '" r="6" style="animation-delay:' + (i * 0.4) + 's"/>')
      .join("") +
    "</g>" +
    '<text x="1010" y="162" text-anchor="middle" style="font:700 34px ' + FONT + '" fill="#fff">&lt;/&gt;</text>' +
    '<text x="70" y="120" style="font:700 52px ' + FONT + '" fill="#fff" class="fade">Md. Nazmul Hasan Sarkar</text>' +
    '<g class="fade"' + delay(2) + '><text x="72" y="170" style="font:400 24px ' + FONT + '" fill="#36bcf7">Lead Software Engineer · 15 years · Backend &amp; AI SaaS</text></g>' +
    '<g class="fade"' + delay(4) + '><text x="72" y="215" style="font:400 19px ' + MONO + '" fill="#cfe8f3">Node.js / TypeScript · Go · Python · AWS Serverless · Kubernetes</text></g>' +
    '<rect class="cursor" x="730" y="199" width="10" height="20" fill="#36bcf7"/>' +
    '<g class="fade"' + delay(6) + '><text x="72" y="255" style="font:400 17px ' + FONT + '" fill="#9fb8c4">Dhaka, Bangladesh · GMT+6 · Open to full-time, contract &amp; remote roles</text></g>';
  const style =
    ".pulse{animation:pulse 4s ease-in-out infinite;transform-origin:1010px 150px}" +
    "@keyframes pulse{0%,100%{opacity:.55;transform:scale(.92)}50%{opacity:1;transform:scale(1.05)}}" +
    ".spin{animation:spin 24s linear infinite;transform-origin:1010px 150px}" +
    "@keyframes spin{to{transform:rotate(360deg)}}" +
    ".flow{animation:flow 1.2s linear infinite}@keyframes flow{to{stroke-dashoffset:-24}}" +
    ".node{animation:node 1.6s ease-in-out infinite}@keyframes node{0%,100%{opacity:.4}50%{opacity:1}}" +
    ".cursor{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}";
  // banner draws its own rounded background, so skip the default card rect
  writeFileSync(
    "assets/banner.svg",
    svg(W, H, body, style).replace('<rect x="0.5" y="0.5" rx="8" width="1199" height="299" fill="' + C.bg + '"/>', ""),
  );
}

// ---------- key results ----------
{
  const W = 1000, H = 186, P = 25;
  const items = [
    ["40M", "users", "Telecom platform moved from monoliths to NestJS & Go microservices", C.blue],
    ["75%", "faster releases", "9 production apps containerised: hours, not days", C.green],
    ["~60%", "lower latency", "Query and index tuning on SaaS backends", C.cyan],
    ["Millions", "auth requests", "Go JWT service behind Nginx; BL-IAM with network login", C.purple],
  ];
  const gap = 14, tw = (W - P * 2 - gap * 3) / 4;
  const body = items
    .map(([big, unit, desc, color], i) => {
      const x = P + i * (tw + gap);
      const words = desc.split(" ");
      const lines = [""];
      for (const w of words) {
        if ((lines[lines.length - 1] + " " + w).trim().length > 34) lines.push(w);
        else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim();
      }
      return (
        '<g class="fade"' + delay(i) + ">" +
        '<rect x="' + x.toFixed(1) + '" y="' + P + '" width="' + tw.toFixed(1) + '" height="' + (H - P * 2) + '" rx="8" fill="' + C.tile + '"/>' +
        '<rect x="' + x.toFixed(1) + '" y="' + P + '" width="4" height="' + (H - P * 2) + '" rx="2" fill="' + color + '"/>' +
        '<text x="' + (x + 20).toFixed(1) + '" y="' + (P + 42) + '" style="font:700 30px ' + FONT + '" fill="' + color + '">' + esc(big) + "</text>" +
        '<text x="' + (x + 20).toFixed(1) + '" y="' + (P + 62) + '" class="b" style="font-size:13px">' + esc(unit) + "</text>" +
        lines.map((l, j) => '<text x="' + (x + 20).toFixed(1) + '" y="' + (P + 84 + j * 16) + '" class="t">' + esc(l) + "</text>").join("") +
        "</g>"
      );
    })
    .join("");
  writeFileSync("assets/results.svg", svg(W, H, body));
}

// ---------- AI pipeline ----------
{
  const W = 1000, H = 250, P = 25;
  const steps = [
    ["Input", "images · voice · text", C.cyan],
    ["Model routing", "best model per task", C.blue],
    ["Validation", "schema & rule checks", C.purple],
    ["Fallback", "deterministic path", C.orange],
    ["Human review", "where it matters", C.yellow],
    ["Production", "queued · cost-tracked", C.green],
  ];
  const gap = 22, bw = (W - P * 2 - gap * 5) / 6, y = 92, bh = 92;
  let body =
    '<text x="' + P + '" y="38" class="h">How I ship AI features</text>' +
    '<text x="' + P + '" y="60" class="s">LLMs via OpenRouter (Claude, GPT, Gemini, Flux, Veo) · vision · image generation · ranking pipelines</text>';
  steps.forEach(([name, desc, color], i) => {
    const x = P + i * (bw + gap);
    body +=
      '<g class="fade"' + delay(i, 0.15) + ">" +
      '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="' + bh + '" rx="10" fill="' + C.tile + '" stroke="' + color + '" stroke-opacity="0.55"/>' +
      '<circle cx="' + (x + 22).toFixed(1) + '" cy="' + (y + 24) + '" r="11" fill="' + color + '" fill-opacity="0.2"/>' +
      '<text x="' + (x + 22).toFixed(1) + '" y="' + (y + 28.5) + '" text-anchor="middle" style="font:700 12px ' + FONT + '" fill="' + color + '">' + (i + 1) + "</text>" +
      '<text x="' + (x + 14).toFixed(1) + '" y="' + (y + 58) + '" class="b" style="font-size:14px">' + esc(name) + "</text>" +
      '<text x="' + (x + 14).toFixed(1) + '" y="' + (y + 77) + '" class="t" style="font-size:11px">' + esc(desc) + "</text>" +
      "</g>";
    if (i < steps.length - 1) {
      const ax = x + bw + 3, ay = y + bh / 2;
      body +=
        '<path class="flow" d="M' + ax.toFixed(1) + " " + ay + "h" + (gap - 8) + '" stroke="' + C.line + '" stroke-width="2" stroke-dasharray="4 4"/>' +
        '<path d="M' + (ax + gap - 9).toFixed(1) + " " + (ay - 4) + "l5 4-5 4" + '" fill="none" stroke="' + C.sub + '" stroke-width="1.6"/>';
    }
  });
  body +=
    '<text x="' + P + '" y="' + (H - 26) + '" class="t">Learning: finishing the AI Engineering Bootcamp (Batch 10) at Ostad: Python, ML fundamentals and model-building.</text>';
  writeFileSync(
    "assets/ai-pipeline.svg",
    svg(W, H, body, ".flow{animation:flow 1s linear infinite}@keyframes flow{to{stroke-dashoffset:-16}}"),
  );
}

// ---------- products ----------
{
  const W = 1000, P = 25, gap = 14, cols = 3;
  const items = [
    ["Mavira", "AI content studio", "Picks the best model per task and checks every result; bKash, Nagad & card payments", ["Claude · GPT · Gemini", "Flux · Veo"], C.purple],
    ["RxDokan", "Pharmacy operations", "Type a medicine, see its exact shelf and box, mapped from shelf photos", ["Vision AI", "Multi-branch stock", "Flutter"], C.green],
    ["Sorboraho", "Bangla distributor ledger", "Slip photo or Bangla voice becomes ledger rows a person approves", ["Bangla voice", "OCR", "Offline Flutter"], C.orange],
    ["Burup", "AI-native work tracking", "Project management built around AI for software teams", ["AI-native", "SaaS"], C.cyan],
    ["TutsPaper", "AI EdTech platform", "Event-driven EdTech on AWS serverless, in active development", ["Lambda", "SQS", "DynamoDB"], C.yellow],
    ["AI Photoshoot · MyFitSize", "Shopify AI apps", "Product photos, recolors & video; AI size recommendation with fallbacks", ["Fastify", "Prisma", "OpenRouter"], C.blue],
  ];
  const tw = (W - P * 2 - gap * (cols - 1)) / cols, th = 150;
  const rows = Math.ceil(items.length / cols);
  const H = 70 + rows * (th + gap) - gap + P;
  let body =
    '<text x="' + P + '" y="38" class="h">Products I am building</text>' +
    '<text x="' + P + '" y="58" class="s">SaaS for local and international businesses, with web apps and Flutter mobile apps</text>';
  items.forEach(([name, tag, desc, tags, color], i) => {
    const x = P + (i % cols) * (tw + gap), y = 70 + Math.floor(i / cols) * (th + gap);
    const words = desc.split(" ");
    const lines = [""];
    for (const w of words) {
      if ((lines[lines.length - 1] + " " + w).trim().length > 44) lines.push(w);
      else lines[lines.length - 1] = (lines[lines.length - 1] + " " + w).trim();
    }
    body +=
      '<g class="fade"' + delay(i) + ">" +
      '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + tw.toFixed(1) + '" height="' + th + '" rx="10" fill="' + C.tile + '"/>' +
      '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + tw.toFixed(1) + '" height="4" rx="2" fill="' + color + '"/>' +
      '<text x="' + (x + 16).toFixed(1) + '" y="' + (y + 32) + '" class="b" style="font-size:16px">' + esc(name) + "</text>" +
      '<text x="' + (x + 16).toFixed(1) + '" y="' + (y + 51) + '" class="chip" style="font-size:12px" fill="' + color + '">' + esc(tag) + "</text>" +
      lines.slice(0, 2).map((l, j) => '<text x="' + (x + 16).toFixed(1) + '" y="' + (y + 76 + j * 17) + '" class="t">' + esc(l) + "</text>").join("") +
      chips(Math.round(x + 16), y + th - 34, tags, color) +
      "</g>";
  });
  writeFileSync("assets/products.svg", svg(W, H, body));
}

// ---------- experience timeline ----------
{
  const W = 1000, P = 25, rowH = 54;
  const items = [
    ["2026 – now", "Lead Software Engineer", "Red Circle Digital · remote", "AI Photoshoot & MyFitSize Shopify apps: multi-tenant, AI with fallbacks", C.green],
    ["2025 – 26", "Lead Software Engineer", "Mind Orbital · remote", "Hazira & Teamrail; Stripe + SSLCommerz; Kubernetes on DigitalOcean", C.cyan],
    ["2023 – 25", "Principal Engineer · Tech Lead", "Astha IT @ Banglalink", "40M users: microservices, BL-IAM, network login, Go JWT service", C.blue],
    ["2022 – 23", "Senior Full-Stack Engineer", "Apartments & Developments · Australia", "3 SaaS products under DevSuite; ~60% lower API latency", C.purple],
    ["2022", "Senior Full-Stack Engineer", "Bitstrapped · Canada", "Canpath analytics and data pipelines on GCP", C.purple],
    ["2021 – 22", "Senior Software Engineer", "Strativ AB", "Led 5 engineers on AllezPadel: NestJS, GraphQL, Socket.io", C.orange],
    ["2018 – 21", "Lead / Senior Software Engineer", "SELISE Digital Platforms", "MyCareerGate, JamAHook, AddExpert: Angular, Node.js, .NET", C.orange],
    ["2011 – 18", "Software Engineer", "ECHO Sourcing, ICT Euro & more", "PHP, Python/Django, Magento, OpenCart, A/B testing", C.yellow],
  ];
  const H = 80 + items.length * rowH + 10;
  const lx = P + 120;
  let body =
    '<text x="' + P + '" y="38" class="h">Experience</text>' +
    '<text x="' + P + '" y="58" class="s">15 years · 8+ years with international teams and clients</text>' +
    '<line x1="' + lx + '" y1="82" x2="' + lx + '" y2="' + (H - 30) + '" stroke="' + C.line + '" stroke-width="2"/>';
  items.forEach(([when, role, org, note, color], i) => {
    const y = 92 + i * rowH;
    body +=
      '<g class="fade"' + delay(i, 0.1) + ">" +
      '<text x="' + (lx - 18) + '" y="' + (y + 5) + '" text-anchor="end" class="chip" style="font-size:12px" fill="' + color + '">' + esc(when) + "</text>" +
      '<circle cx="' + lx + '" cy="' + y + '" r="7" fill="' + C.bg + '" stroke="' + color + '" stroke-width="2.5"/>' +
      (i === 0 ? '<circle class="live" cx="' + lx + '" cy="' + y + '" r="7" fill="' + color + '"/>' : "") +
      '<text x="' + (lx + 22) + '" y="' + (y + 5) + '" class="b">' + esc(role) + '<tspan class="s" dx="10">' + esc(org) + "</tspan></text>" +
      '<text x="' + (lx + 22) + '" y="' + (y + 25) + '" class="t">' + esc(note) + "</text>" +
      "</g>";
  });
  writeFileSync(
    "assets/timeline.svg",
    svg(W, H, body, ".live{animation:live 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes live{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}"),
  );
}

console.log("cards written");
