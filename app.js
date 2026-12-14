"use strict";

const STEAM_URL = "";

const D = window.CODEX;
const W = Object.fromEntries(D.weapons.map(w => [w.id, w]));
const I = Object.fromEntries(D.items.map(i => [i.id, i]));
const TAG = Object.fromEntries(D.tags.map(t => [t.id, t]));
const HERO = Object.fromEntries(D.heroes.map(h => [h.id, h]));
const ENEMY = Object.fromEntries(D.enemies.map(e => [e.id, e]));
const LEGEND = 4;
const BASE_HERO = "salvager";
const EVENT_ENEMIES = [];
const MAX_GUNS = 2;

const store = {
  get(k, d) { try { const v = localStorage.getItem("crackpot." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("crackpot." + k, JSON.stringify(v)); } catch { /* 저장 못 해도 화면은 그대로 */ } },
};
const state = {
  lang: store.get("lang", (navigator.language || "ko").startsWith("ko") ? "ko" : "en"),
  spoil: !D.public && store.get("spoil", false),
  q: "", tags: new Set(),
  scenes: {},
  build: store.get("build", []), hero: store.get("hero", ""),
};
const L = () => UI[state.lang];
const tx = v => v == null ? "" : typeof v === "string" ? v : (v[state.lang] || v.ko);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => Math.round(v * 100) / 100;
const $ = (s, root = document) => root.querySelector(s);
const tierColor = t => (D.tiers[t] || {}).color || "#ccc";
const byTier = (a, b) => a.tier - b.tier || tx(a.name).localeCompare(tx(b.name), state.lang);
const wide = window.matchMedia("(min-width: 1000px)");
const floorCode = f => f.number > 0 ? f.number + "F" : "B1";

let S = D;
function computeShown() {
  const all = state.spoil;
  const weapons = D.weapons.filter(x => all || x.tier < LEGEND).sort(byTier);
  const items = D.items.filter(x => all || x.tier < LEGEND).sort(byTier);
  const heroes = D.heroes.filter(h => all || h.id === BASE_HERO);
  const gear = new Set([...weapons, ...items].map(x => x.id));
  const heroIds = new Set(heroes.map(h => "hero:" + h.id));
  const ok = id => id.startsWith("hero:") ? heroIds.has(id) : gear.has(id);
  S = {
    weapons, items, heroes, gear,
    enemies: D.enemies.filter(e => all || !(e.secret || EVENT_ENEMIES.includes(e.id))),
    synergies: D.synergies.filter(s => ok(s.a) && ok(s.b)),
    floors: D.floors.filter(f => all || !f.secret),
    common: D.common.filter(c => all || !c.secret),
    npcs: all ? D.npcs : [], rooms: all ? D.rooms : [], vows: all ? D.vows : [],
  };
}
const pages = () => ["world", "bosses", "enemies", "weapons", "items", "synergies", "build", "heroes", ...(state.spoil ? ["npcs"] : [])];


function sprite(strip, scale, width = "", fps = 9) {
  if (!strip) return "";
  const size = width ? `width:${width};aspect-ratio:${strip.w}/${strip.h}` : `width:${strip.w * scale}px;height:${strip.h * scale}px`;
  return `<span class="spr" style="--n:${strip.n};--t:${num(strip.n / fps)}s;background-image:url(${strip.src});${size}"></span>`;
}
const pix = (src, size) => `<img class="px" src="${src}" alt="" width="${size}" height="${size}" loading="lazy">`;
const stars = n => `<span class="stars" role="img" aria-label="★${n}">${"★".repeat(n)}</span>`;

function piece(id) {
  if (id.startsWith("hero:")) {
    const h = HERO[id.slice(5)];
    return { name: tx(h.name), icon: h.icon, color: "var(--ember)", href: "#/heroes" };
  }
  const x = W[id] || I[id];
  return { name: tx(x.name), icon: x.icon, color: tierColor(x.tier), href: `#/${W[id] ? "weapons" : "items"}/${id}` };
}
function pieceHTML(id) {
  const p = piece(id);
  return `<a class="piece" href="${p.href}" style="--tier:${p.color}">${pix(p.icon, 48)}<span>${esc(p.name)}</span></a>`;
}
const slotLink = x => `<a class="slot" href="#/${W[x.id] ? "weapons" : "items"}/${x.id}" style="--tier:${tierColor(x.tier)}" title="${esc(tx(x.name))}" aria-label="${esc(tx(x.name))}">${pix(x.icon, 48)}</a>`;
const synsOf = id => S.synergies.filter(s => s.a === id || s.b === id);
const setsOf = tag => D.tag_sets.filter(s => s.tag === tag).sort((a, b) => a.need - b.need);
const setText = s => esc(tx(s.description).replace(/^\[[^\]]+\]\s*/, ""));
const featList = list => list.map(x => { const [t, d] = x[state.lang] || x.ko; return `<li><b>${esc(t)}</b> ${esc(d)}</li>`; }).join("");
const head = (title, sub, extra = "") => `<div class="head wrap"><h1>${esc(title)}</h1><p>${esc(sub)}</p>${extra}</div>`;


