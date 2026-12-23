// Kotoba Tower （ことばタワー）
// A 4-choice game whose rules come from embeddings: for each prompt, the
// correct choice is the one whose Pollinations embedding is closest in
// meaning (highest cosine similarity). As you climb, the distractors are
// chosen to be semantically closer to the answer, so it gets harder.
// Every correct answer grows the tower: ground -> sky -> clouds ->
// stratosphere -> space (100 km). One wrong answer and it's all over:
// the whole tower spectacularly collapses, harder the higher you climbed.
//
// Players sign in with Pollinations Pay (<polli-connect>) and pay from
// their own balance. The default model is not paid-only, so the complete
// default experience runs on quest credit. Without sign-in, a local demo
// embedding (character n-grams + curated tags + synonyms) keeps the game
// playable offline.
"use strict";

const EMBEDDINGS_URL = "https://gen.pollinations.ai/v1/embeddings";
const EMBEDDING_MODEL = "openai/text-embedding-3-small"; // paid_only: false
const EMBEDDING_DIMENSIONS = 512;
const SPACE_ALTITUDE_M = 100000; // 100 km = edge of space

let apiKey = null;
const embeddingCache = new Map();

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function foldKana(s) {
  return String(s)
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/ー/g, "あ");
}
const normalize = (s) => foldKana(s).replace(/[\s。、・!?！？]/g, "");

// ---- Demo embeddings (offline fallback) ----
const SYNONYM_GROUPS = [
  ["失敗", "ミス", "しくじる", "間違い", "転ぶ", "落ちる", "へま", "過ち", "油断", "名人", "達人", "上手い人", "プロ"],
  ["忍耐", "我慢", "辛抱", "あきらめない", "諦めない", "粘る", "耐える", "継続", "続ける", "努力", "頑張る", "がんばる", "三年"],
  ["復活", "立ち上がる", "再起", "根性", "逆転", "挽回", "絶望", "ピンチ", "起死回生", "不屈"],
  ["実利", "食べ物", "団子", "現実", "お腹", "美味しい", "得", "利益", "効率", "同時", "一石", "二つ得"],
  ["狭い", "無知", "視野", "世界を知らない", "井戸", "蛙", "かえる", "狭い世界"],
  ["出会い", "縁", "一度きり", "大切", "一期", "会う", "巡り合い"],
  ["歴史", "学習", "学ぶ", "知識", "昔", "新しい", "勉強", "温故"],
  ["責任", "報い", "自業", "自分のせい", "結果", "因果"],
  ["機会", "チャンス", "好機", "珍しい", "めったにない", "絶好"],
  ["喧嘩", "けんか", "仲直り", "争い", "関係", "仲良く"],
  ["無駄", "価値", "猫", "ねこ", "お金", "小判", "もったいない"],
  ["安全", "遠回り", "慎重", "急ぐ", "焦る", "ゆっくり", "回り道"],
  ["近く", "身近", "盲点", "気づかない", "灯台", "足元", "そば"],
  ["心", "通じる", "言葉なし", "理解", "以心", "伝わる", "気持ち"],
  ["迷う", "霧", "分からない", "わからない", "混乱", "手がかり", "方針"],
  ["欲張り", "欲張る", "集中", "二兎", "どちらも", "両方欲しい"],
  ["後悔", "取り返し", "過去", "覆水", "戻らない"],
  ["静か", "澄む", "落ち着く", "明鏡", "止水", "穏やか"],
  ["速い", "瞬間", "雷", "素早い", "電光", "石火", "一瞬"],
  ["笑い", "幸せ", "福", "明るい", "門", "笑う"],
  ["雨", "ざあざあ", "大雨", "屋根", "強い雨", "水の音"],
  ["星", "きらきら", "光る", "輝く", "夜空", "光"],
  ["心臓", "どきどき", "緊張", "不安", "鼓動", "高鳴る"],
  ["柔らかい", "ふかふか", "布団", "眠い", "温かい", "もふもふ", "ふわふわ"],
  ["空腹", "ぐうぐう", "お腹が空く", "腹ペコ", "食べたい", "お腹の音"],
  ["雪", "さくさく", "足音", "冬", "雪道", "踏む"],
  ["くすくす", "笑う", "こらえる", "楽しい", "にこにこ"],
  ["風", "さらさら", "葉", "揺れる", "木の葉", "そよ風"],
  ["しとしと", "小雨", "湿る", "静かな雨"],
  ["雷", "ごろごろ", "嵐", "雷鳴"],
  ["跳ねる", "ぴょんぴょん", "犬", "嬉しい", "元気"],
  ["熱い", "ふうふう", "お茶", "吹く", "飲む"],
  ["重い", "えっちらおっちら", "運ぶ", "荷物", "大変"],
  ["川", "ざぶざぶ", "流れる", "水音"],
  ["自然", "島", "大地", "空", "海", "山"],
  ["希望", "未来", "想像", "夢", "現実", "目標", "願い"],
  ["家族", "大人", "成長", "子供", "老人", "人生", "親"],
  ["温泉", "蒸気", "湯気", "火", "水", "料理"],
  ["現在", "今", "今日", "過去", "時間", "瞬間"],
  ["感動", "感情", "涙", "喜び", "悲しみ"],
  ["町", "郊外", "生活", "都会", "田舎", "故郷"],
  ["経験", "学び", "知恵", "判断"],
  ["夕方", "昼", "夜", "黄昏", "太陽", "朝"],
  ["季節", "春", "秋", "夏", "冬", "花", "紅葉"],
  ["物語", "本", "映画", "読書", "登場人物"],
  ["虹", "雲", "天気"]
];

