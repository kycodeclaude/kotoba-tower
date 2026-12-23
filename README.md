# Kotoba Tower （ことばタワー）

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

A Japanese 4-choice tower-climbing game whose rules come entirely from
**embeddings**. Built for the Pollinations quest
[“A game played with embeddings” (#23936)](https://github.com/pollinations/pollinations/issues/23936).

Instead of generic word-vector arithmetic, the questions are built around
things only Japanese has: **ことわざ** (proverbs), **四字熟語** (four-kanji
idioms), **オノマトペ** (onomatopoeia), and “meaning bridges” between two
concepts.

## How to play

- Every question is **4-choice**: given a prompt (a meaning, a scene, or two
  concepts to bridge), pick the choice whose meaning is **closest** — the
  correct answer is the candidate with the highest cosine similarity to the
  prompt in Pollinations embedding space.
- Each correct answer grows your **tower** by one floor and raises your
  altitude (exponentially: 20 m, 28 m, 39 m, …). The sky changes as you
  climb: 地上 (ground) → 空 (sky) → 雲の上 (above the clouds) → 成層圏
  (stratosphere) → 宇宙の入り口 → **宇宙 (space, 100 km)**.
- **Difficulty rises with level** (every 3 correct answers): distractors are
  selected by their embedding closeness *to the answer*, so early choices
  are semantically far apart and later choices are confusingly close.
  Hints also fade out at higher levels.
- **One wrong answer and it's all over.** There are no lives: a single
  mistake sends the entire tower spectacularly collapsing — every floor
  spins and scatters, debris and dust burst out, the screen mega-shakes,
  the altitude rocket plunges back to the ground. The higher you climbed,
  the wilder the collapse. Reach 100 km (23 correct answers) to clear.
- Tension rises with altitude: a pulsing danger vignette, wind streaks and
  a swaying tower, plus a “questions left to space” counter. Score rewards
  higher levels and answer streaks, and your best climb is kept in
  `localStorage`.

## Pollinations integration

- **Embeddings:** `POST https://gen.pollinations.ai/v1/embeddings`
  (OpenAI-compatible), model `openai/text-embedding-3-small`, 512 dimensions,
  batched inputs (≤32 per request), results cached in memory. Each question
  embeds the prompt plus the candidate pool, then picks the answer and
  level-appropriate distractors from the similarities.
- **Pollinations Pay:** players sign in with the drop-in `<polli-connect>`
  button and pay from their own Pollinations balance. No API key is ever
  pasted or stored by the app; the scoped key stays in `sessionStorage`
  (handled by the connect component).
- **Quest credit:** the default embedding model is not paid-only
  (`paid_only: false` in the model catalog), so the complete default
  experience runs on quest credit. A full climb costs a tiny fraction of a cent.
- **Browser-only:** static HTML/CSS/JS, no backend other than Pollinations.
  The tower, clouds, stars and sky gradient are pure CSS.
- **Demo mode:** without signing in, a local pseudo-embedding (hashed
  character n-grams + curated Japanese keywords + synonym groups) keeps the
  whole game playable offline. Signing in switches judging to real
  Pollinations embeddings.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Any static host works (GitHub Pages, etc.). For Pollinations Pay attribution
and a named consent screen, optionally create an App Key at
[enter.pollinations.ai](https://enter.pollinations.ai) and add
`app-key="pk_..."` to the `<polli-connect>` element, registering the page URL
as a Redirect URI. It also works without an App Key.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page, tower scene, `<polli-connect>` sign-in |
| `styles.css` | Sky zones, tower, clouds/stars, game card |
| `app.js` | Embedding client, question generation, difficulty, tower logic |
| `data.js` | Proverbs / idioms, bridge pairs, onomatopoeia scenes (50 questions) |

## Quest

Built new for quest #23936 (“Embeddings, in the open” / “A game played with
embeddings”). Distinct from existing entries: a 4-choice Japanese
proverb/idiom/onomatopoeia quiz where distractor difficulty is controlled by
embedding closeness to the answer, wrapped in a ground-to-space tower climb.