function home() {
  const u = L();
  const steam = STEAM_URL
    ? `<a class="btn main" href="${STEAM_URL}" target="_blank" rel="noopener">${esc(u.wishlist)}</a>`
    : `<a class="btn main" href="#/world" data-down>${esc(u.down)}</a>`;
  const gear = [...S.weapons, ...S.items];
  const wall = gear.map((x, i) => [(i * 7919) % gear.length, x]).sort((a, b) => a[0] - b[0]).slice(0, 72).map(([, x]) => slotLink(x)).join("");
  const floors = S.floors.filter(f => f.number > 0);
  return `
  <section class="hero">
    <video autoplay muted loop playsinline poster="img/ui/title_bg.png" aria-hidden="true" tabindex="-1">
      <source src="media/title_bg.webm" type="video/webm"><source src="media/title_bg.mp4" type="video/mp4"></video>
    <div class="hero-in">
      <h1 class="logo"><img src="img/ui/logo.png" alt="CRACKPOT" width="930" height="200"></h1>
      <p>${esc(u.lead)}</p>
      <div class="cta">${steam}<a class="btn" href="#/weapons">${esc(u.seeGear)}</a></div>
      ${STEAM_URL ? "" : `<p class="soon">${esc(u.soon)}</p>`}
    </div>
  </section>
  <div class="shaft" id="shaft">
    <nav class="lift" aria-label="${esc(u.world)}"><div>${floors.map(f => `<button type="button" data-lift="${f.number}" aria-label="${esc(tx(f.name))}">${f.number}</button>`).join("")}</div></nav>
    ${floors.map(floorScene).join("")}
  </div>
  <section class="band wrap">
    <div><h2>${esc(u.gearTitle(gear.length))}</h2><p>${esc(u.gearSub)}</p></div>
    <div class="wall">${wall}</div>
  </section>
  <section class="band lab"><div class="wrap">
    <div><h2>${esc(u.buildTitle)}</h2><p>${esc(u.buildSub)}</p><a class="btn main" href="#/build">${esc(u.buildGo)}</a></div>
    <div class="lab-ex">${S.synergies.filter((s, i) => i % 17 === 4).slice(0, 3).map(synHTML).join("")}</div></div>
  </section>`;
}

const bossesOf = f => D.bosses.filter(b => b.floor === f.number);
const viewOf = f => state.scenes[f.number] ?? -1;
function floorScene(f) {
  const bosses = bossesOf(f);
  return `<section class="level" id="level-${f.number}" data-level="${f.number}" style="--glow:${bosses[0].color}">
    <div class="scene" data-scene="${f.number}">${sceneHTML(f)}</div>
    <div class="level-in wrap">
      <span class="depth" aria-hidden="true">${floorCode(f)}</span>
      <h2>${esc(tx(f.name))}</h2>
      <p>${esc(tx(f.description))}</p>
      <ul class="plain">${featList(f.features.slice(0, 2))}</ul>
      <p data-go="${f.number}">${goLink(f)}</p>
    </div>
    <div class="views wrap" role="group" aria-label="${esc(tx(f.name))}">
      <button type="button" data-view="${f.number}:-1" aria-pressed="${viewOf(f) === -1}"><span>${esc(L().floorShot)}</span></button>
      ${bosses.map((b, i) => `<button type="button" data-view="${f.number}:${i}" aria-pressed="${viewOf(f) === i}">${pix(b.icon, 48)}<span>${esc(tx(b.name))}${stars(b.stars)}</span></button>`).join("")}
    </div></section>`;
}
function goLink(f) {
  const b = bossesOf(f)[viewOf(f)];
  return b ? `<a class="more" href="#/bosses/${b.id}">${esc(L().toBoss)}</a>` : `<a class="more" href="#/world/${f.number}">${esc(L().toFloor)}</a>`;
}
function sceneHTML(f) {
  const b = bossesOf(f)[viewOf(f)];
  if (!b) return `<img class="shot" src="${f.scene}" alt="" loading="lazy">`;
  return `<img class="shot room" src="${b.scene}" alt="" loading="lazy"><span class="standing">${bossSprite(b, "idle")}</span>`;
}
function bossSprite(b, anim) {
  const s = b.strips[anim] || b.strips.idle;
  const world = s.w * 64 * b.scale / b.strips.idle.w;
  return sprite(s, 0, num(world * 1.5 / 1194 * 100) + "cqw", anim === "idle" ? 8 : 11);
}