const DEMO_DIMS = 256;
function demoVocab() {
  const g = typeof window !== "undefined" ? window : globalThis;
  if (g.__demoVocab) return g.__demoVocab;
  const vocab = new Set();
  const data = g.GAME_DATA;
  if (data) {
    data.detective.forEach((d) => { d.tags.forEach((t) => vocab.add(t)); vocab.add(d.text); vocab.add(d.reading); });
    data.onomatopoeia.forEach((d) => { d.tags.forEach((t) => vocab.add(t)); vocab.add(d.answer); });
    data.bridge.forEach((d) => { (d.keywords || []).forEach((t) => vocab.add(t)); vocab.add(d.a); vocab.add(d.b); vocab.add(d.answer); });
  }
  g.__demoVocab = [...vocab];
  return g.__demoVocab;
}

function demoEmbedding(text) {
  const v = new Array(DEMO_DIMS).fill(0);
  const t = normalize(text);
  const add = (key, weight) => {
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    v[Math.abs(h) % DEMO_DIMS] += weight;
  };
  for (let i = 0; i < t.length; i++) {
    add(t[i], 0.3);
    if (i + 1 < t.length) add(t.slice(i, i + 2), 0.8);
    if (i + 2 < t.length) add(t.slice(i, i + 3), 0.6);
  }
  for (const word of demoVocab()) {
    if (word.length >= 2 && t.includes(normalize(word))) add("kw:" + word, 6.0);
  }
  for (const group of SYNONYM_GROUPS) {
    if (group.some((w) => t.includes(normalize(w)))) {
      add("syn:" + group[0], 7.0);
      group.forEach((w) => add("kw:" + w, 2.0));
    }
  }
  return v;
}
const demoSimilarity = (a, b) => cosine(demoEmbedding(a), demoEmbedding(b));

// ---- Live embeddings via Pollinations ----
async function fetchEmbeddings(texts) {
  const missing = [...new Set(texts.filter((t) => !embeddingCache.has(t)))];
  for (let i = 0; i < missing.length; i += 32) {
    const batch = missing.slice(i, i + 32);
    const res = await fetch(EMBEDDINGS_URL, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: EMBEDDING_MODEL, input: batch, dimensions: EMBEDDING_DIMENSIONS })
    });
    if (!res.ok) throw new Error(`Embeddings API error: ${res.status}`);
    const json = await res.json();
    const rows = [...json.data].sort((x, y) => x.index - y.index);
    rows.forEach((row, j) => embeddingCache.set(batch[j], row.embedding));
  }
  return texts.map((t) => embeddingCache.get(t));
}