function worldPage() {
  const u = L();
  const floors = S.floors.map(f => {
    const bosses = bossesOf(f);
    const mobs = f.enemies.map(e => ENEMY[e]).filter(e => e && S.enemies.includes(e));
    return `<article class="storey" id="storey-${f.number}">
      ${f.scene ? `<img class="shot" src="${f.scene}" alt="" loading="lazy">` : ""}
      <div class="storey-in wrap">
        <header><span class="depth" aria-hidden="true">${floorCode(f)}</span><h2>${esc(tx(f.name))}</h2><p>${esc(tx(f.description))}</p></header>
        <div><h3>${esc(u.floorFeatures)}</h3><ul class="plain">${featList(f.features)}</ul>
          ${f.legend && S.gear.has(f.legend) ? `<h3>${esc(u.floorLegend)}</h3><div class="row">${pieceHTML(f.legend)}</div>` : ""}</div>
        <div>
          ${bosses.length ? `<h3>${esc(u.floorBosses)}</h3><div class="row">${bosses.map(b => `<a class="who" href="#/bosses/${b.id}">${pix(b.icon, 64)}<span>${esc(tx(b.name))}</span>${stars(b.stars)}</a>`).join("")}</div>` : ""}
          <h3>${esc(u.floorMobs)}</h3><div class="row">${mobs.map(e => `<a class="who" href="#/enemies">${pix(e.icon, 48)}<span>${esc(tx(e.name))}</span></a>`).join("")}</div>
        </div>
      </div></article>`;
  }).join("");
  const rift = [1, 2, 3].map(t => `<div class="rift" data-t="${t}"><h3>${esc(u.riftTier[t])} <small>${esc(u.riftNote[t])}</small></h3>
    <ul>${D.rift.filter(r => r.tier === t).map(r => `<li>${pix(r.icon, 32)}<div><b>${esc(tx(r.name))}</b><span>${esc(tx(r.description))}</span></div></li>`).join("")}</ul></div>`).join("");
  return head(u.world, u.worldSub) + `<div class="storeys">${floors}</div>
    <section class="block wrap"><h2>${esc(u.common)}</h2><ul class="plain cols">${featList(S.common)}</ul></section>
    <section class="block wrap"><h2>${esc(u.rift)}</h2><p class="sub">${esc(u.riftSub)}</p><div class="rifts">${rift}</div></section>
    <section class="block wrap"><h2>${esc(u.talismans)}</h2><p class="sub">${esc(u.talismansSub)}</p>
      <ul class="pairs">${D.talismans.map(t => `<li>${pix(t.icon, 64)}<div><b style="color:${t.color}">${esc(tx(t.name))}</b><span>${esc(tx(t.description))}</span></div></li>`).join("")}</ul></section>
    ${S.vows.length ? `<section class="block wrap"><h2>${esc(u.vow)}</h2><p class="sub">${esc(u.vowSub)}</p><ol class="vows">${S.vows.map(v => `<li>${esc(tx(v.text))}</li>`).join("")}</ol></section>` : ""}`;
}


function bossesPage(id) {
  const u = L();
  const b = D.bosses[Number(id)] || D.bosses[0];
  const f = D.floors.find(x => x.number === b.floor);
  const rail = D.floors.filter(x => x.number > 0).map(x => `<div><span>${floorCode(x)}</span>${bossesOf(x).map(y =>
    `<a href="#/bosses/${y.id}" aria-current="${y.id === b.id}" title="${esc(tx(y.name))}" aria-label="${esc(tx(y.name))}">${pix(y.icon, 48)}</a>`).join("")}</div>`).join("");
  return head(u.bosses, u.bossesSub) + `<nav class="rail wrap" aria-label="${esc(u.bosses)}">${rail}</nav>
  <section class="arena wrap" style="--glow:${b.color}">
    <div class="stage"><img class="shot room" src="${b.scene}" alt="${esc(tx(b.room))}"><span class="standing" id="actor">${bossSprite(b, "idle")}</span>
      <p class="plate">${floorCode(f)} ${esc(tx(f.name))}<b>${esc(tx(b.room))}</b></p></div>
    <div class="dossier">
      <h2>${esc(tx(b.name))}</h2>
      <p class="facts">${stars(b.stars)}<span>${esc(u.hp)} <b>${b.health}</b></span></p>
      ${b.trick ? `<div class="trick"><h3>${esc(u.trick)}</h3><p>${esc(tx(b.trick))}</p></div>` : ""}
      <h3>${esc(u.attacks)} <small>${esc(u.attacksHint)}</small></h3>
      <div class="moves">${b.moves.map((m, i) => `<button type="button" data-move="${b.id}:${i}" aria-pressed="false"><b>${esc(tx(m.name))}${m.signature ? `<em>${esc(u.signature)}</em>` : ""}</b><span>${esc(tx(m.description))}</span></button>`).join("")}</div>
    </div>
  </section>`;
}


function enemiesPage() {
  const u = L(), seen = new Set();
  const card = e => {
    const floors = S.floors.filter(f => f.enemies.includes(e.id)).map(floorCode);
    return `<article class="mob"><div class="pit">${sprite(e.walk, e.walk && e.walk.w < 40 ? 5 : 3) || pix(e.icon, 144)}</div><h3>${esc(tx(e.name))}</h3>
      <p>${esc(tx(e.description))}</p><p class="facts">${e.health ? `<span>${esc(u.hp)} <b>${num(e.health)}</b></span>` : ""}${floors.length ? `<span>${esc(u.alsoOn)} <b>${floors.join(" ")}</b></span>` : ""}</p></article>`;
  };
  const groups = S.floors.map(f => {
    const list = f.enemies.map(x => ENEMY[x]).filter(e => e && S.enemies.includes(e) && !seen.has(e.id));
    list.forEach(e => seen.add(e.id));
    return list.length ? `<section class="block wrap"><h2><span class="depth" aria-hidden="true">${floorCode(f)}</span> ${esc(tx(f.name))}</h2><div class="mobs">${list.map(card).join("")}</div></section>` : "";
  }).join("");
  const rest = S.enemies.filter(e => !seen.has(e.id));
  return head(u.enemies, u.enemiesSub) + groups + (rest.length ? `<section class="block wrap"><h2>${esc(u.roomTitle)}</h2><div class="mobs">${rest.map(card).join("")}</div></section>` : "");
}


function hay(x) {
  return [tx(x.name), tx(x.description), x.name.ko, x.name.en, x.id, ...x.tags.map(t => tx(TAG[t] && TAG[t].name))].join(" ").toLowerCase();
}
const matches = x => [...state.tags].every(t => x.tags.includes(t)) && (!state.q || hay(x).includes(state.q));

const filters = () => `<div class="filters"><input class="search" id="q" type="search" placeholder="${esc(L().search)}" aria-label="${esc(L().search)}" value="${esc(state.q)}">
  <div class="tagbar" role="group" aria-label="${esc(L().tagFilter)}">${D.tags.map(t => `<button type="button" data-tag="${t.id}" aria-pressed="${state.tags.has(t.id)}" style="--c:${t.color}">${pix(t.icon, 16)}${esc(tx(t.name))}</button>`).join("")}</div></div>`;
const emptyHTML = () => `<div class="empty"><b>${esc(L().noneTitle)}</b><p>${esc(L().none)}</p><button class="btn" type="button" data-clear>${esc(L().clear)}</button></div>`;

const shelves = (list, slot) => D.tiers.map((t, i) => {
  const row = list.filter(x => x.tier === i && matches(x));
  return row.length ? `<section class="shelf" style="--tier:${t.color}"><h3>${esc(tx(t.name))} <small>${esc(L().count(row.length))}</small></h3><div class="slots">${row.map(slot).join("")}</div></section>` : "";
}).join("");
const gearShelves = (kind, id) => shelves(S[kind], x =>
  `<a class="slot named" href="#/${kind}/${x.id}" data-gear="${x.id}" aria-current="${x.id === id}" style="--tier:${tierColor(x.tier)}">${pix(x.icon, 64)}<span>${esc(tx(x.name))}</span></a>`) || emptyHTML();
function gearPage(kind, id) {
  const u = L(), x = S[kind].find(g => g.id === id) || S[kind][0];
  return head(u[kind], u[kind + "Sub"]) + `<div class="cabinet wrap"><div>${filters()}<div id="shelves">${gearShelves(kind, wide.matches ? x.id : id)}</div></div>
    <aside class="paper" id="paper">${paper(kind, x)}</aside></div>`;
}

function paper(kind, x, close) {
  const u = L(), isW = kind === "weapons", syns = synsOf(x.id), stats = [];
  if (isW) {
    const add = (k, v) => stats.push(`<div><dt>${esc(u[k])}</dt><dd>${esc(v)}</dd></div>`);
    add("mode", u.mode_[x.mode] || x.mode);
    add("damage", num(x.damage));
    add("interval", u.sec(num(x.interval)));
    if (x.pellets > 1) add("pellets", u.shots(x.pellets));
    if (x.magazine > 0 && x.mode !== "place") { add("magazine", u.shots(x.magazine)); if (x.reload > 0) add("reload", u.sec(num(x.reload))); }
    if (x.pierce) add("pierce", u.times(x.pierce));
    if (x.bounces) add("bounces", u.times(x.bounces));
    if (x.homing) add("homing", u.yes);
    if (x.explode) add("explode", u.yes);
  }
  const partner = s => {
    const p = piece(s.a === x.id ? s.b : s.a);
    return `<li><a href="${p.href}" aria-label="${esc(p.name)}">${pix(p.icon, 40)}</a><div><b>${esc(tx(s.name))}</b><small>+ ${esc(p.name)}</small><span>${esc(tx(s.description))}</span></div></li>`;
  };
  const tagRow = t => {
    const first = setsOf(t)[0];
    return first ? `<li><a href="#/tags/${t}" aria-label="${esc(tx(TAG[t].name))}">${pix(TAG[t].icon, 40)}</a><div><b>${esc(tx(TAG[t].name))}</b><small>${esc(u.need(first.need))}</small><span>${setText(first)}</span></div></li>` : "";
  };
  return `${close ? `<button class="tool shut" type="button" data-shut>${esc(u.close)}</button>` : ""}
    <div class="paper-top" style="--tier:${tierColor(x.tier)}"><span class="frame">${pix(x.icon, 96)}</span>
      <div><h2>${esc(tx(x.name))}</h2><p class="kind">${esc(tx(D.tiers[x.tier].name))} ${esc(isW ? u.weapon : u.item)}${x.starter ? ", " + esc(u.starter) : ""}${x.stackable ? ", " + esc(u.stackable) : ""}</p></div></div>
    <p class="what">${esc(tx(x.description))}</p>
    ${stats.length ? `<dl>${stats.join("")}</dl>` : ""}
    <h3>${esc(u.partners)}</h3>${syns.length ? `<ul class="partners">${syns.map(partner).join("")}</ul>` : `<p>${esc(u.noSyn)}</p>`}
    ${x.tags.length ? `<h3>${esc(u.tagSet)}</h3><ul class="partners">${x.tags.map(tagRow).join("")}</ul>` : ""}
    <div class="acts">${x.starter ? "" : `<button type="button" class="ink" data-build="${x.id}">${esc(state.build.includes(x.id) ? u.inBuild : u.addBuild)}</button>`}<button type="button" class="ink line" data-copy="#/${kind}/${x.id}">${esc(u.copy)}</button></div>`;
}