async function embed(texts) {
  if (apiKey) {
    try { return await fetchEmbeddings(texts); }
    catch (e) { console.warn("Live embeddings failed, falling back to demo:", e); }
  }
  return texts.map(demoEmbedding);
}

// ---- Question pool ----
// Each item: prompt shown to the player, the intended answer, and the
// candidate pool the 3 distractors are drawn from. The correct choice is
// always the candidate closest to the prompt by embedding similarity;
// distractors are selected so the answer wins by a level-dependent margin.
function questionPool(data) {
  const items = [];
  // Candidates carry a richer embedding text (meaning/tags) than the
  // displayed label, so semantic closeness is measurable in both modes.
  const detectivePool = data.detective.map((d) => ({ text: d.text, embed: `${d.text}。${d.reading}。${d.tags.join("、")}` }));
  data.detective.forEach((d) => items.push({
    type: "detective", label: `${d.category}当て`,
    prompt: `意味：「${d.meaning}」`,
    promptForEmbedding: `${d.meaning}。${d.tags.join("、")}`,
    answer: d.text, answerNote: `「${d.text}」（${d.reading}）`,
    candidates: detectivePool, hint: `キーワード：${d.tags.join("・")}`
  }));
  const onoPool = data.onomatopoeia.map((d) => ({ text: d.answer, embed: `${d.answer}。${d.tags.join("、")}` }));
  data.onomatopoeia.forEach((d) => items.push({
    type: "onomatopoeia", label: "オノマトペ当て",
    prompt: `場面：${d.scene}`,
    promptForEmbedding: `${d.scene}。${d.tags.join("、")}`,
    answer: d.answer, answerNote: `「${d.answer}」`,
    candidates: onoPool, hint: `キーワード：${d.tags.join("・")}`
  }));
  const bridgePool = [...new Set(data.bridge.flatMap((d) => [d.answer, ...(d.keywords || [])]))]
    .map((w) => ({ text: w, embed: w }));
  data.bridge.forEach((d) => items.push({
    type: "bridge", label: "意味の橋",
    prompt: `「${d.a}」と「${d.b}」の橋になる言葉は？`,
    promptForEmbedding: `${d.a}と${d.b}。${d.hint}。${(d.keywords || []).join("、")}`,
    answer: d.answer, answerNote: `「${d.answer}」`,
    candidates: bridgePool, hint: d.hint
  }));
  return items;
}

// Difficulty: level rises every 3 correct answers. Distractors are chosen
// by their embedding closeness TO THE ANSWER: early levels use far-away
// choices (easy), later levels use semantically close, confusing choices.
const levelFor = (correctCount) => Math.floor(correctCount / 3) + 1;
const desiredCloseness = (level) => Math.min(0.5, 0.02 + (level - 1) * 0.06);
const hintLevelFor = (level) => (level <= 2 ? 2 : level <= 4 ? 1 : 0); // 2=keywords, 1=label only, 0=none