function synHTML(s) {
  return `<div class="syn"><div class="pair">${pieceHTML(s.a)}<span class="plus" aria-hidden="true">+</span>${pieceHTML(s.b)}</div><div><b>${esc(tx(s.name))}</b><span>${esc(tx(s.description))}</span></div></div>`;
}
function synKind(s) {
  const k = id => id.startsWith("hero:") ? "h" : W[id] ? "w" : "i", a = k(s.a), b = k(s.b);
  if (a === "h" || b === "h") return "hero";
  if (/^(tesla|turret)_mk/.test(s.id)) return "upgrade";
  return a === b ? a + b : "wi";
}
function synMatches(s) {
  const gear = [s.a, s.b].map(id => W[id] || I[id]).filter(Boolean);
  if (![...state.tags].every(t => gear.some(g => g.tags.includes(t)))) return false;
  return !state.q || [tx(s.name), tx(s.description), ...[s.a, s.b].map(id => piece(id).name)].join(" ").toLowerCase().includes(state.q);
}
const tabs = on => `<nav class="tabs"><a href="#/synergies" aria-current="${on === "synergies" ? "page" : "false"}">${esc(L().synTab)}</a><a href="#/tags" aria-current="${on === "tags" ? "page" : "false"}">${esc(L().tagTab)}</a></nav>`;
const synList = () => ["wi", "ii", "ww", "upgrade", "hero"].map(k => {
  const u = L(), list = S.synergies.filter(s => synKind(s) === k && synMatches(s));
  return list.length ? `<section class="block"><h2>${esc(u["g_" + k][0])} <small>${esc(u.count(list.length))}</small></h2><p class="sub">${esc(u["g_" + k][1])}</p><div class="syns">${list.map(synHTML).join("")}</div></section>` : "";
}).join("") || emptyHTML();
const synergiesPage = () => head(L().synergies, L().synSub, tabs("synergies")) + `<div class="wrap">${filters()}<div id="shelves">${synList()}</div></div>`;

function tagsPage() {
  const u = L();
  return head(u.tags, u.tagsSub, tabs("tags")) + `<div class="wrap">${D.tags.map(t => {
    const ws = S.weapons.filter(w => w.tags.includes(t.id)), is = S.items.filter(i => i.tags.includes(t.id));
    return `<section class="tagset" id="tag-${t.id}" style="--c:${t.color}"><header>${pix(t.icon, 48)}<h2>${esc(tx(t.name))}</h2><small>${esc(u.members(ws.length, is.length))}</small></header>
      <ol>${setsOf(t.id).map(s => `<li><i>${s.need}</i><div><b>${esc(tx(s.name))}${s.power ? `<em>${esc(u.power)}</em>` : ""}</b><span>${setText(s)}</span></div></li>`).join("")}</ol>
      <div class="slots tight">${[...ws, ...is].map(slotLink).join("")}</div></section>`;
  }).join("")}</div>`;
}


const startGun = () => W[(HERO[state.hero] || HERO[BASE_HERO]).start_weapon];
const gunsFull = ids => ids.filter(x => W[x]).length >= MAX_GUNS;
function cleanBuild(ids) {
  const out = [];
  for (const id of ids) {
    if (S.gear.has(id) && !out.includes(id) && id !== startGun().id && !(W[id] && gunsFull(out))) out.push(id);
  }
  return out;
}
function toggleBuild(id) {
  if (state.build.includes(id)) state.build = state.build.filter(x => x !== id);
  else if (W[id] && gunsFull(state.build)) return false;
  else state.build = [...state.build, id];
  store.set("build", state.build);
  return true;
}
function buildPanel() {
  const u = L(), gun = startGun(), hero = state.hero || BASE_HERO;
  const have = new Set([gun.id, ...state.build, "hero:" + hero]);
  const lit = S.synergies.filter(s => have.has(s.a) && have.has(s.b));
  const near = S.synergies.filter(s => have.has(s.a) !== have.has(s.b)).map(s => have.has(s.a) ? [s, s.b, s.a] : [s, s.a, s.b]).filter(([, miss]) => !miss.startsWith("hero:"));
  const gear = [gun.id, ...state.build].map(id => W[id] || I[id]);
  const tags = D.tags.map(t => [t, gear.filter(g => g.tags.includes(t.id)).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  const guns = state.build.filter(id => W[id]), items = state.build.filter(id => I[id]);
  const cell = id => { const p = piece(id); return `<button type="button" class="slot" data-drop="${id}" title="${esc(p.name)}" aria-label="${esc(u.inBuild + ": " + p.name)}" style="--tier:${p.color}">${pix(p.icon, 48)}</button>`; };
  const meter = ([t, n]) => {
    const on = setsOf(t.id).filter(s => n >= s.need).pop();
    return `<li style="--c:${t.color}">${pix(t.icon, 16)}<b>${esc(tx(t.name))}</b><span class="pips" role="img" aria-label="${n}/5">${[1, 2, 3, 4, 5].map(i => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>${on ? `<span class="now">${setText(on)}</span>` : ""}</li>`;
  };
  const nearRow = ([s, miss, own]) => {
    const p = piece(miss);
    return `<li><button type="button" class="slot" data-add="${miss}" aria-label="${esc(u.addBuild + ": " + p.name)}" style="--tier:${p.color}">${pix(p.icon, 48)}</button><div><b>${esc(tx(s.name))}</b><small>${esc(piece(own).name)} + ${esc(p.name)}</small><span>${esc(tx(s.description))}</span></div></li>`;
  };
  return `<div class="bag"><h2>${esc(u.myBuild)}</h2>
      ${S.heroes.length > 1 ? `<select id="hero" aria-label="${esc(u.hero)}">${S.heroes.map(h => `<option value="${h.id}"${h.id === hero ? " selected" : ""}>${esc(tx(h.name))}</option>`).join("")}</select>` : ""}
      <h3>${esc(u.weapons)}</h3>
      <div class="slots tight"><span class="slot lock" title="${esc(tx(gun.name))}" style="--tier:${tierColor(gun.tier)}">${pix(gun.icon, 48)}</span>${guns.map(cell).join("")}${'<span class="slot hollow"></span>'.repeat(MAX_GUNS - guns.length)}</div>
      <h3>${esc(u.items)}</h3>
      <div class="slots tight">${items.map(cell).join("")}<span class="slot hollow"></span></div>
      ${state.build.length ? `<p class="acts"><button type="button" class="btn" data-copy="#/build/${state.build.join(",")}">${esc(u.copy)}</button><button type="button" class="btn" data-reset>${esc(u.reset)}</button></p>` : `<p class="sub">${esc(u.buildEmpty)}</p>`}
      <p class="warn" id="warn" role="status"></p></div>
    <div><h3>${esc(u.litSyn)}</h3>${lit.length ? `<ul class="lit">${lit.map(s => `<li><b>${esc(tx(s.name))}</b><span>${esc(tx(s.description))}</span></li>`).join("")}</ul>` : `<p class="sub">${esc(u.noLit)}</p>`}
      ${tags.length ? `<h3>${esc(u.tagProgress)}</h3><ul class="meter">${tags.map(meter).join("")}</ul>` : ""}</div>
    <div><h3>${esc(u.almost)} <small>${near.length ? esc(u.count(near.length)) : ""}</small></h3><ul class="near">${near.map(nearRow).join("")}</ul></div>`;
}
const buildShelves = () => ["weapons", "items"].map(k => {
  const body = shelves(S[k].filter(x => !x.starter), x =>
    `<button type="button" class="slot named" data-add="${x.id}" title="${esc(tx(x.description))}" aria-pressed="${state.build.includes(x.id)}" style="--tier:${tierColor(x.tier)}">${pix(x.icon, 64)}<span>${esc(tx(x.name))}</span></button>`);
  return body ? `<section class="block"><h2>${esc(L()[k])}</h2>${body}</section>` : "";
}).join("") || emptyHTML();
function buildPage(id) {
  if (id) state.build = decodeURIComponent(id).split(",");
  state.build = cleanBuild(state.build);
  store.set("build", state.build);
  const u = L();
  return head(u.build, u.buildPageSub) + `<div class="wrap"><div class="bench" id="bench">${buildPanel()}</div>${filters()}<div id="shelves">${buildShelves()}</div></div>`;
}


function heroesPage() {
  const u = L();
  return head(u.heroes, state.spoil ? u.heroesSub : u.heroesSubBase) + `<div class="wrap heroes">${S.heroes.map(h => {
    const w = W[h.start_weapon];
    return `<article class="hero-card"><div class="pit">${sprite(h.walk, 6)}</div><div><h2>${esc(tx(h.name))} <small>${esc(tx(h.title))}</small></h2>
      <p class="facts"><span>${esc(u.health)} <b>${num(h.health)}</b></span><span>${esc(u.startWeapon)} <a href="#/weapons/${w.id}"><b>${esc(tx(w.name))}</b></a></span></p>
      <h3>${esc(u.active)}: ${esc(tx(h.active))} <small>${esc(u.cooldown(num(h.cooldown)))}</small></h3><p>${esc(tx(h.active_desc))}</p>
      <h3>${esc(u.passive)}</h3><p>${esc(tx(h.passive))}</p>
      ${h.unlock ? `<h3>${esc(u.unlock)}</h3><p>${esc(tx(h.unlock))}</p>` : ""}
      <h3>${esc(u.challenges)} <small>${esc(u.challengesSub)}</small></h3><ul class="goals">${h.challenges.map(c => `<li><span>${esc(tx(c.text))}</span><b>${esc(tx(c.reward))}</b></li>`).join("")}</ul></div></article>`;
  }).join("")}</div>`;
}
function npcsPage() {
  const u = L();
  const npc = n => `<article class="mob"><div class="pit">${sprite(n.walk, n.walk.w > 24 ? 4 : 5, "", 5)}</div><h3>${esc(tx(n.name))}</h3><p>${esc(tx(n.description))}</p><p class="facts"><span><b>${esc(tx(n.where))}</b></span></p></article>`;
  return head(u.npcs, u.npcsSub) + `<section class="block wrap"><h2>${esc(u.npcTitle)}</h2><div class="mobs">${S.npcs.map(npc).join("")}</div></section>
    <section class="block wrap"><h2>${esc(u.roomTitle)}</h2><ul class="pairs">${S.rooms.map(r => `<li>${pix(r.icon, 64)}<div><b>${esc(tx(r.name))}</b><span>${esc(tx(r.description))}</span></div></li>`).join("")}</ul></section>`;
}


function finderResults(q) {
  if (!q) return "";
  const u = L(), hit = x => [tx(x.name), x.name.ko, x.name.en].join(" ").toLowerCase().includes(q);
  const rows = (list, kind, href, icon = x => x.icon) => list.filter(hit).map(x => `<a href="${href(x)}">${pix(icon(x), 40)}<b>${esc(tx(x.name))}</b><small>${esc(kind)}</small></a>`);
  const out = [
    ...rows(S.weapons, u.weapon, x => "#/weapons/" + x.id), ...rows(S.items, u.item, x => "#/items/" + x.id),
    ...rows(D.bosses, u.bosses, x => "#/bosses/" + x.id), ...rows(S.enemies, u.enemies, () => "#/enemies"), ...rows(S.heroes, u.hero, () => "#/heroes"),
    ...rows(S.synergies, u.synergies, s => piece(s.a.startsWith("hero:") ? s.b : s.a).href, s => piece(s.a).icon),
  ];
  return out.length ? out.slice(0, 30).join("") : `<p class="sub">${esc(u.findNone)}</p>`;
}
function openFinder() {
  const u = L();
  $("#finderbody").innerHTML = `<div class="find-top"><input class="search" id="fq" type="search" placeholder="${esc(u.findHint)}" aria-label="${esc(u.findHint)}"><button class="tool" type="button" data-shut>${esc(u.close)}</button></div><div class="found" id="found"></div>`;
  $("#finder").showModal();
  $("#fq").focus();
}


const PAGES = { "": home, world: worldPage, bosses: bossesPage, enemies: enemiesPage, weapons: id => gearPage("weapons", id), items: id => gearPage("items", id),
  synergies: synergiesPage, tags: tagsPage, build: buildPage, heroes: heroesPage, npcs: npcsPage };
const isGear = page => page === "weapons" || page === "items";
let now = null;
function parts() {
  const [, page = "", id = ""] = location.hash.replace(/^#/, "").split("/");
  return [PAGES[page] && (page !== "npcs" || state.spoil) ? page : "", id];
}

function route(redraw = false) {
  computeShown();
  const [page, id] = parts(), same = page === now;
  if (!same) { state.q = ""; state.tags.clear(); }
  if (same && !redraw && isGear(page)) selectGear(page, id);
  else {
    const y = same ? scrollY : 0;
    $("#view").innerHTML = PAGES[page](id);
    scrollTo(0, y);
    if (!same) {
      if (isGear(page) && id) { $('.slot[aria-current="true"]')?.scrollIntoView({ block: "center" }); if (!wide.matches) openSheet(page, id); }
      if (page === "world" && id) $("#storey-" + CSS.escape(id))?.scrollIntoView();
      if (page === "tags" && id) $("#tag-" + CSS.escape(id))?.scrollIntoView();
    }
    if (page === "") watchLevels();
  }
  now = page;
  document.querySelectorAll("#links a").forEach(a => a.setAttribute("aria-current", a.dataset.page === (page === "tags" ? "synergies" : page) ? "page" : "false"));
  document.title = (page ? L()[page] + " · " : "") + "CRACKPOT " + L().codex;
  closeMenu();
}
const gearById = (kind, id) => S.gear.has(id) ? (kind === "weapons" ? W : I)[id] : null;
function selectGear(kind, id) {
  const x = gearById(kind, id);
  if (!x) return;
  document.querySelectorAll("[data-gear]").forEach(a => a.setAttribute("aria-current", a.dataset.gear === id));
  $("#paper").innerHTML = paper(kind, x);
  $("#paper").scrollTop = 0;
  if (!wide.matches) openSheet(kind, id);
}
function openSheet(kind, id) {
  const x = gearById(kind, id), dlg = $("#sheet");
  if (!x) return;
  $("#sheetbody").innerHTML = paper(kind, x, true);
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function refreshShelves() {
  const [page, id] = parts();
  $("#shelves").innerHTML = page === "synergies" ? synList() : page === "build" ? buildShelves() : gearShelves(page, id);
  document.querySelectorAll("[data-tag]").forEach(b => b.setAttribute("aria-pressed", state.tags.has(b.dataset.tag)));
}
function refreshBuild() {
  $("#bench").innerHTML = buildPanel();
  document.querySelectorAll("#shelves [data-add]").forEach(b => b.setAttribute("aria-pressed", state.build.includes(b.dataset.add)));
  history.replaceState(null, "", "#/build" + (state.build.length ? "/" + state.build.join(",") : ""));
}

let watcher = null;
function watchLevels() {
  watcher?.disconnect();
  watcher = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) document.querySelectorAll("[data-lift]").forEach(b => b.setAttribute("aria-current", b.dataset.lift === e.target.dataset.level));
  }), { rootMargin: "-50% 0px -50% 0px" });
  document.querySelectorAll(".level").forEach(x => watcher.observe(x));
}