function selectChoices(item, simByCandidate, closenessByCandidate, level, rng) {
  const rand = rng || Math.random;
  const answerSim = simByCandidate.get(item.answer);
  const want = desiredCloseness(level);
  const eligible = item.candidates
    .filter((c) => c.text !== item.answer)
    .map((c) => ({ text: c.text, sim: simByCandidate.get(c.text), closeness: closenessByCandidate.get(c.text) || 0 }))
    .filter((c) => c.sim < answerSim - 0.005) // answer must be closest to the prompt
    .sort((x, y) => Math.abs(x.closeness - want) - Math.abs(y.closeness - want));
  // Pick from the best-fitting few with a little randomness for variety.
  const distractors = [];
  const window_ = eligible.slice(0, Math.max(3, Math.min(8, eligible.length)));
  while (distractors.length < 3 && window_.length) {
    const idx = rand() < 0.75 ? 0 : Math.floor(rand() * Math.min(window_.length, 4));
    distractors.push(window_.splice(idx, 1)[0]);
  }
  while (distractors.length < 3 && eligible.length > distractors.length) {
    const next = eligible.find((c) => !distractors.includes(c));
    if (!next) break;
    distractors.push(next);
  }
  const choices = [{ text: item.answer, sim: answerSim, correct: true }, ...distractors.map((d) => ({ ...d, correct: false }))];
  // Shuffle
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

// ---- Tower / altitude ----
const heightGainM = (correctCount) => Math.round(20 * Math.pow(1.4, correctCount));
const ZONES = [
  { minM: 0, name: "地上", emoji: "🌱" },
  { minM: 100, name: "空", emoji: "🐦" },
  { minM: 2000, name: "雲の上", emoji: "☁️" },
  { minM: 10000, name: "成層圏", emoji: "✈️" },
  { minM: 50000, name: "宇宙の入り口", emoji: "🌠" },
  { minM: SPACE_ALTITUDE_M, name: "宇宙", emoji: "🚀" }
];
function zoneFor(altitudeM) {
  let zone = ZONES[0], index = 0;
  ZONES.forEach((z, i) => { if (altitudeM >= z.minM) { zone = z; index = i; } });
  return { ...zone, index };
}
const formatAltitude = (m) => m < 1000 ? `${m} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
const scoreFor = (level, streak) => 100 * level + Math.max(0, streak - 1) * 20;

// How many more correct answers to reach space from here?
function remainingToSpace(correctCount, altitudeM) {
  let remaining = 0, alt = altitudeM, n = correctCount;
  while (alt < SPACE_ALTITUDE_M && remaining < 100) { alt += heightGainM(n); n++; remaining++; }
  return remaining;
}

// Tension rises with altitude (and when space is within reach):
// 0 calm, 1 windy, 2 dangerous, 3 extreme.
function tensionFor(altitudeM, remaining) {
  if (altitudeM >= 50000 || (altitudeM >= 10000 && remaining <= 3)) return 3;
  if (altitudeM >= 10000 || remaining <= 5) return 2;
  if (altitudeM >= 2000) return 1;
  return 0;
}

// Collapse plan: per-floor flight paths + particle counts + timing.
// Everything scales with how much was stacked: higher tower = wilder fall.
function collapsePlan(floors, rng) {
  const rand = rng || Math.random;
  const shown = Math.min(Math.max(floors, 0), 26);
  const power = 0.35 + Math.min(1, floors / 23); // 0.35 (tiny) .. 1.35 (space)
  const flights = [];
  for (let i = 0; i < shown; i++) {
    const heightRatio = shown <= 1 ? 1 : i / (shown - 1); // 0 bottom .. 1 top
    const dir = rand() < 0.5 ? -1 : 1;
    flights.push({
      dx: Math.round(dir * (30 + rand() * 230) * power * (0.35 + heightRatio)),
      dy: Math.round((170 + rand() * 340) * (0.55 + heightRatio * 0.7)),
      rot: Math.round(dir * (140 + rand() * 560) * power),
      delayMs: Math.round(i * 42 + rand() * 90), // crumbles bottom-up
      durMs: Math.round(1150 + rand() * 750 + heightRatio * 350)
    });
  }
  const cap = {
    dx: Math.round((rand() < 0.5 ? -1 : 1) * (120 + rand() * 200) * power),
    dy: Math.round(330 + rand() * 220),
    rot: Math.round((rand() < 0.5 ? -1 : 1) * (540 + rand() * 540)),
    delayMs: Math.round(shown * 42 + 60),
    durMs: 1650
  };
  const lastEnd = flights.reduce((m, f) => Math.max(m, f.delayMs + f.durMs), cap.delayMs + cap.durMs);
  return {
    flights, cap, power,
    debrisCount: Math.round(14 + floors * 5 * power),
    dustCount: Math.round(8 + floors * 2.2 * power),
    shakePx: Math.round(6 + 15 * power),
    totalMs: Math.round(lastEnd + 650) // let the dust settle before the overlay
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    cosine, demoEmbedding, demoSimilarity, normalize, foldKana,
    questionPool, selectChoices, levelFor, desiredCloseness, hintLevelFor,
    heightGainM, zoneFor, formatAltitude, scoreFor, remainingToSpace,
    tensionFor, collapsePlan, ZONES, SPACE_ALTITUDE_M
  };
}

// ---- Browser UI ----
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const data = window.GAME_DATA;
  demoVocab();
  const pool = questionPool(data);

  const connect = $("polliConnect");
  if (connect) connect.addEventListener("change", () => {
    apiKey = connect.apiKey || null;
    embeddingCache.clear();
    const badge = $("modeBadge");
    badge.textContent = apiKey ? "ライブモード（Pollinations embeddings）" : "デモモード（ローカル判定）";
    badge.classList.toggle("live", !!apiKey);
  });

  // Stars (visible as you climb)
  const starsEl = $("stars");
  for (let i = 0; i < 90; i++) {
    const s = document.createElement("span");
    s.style.left = `${Math.random() * 100}%`;
    s.style.top = `${Math.random() * 100}%`;
    s.style.animationDelay = `${Math.random() * 3}s`;
    s.style.width = s.style.height = `${1 + Math.random() * 2.5}px`;
    starsEl.appendChild(s);
  }

  const state = {
    playing: false, correct: 0, altitudeM: 0, score: 0, streak: 0,
    floors: 0, used: new Set(), current: null, choices: [], busy: false,
    collapsing: false
  };

  // Best record (localStorage; guarded for sandboxed iframes)
  const BEST_KEY = "kotoba-tower-best";
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY)) || null; } catch (e) { return null; }
  }
  function saveBest(record) {
    const prev = loadBest();
    const isRecord = !prev || record.altitudeM > prev.altitudeM ||
      (record.altitudeM === prev.altitudeM && record.score > prev.score);
    if (isRecord) { try { localStorage.setItem(BEST_KEY, JSON.stringify(record)); } catch (e) { /* ignore */ } }
    return { best: isRecord ? record : prev, isRecord };
  }

  function renderHud() {
    const level = levelFor(state.correct);
    const zone = zoneFor(state.altitudeM);
    $("hudLevel").textContent = `Lv.${level}`;
    $("hudAltitude").textContent = formatAltitude(state.altitudeM);
    $("hudZone").textContent = `${zone.emoji} ${zone.name}`;
    $("hudScore").textContent = `${state.score} 点`;
    $("hudStreak").textContent = state.streak >= 2 ? `🔥 ${state.streak}連続` : "";
    const remaining = remainingToSpace(state.correct, state.altitudeM);
    $("hudRemaining").textContent = state.altitudeM >= SPACE_ALTITUDE_M
      ? "🚀 宇宙到達！" : `🚀 宇宙まであと${remaining}問`;
    const tension = tensionFor(state.altitudeM, remaining);
    $("hudDanger").textContent = ["⚠️ 一発アウト", "⚠️ 一発アウト…風が強い", "🚨 一発アウト！タワーが揺れてる", "💀 一発アウト！！崩壊寸前"][tension];
    $("scene").dataset.zone = zone.index;
    $("scene").dataset.tension = tension;
    // Altitude progress bar (log scale so early progress is visible)
    const p = Math.min(1, Math.log10(state.altitudeM + 1) / Math.log10(SPACE_ALTITUDE_M + 1));
    $("altitudeFill").style.height = `${p * 100}%`;
    $("altitudeRocket").style.bottom = `calc(${p * 100}% - 10px)`;
  }

  function renderTower(animateLast) {
    const tower = $("tower");
    tower.innerHTML = "";
    const shown = Math.min(state.floors, 26);
    for (let i = 0; i < shown; i++) {
      const floor = document.createElement("div");
      floor.className = "floor" + (animateLast && i === shown - 1 ? " new" : "");
      const taper = 1 - (i / Math.max(shown, 1)) * 0.45;
      floor.style.width = `${Math.round(92 * taper)}px`;
      floor.innerHTML = "<i></i><i></i><i></i>";
      tower.appendChild(floor);
    }
    const cap = document.createElement("div");
    cap.className = "tower-cap";
    cap.textContent = state.altitudeM >= SPACE_ALTITUDE_M ? "🚀" : "🏳️";
    tower.appendChild(cap);
    // Ground sinks away as you climb
    const groundDrop = Math.min(120, state.floors * 7);
    $("ground").style.transform = `translateY(${groundDrop}px)`;
    $("ground").style.opacity = state.altitudeM > 2000 ? "0" : "1";
  }

  function showOverlay(title, body, buttonText) {
    $("overlayTitle").textContent = title;
    $("overlayBody").innerHTML = body;
    $("overlayButton").textContent = buttonText;
    $("overlay").classList.add("show");
  }
  const hideOverlay = () => $("overlay").classList.remove("show");

  function pickItem() {
    if (state.used.size >= pool.length) state.used.clear();
    let item;
    do { item = pool[Math.floor(Math.random() * pool.length)]; }
    while (state.used.has(item.prompt));
    state.used.add(item.prompt);
    return item;
  }

  async function nextQuestion() {
    state.busy = true;
    $("choices").innerHTML = "";
    $("message").textContent = "問題を生成中…（embeddingsで近さを計算）";
    const item = pickItem();
    const level = levelFor(state.correct);
    const texts = [item.promptForEmbedding, ...item.candidates.map((c) => c.embed || c.text)];
    const vectors = await embed(texts);
    const promptVec = vectors[0];
    const simByCandidate = new Map(item.candidates.map((c, i) => [c.text, cosine(promptVec, vectors[i + 1])]));
    const answerIdx = item.candidates.findIndex((c) => c.text === item.answer);
    const answerVec = vectors[answerIdx + 1];
    const closenessByCandidate = new Map(item.candidates.map((c, i) => [c.text, cosine(answerVec, vectors[i + 1])]));
    state.current = item;
    state.choices = selectChoices(item, simByCandidate, closenessByCandidate, level);
    $("qLabel").textContent = `${item.label}　Lv.${level}`;
    $("qPrompt").textContent = item.prompt;
    const hl = hintLevelFor(level);
    $("qHint").textContent = hl === 2 ? `💡 ${item.hint}` : hl === 1 ? "💡 意味が一番近いものを選んでね" : "";
    $("message").textContent = "";
    const box = $("choices");
    state.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "choice";
      btn.textContent = choice.text;
      btn.addEventListener("click", () => answer(choice, btn));
      box.appendChild(btn);
    });
    state.busy = false;
  }

  function answer(choice, btn) {
    if (state.busy || !state.playing) return;
    state.busy = true;
    const buttons = [...$("choices").children];
    buttons.forEach((b) => { b.disabled = true; });
    const correctBtn = buttons[state.choices.findIndex((c) => c.correct)];
    if (choice.correct) {
      btn.classList.add("correct");
      state.streak++;
      const gain = heightGainM(state.correct);
      const pts = scoreFor(levelFor(state.correct), state.streak);
      state.correct++;
      state.floors++;
      state.altitudeM += gain;
      state.score += pts;
      const zone = zoneFor(state.altitudeM);
      const remaining = remainingToSpace(state.correct, state.altitudeM);
      $("message").textContent = `🎉 正解！タワーが +${formatAltitude(gain)} 伸びた！（${zone.emoji} ${zone.name}・${formatAltitude(state.altitudeM)}）+${pts}点` +
        (remaining > 0 && remaining <= 5 ? `　🚀 宇宙まであと${remaining}問…間違えたら全部崩れるよ！` : "");
      // Brief relief: danger vignette fades, then tension returns
      $("scene").classList.add("relief");
      setTimeout(() => $("scene").classList.remove("relief"), 1100);
      renderTower(true);
      renderHud();
      setTimeout(() => {
        if (state.altitudeM >= SPACE_ALTITUDE_M) return gameClear();
        nextQuestion();
      }, 1400);
    } else {
      // One wrong answer = instant game over. Everything collapses.
      btn.classList.add("wrong");
      correctBtn.classList.add("correct");
      state.streak = 0;
      state.playing = false;
      $("message").textContent = `💥 不正解…正解は${state.current.answerNote}。タワーが崩れる！！`;
      collapseTower();
    }
  }

  // The spectacular collapse: floors spin and scatter, debris and dust
  // burst out, the screen mega-shakes, the rocket plunges down the meter
  // and the sky falls back to the ground. Wilder the higher you climbed.
  function collapseTower() {
    state.collapsing = true;
    const scene = $("scene");
    const plan = collapsePlan(state.floors);
    const peakAltitudeM = state.altitudeM;
    const peakZone = zoneFor(peakAltitudeM);

    // 1) Crack tremble, then the flash + mega shake
    scene.classList.add("cracking");
    setTimeout(() => {
      scene.classList.remove("cracking");
      scene.classList.add("collapsing", "mega-shake");
      scene.style.setProperty("--shake", `${plan.shakePx}px`);
      scene.style.setProperty("--shake-dur", `${plan.totalMs}ms`);
      scene.style.setProperty("--fall-total", `${plan.totalMs}ms`);
      const flash = $("flash");
      flash.classList.remove("boom"); void flash.offsetWidth; flash.classList.add("boom");

      // 2) Every floor flies off spinning (bottom crumbles first)
      const floorEls = [...$("tower").querySelectorAll(".floor")];
      floorEls.forEach((el, i) => {
        const f = plan.flights[i] || plan.flights[plan.flights.length - 1];
        if (!f) return;
        el.style.setProperty("--dx", `${f.dx}px`);
        el.style.setProperty("--dy", `${f.dy}px`);
        el.style.setProperty("--rot", `${f.rot}deg`);
        el.style.setProperty("--fall-delay", `${f.delayMs}ms`);
        el.style.setProperty("--fall-dur", `${f.durMs}ms`);
        el.classList.add("collapsing");
      });
      const cap = $("tower").querySelector(".tower-cap");
      if (cap) {
        cap.style.setProperty("--dx", `${plan.cap.dx}px`);
        cap.style.setProperty("--dy", `${plan.cap.dy}px`);
        cap.style.setProperty("--rot", `${plan.cap.rot}deg`);
        cap.style.setProperty("--fall-delay", `${plan.cap.delayMs}ms`);
        cap.style.setProperty("--fall-dur", `${plan.cap.durMs}ms`);
        cap.classList.add("collapsing");
      }

      // 3) Debris + dust burst from the tower
      const fx = $("collapseFx");
      fx.innerHTML = "";
      const sceneH = scene.clientHeight || 560;
      const towerH = Math.min(state.floors, 26) * 19;
      for (let i = 0; i < plan.debrisCount; i++) {
        const d = document.createElement("span");
        d.className = "debris";
        const size = 4 + Math.random() * 11;
        d.style.width = d.style.height = `${size}px`;
        d.style.left = `${44 + Math.random() * 12}%`;
        d.style.top = `${Math.max(4, sceneH - 40 - Math.random() * towerH)}px`;
        d.style.background = ["#b08968", "#8d6e63", "#ffd54f", "#90a4c4", "#c0392b"][i % 5];
        d.style.setProperty("--dx", `${(Math.random() - 0.5) * 560 * plan.power}px`);
        d.style.setProperty("--dy", `${180 + Math.random() * 380}px`);
        d.style.setProperty("--rot", `${(Math.random() - 0.5) * 1080}deg`);
        d.style.setProperty("--fall-delay", `${Math.random() * 500}ms`);
        d.style.setProperty("--fall-dur", `${1000 + Math.random() * 900}ms`);
        fx.appendChild(d);
      }
      for (let i = 0; i < plan.dustCount; i++) {
        const d = document.createElement("span");
        d.className = "dust";
        const size = 46 + Math.random() * 90;
        d.style.width = d.style.height = `${size}px`;
        d.style.left = `${38 + Math.random() * 24}%`;
        d.style.top = `${Math.max(0, sceneH - 70 - Math.random() * towerH * 0.8)}px`;
        d.style.setProperty("--dx", `${(Math.random() - 0.5) * 340 * plan.power}px`);
        d.style.setProperty("--dy", `${-30 - Math.random() * 130}px`);
        d.style.setProperty("--fall-delay", `${150 + Math.random() * 700}ms`);
        d.style.setProperty("--fall-dur", `${1500 + Math.random() * 1100}ms`);
        fx.appendChild(d);
      }

      // 4) Altitude plunges to zero, rocket falls, sky crashes to ground
      const startAlt = state.altitudeM;
      const t0 = performance.now();
      const plunge = (now) => {
        const t = Math.min(1, (now - t0) / plan.totalMs);
        const eased = t * t; // accelerating fall
        state.altitudeM = Math.round(startAlt * (1 - eased));
        renderHud();
        if (t < 1 && state.collapsing) requestAnimationFrame(plunge);
      };
      requestAnimationFrame(plunge);
      $("ground").style.transform = "translateY(0)";
      $("ground").style.opacity = "1";

      // 5) After the dust settles: game over
      setTimeout(() => {
        state.altitudeM = 0;
        state.floors = 0;
        state.collapsing = false;
        scene.classList.remove("mega-shake");
        renderTower(false);
        renderHud();
        gameOver(peakAltitudeM, peakZone);
      }, plan.totalMs + 250);
    }, 600);
  }

  function resultBody(peakAltitudeM, peakZone) {
    const { best, isRecord } = saveBest({
      altitudeM: peakAltitudeM, score: state.score, correct: state.correct
    });
    return `到達高度 <b>${formatAltitude(peakAltitudeM)}</b>（${peakZone.emoji} ${peakZone.name}）<br>` +
      `正解 ${state.correct} 回／スコア <b>${state.score} 点</b><br>` +
      (isRecord ? "🏆 <b>最高記録更新！</b><br>" : "") +
      (best ? `最高記録：${formatAltitude(best.altitudeM)}／${best.correct} 回正解／${best.score} 点` : "");
  }

  function gameClear() {
    state.playing = false;
    showOverlay("🚀 宇宙到達！クリア！",
      `タワーは高度 ${formatAltitude(state.altitudeM)}、宇宙に届いたよ！一発アウトを乗り越えたね！<br>` +
      resultBody(state.altitudeM, zoneFor(state.altitudeM)),
      "もう一度登る");
  }
  function gameOver(peakAltitudeM, peakZone) {
    state.playing = false;
    const remaining = remainingToSpace(state.correct, peakAltitudeM);
    showOverlay("💥 タワー崩壊…ゲームオーバー",
      `積み上げた ${state.correct} 段が、全部崩れ落ちた…<br>` +
      resultBody(peakAltitudeM, peakZone) +
      `<br>宇宙まであと ${remaining} 問だった。もう一度挑戦しよう！`,
      "もう一度登る");
  }

  function startGame() {
    Object.assign(state, { playing: true, correct: 0, altitudeM: 0, score: 0, streak: 0, floors: 0, used: new Set(), collapsing: false, busy: false });
    hideOverlay();
    const scene = $("scene");
    scene.classList.remove("collapsing", "mega-shake", "cracking", "relief", "shake");
    $("collapseFx").innerHTML = "";
    renderTower(false);
    renderHud();
    nextQuestion();
  }
  $("overlayButton").addEventListener("click", startGame);

  renderTower(false);
  renderHud();
  const best = loadBest();
  showOverlay("🗼 ことばタワー",
    "4択から、意味が一番近い言葉を選ぼう。<br>正解するたびにタワーが伸びて、地上から宇宙（100 km）を目指すよ。<br>レベルが上がると選択肢が紛らわしくなる。<br><b>間違えたら一発アウト</b>——積み上げたタワーは全部崩れ落ちる！" +
    (best ? `<br>🏆 最高記録：${formatAltitude(best.altitudeM)}／${best.correct} 回正解／${best.score} 点` : ""),
    "登りはじめる");
}