function chrome() {
  const u = L();
  document.documentElement.lang = state.lang;
  $("#links").innerHTML = pages().map(p => `<a href="#/${p}" data-page="${p}">${esc(u[p])}</a>`).join("");
  document.querySelectorAll("[data-ui]").forEach(el => { el.textContent = u[el.dataset.ui]; });
  $("#skip").textContent = u.skip;
  $("#find").textContent = u.find;
  $("#menu").textContent = u.menu;
  $("#lang").textContent = state.lang === "ko" ? "English" : "한국어";
  $("#spoil").hidden = !!D.public;
  $("#spoil").textContent = state.spoil ? u.spoilOn : u.spoilOff;
  $("#spoil").setAttribute("aria-pressed", state.spoil);
}
function closeMenu() { $("#links").classList.remove("open"); $("#menu").setAttribute("aria-expanded", "false"); }

const ACTIONS = {
  view(b) {
    const [n, i] = b.dataset.view.split(":").map(Number), f = D.floors.find(x => x.number === n);
    state.scenes[n] = i;
    $(`[data-scene="${n}"]`).innerHTML = sceneHTML(f);
    $(`[data-go="${n}"]`).innerHTML = goLink(f);
    press(b, true);
  },
  lift(b) { $("#level-" + b.dataset.lift).scrollIntoView({ behavior: "smooth" }); },
  down(b, e) { e.preventDefault(); $("#shaft").scrollIntoView({ behavior: "smooth" }); },
  move(b) {
    const [id, i] = b.dataset.move.split(":").map(Number), on = b.getAttribute("aria-pressed") !== "true";
    press(b, on);
    $("#actor").innerHTML = bossSprite(D.bosses[id], on ? D.bosses[id].moves[i].anim : "idle");
  },
  tag(b) { const k = b.dataset.tag; state.tags.has(k) ? state.tags.delete(k) : state.tags.add(k); refreshShelves(); },
  clear() { state.q = ""; state.tags.clear(); $("#q").value = ""; refreshShelves(); },
  add(b) {
    if (toggleBuild(b.dataset.add)) return refreshBuild();
    $("#warn").textContent = L().gunsFull;
    $("#bench").scrollIntoView({ behavior: "smooth", block: "nearest" });
  },
  drop(b) { toggleBuild(b.dataset.drop); refreshBuild(); },
  reset() { state.build = []; store.set("build", []); refreshBuild(); },
  build(b) {
    const ok = toggleBuild(b.dataset.build);
    b.textContent = !ok ? L().gunsFull : state.build.includes(b.dataset.build) ? L().inBuild : L().addBuild;
  },
  copy(b) { navigator.clipboard?.writeText(location.href.split("#")[0] + b.dataset.copy).then(() => { b.textContent = L().copied; }, () => {}); },
  shut(b) { b.closest("dialog").close(); },
};
const press = (b, on) => b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b && on));
document.addEventListener("click", e => {
  for (const name in ACTIONS) {
    const b = e.target.closest(`[data-${name}]`);
    if (b) { ACTIONS[name](b, e); return; }
  }
  if (e.target.tagName === "DIALOG") { e.target.close(); return; }
  const a = e.target.closest("dialog a[href]");
  if (a && (a.closest("#finder") || !/^#\/(weapons|items)\//.test(a.getAttribute("href")))) a.closest("dialog").close();
});
$("#sheet").addEventListener("close", () => { const [page, id] = parts(); if (id && isGear(page)) history.replaceState(null, "", "#/" + page); });
document.addEventListener("input", e => {
  if (e.target.id === "q") { state.q = e.target.value.trim().toLowerCase(); refreshShelves(); }
  if (e.target.id === "fq") $("#found").innerHTML = finderResults(e.target.value.trim().toLowerCase());
});
document.addEventListener("change", e => {
  if (e.target.id !== "hero") return;
  state.hero = e.target.value;
  store.set("hero", state.hero);
  state.build = cleanBuild(state.build);
  refreshBuild();
});
document.addEventListener("keydown", e => {
  if (e.key === "/" && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !$("dialog[open]")) { e.preventDefault(); openFinder(); }
  if (e.key === "Enter" && e.target.id === "fq") $("#found a")?.click();
});
$("#find").addEventListener("click", openFinder);
$("#menu").addEventListener("click", e => e.currentTarget.setAttribute("aria-expanded", $("#links").classList.toggle("open")));
$("#lang").addEventListener("click", () => { state.lang = state.lang === "ko" ? "en" : "ko"; store.set("lang", state.lang); chrome(); route(true); });
$("#spoil").addEventListener("click", () => { state.spoil = !state.spoil; store.set("spoil", state.spoil); if (!state.spoil) state.hero = ""; chrome(); route(true); });
window.addEventListener("hashchange", () => route());

chrome();
route();
