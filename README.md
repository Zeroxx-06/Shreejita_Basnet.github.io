# The 18 Years of Her ✦ Shreejita Basnet

A cinematic, emotional, interactive 18th-birthday experience website —
an intro film, a story told through 18 years of memories, original
photographs transformed into pixel-art miniatures, letters, butterflies
and a final celebration.

Built with plain HTML + CSS + JavaScript. No frameworks, no backend,
no API keys. Fully compatible with **GitHub Pages**.

---

## Live site

Once GitHub Pages is enabled (Settings → Pages → Deploy from branch →
`main` / root), the site is served at:

`https://zeroxx-06.github.io/Shreejita_Basnet.github.io/`

---

## The experience

Cinematic intro video → Hero ("18 Years. A Million Memories.") →
The story of her, ages 1–18 → letters between the chapters →
the Age-18 finale ("And just like that… she's 18.") →
the birthday celebration with confetti and one last letter.

- **Butterflies** — a procedural canvas system: natural wing-flapping,
  curved flight paths, depth layers, glowing trails, scroll reaction,
  golden butterflies in the finale. Reduced-motion friendly.
- **Pixel Memory system** — every real photograph automatically gets a
  second version: a tiny pixel-block miniature of itself (generated in
  the browser with canvas — nothing is uploaded anywhere). Visitors can
  toggle ORIGINAL ⇄ PIXEL MEMORY. Ages without a photo show a
  generative pixel-art motif instead — nothing is ever broken or fake.
- **Letters** — four letters woven between the milestones plus one last
  letter revealed by a button. All text is editable in one file.

## Project structure

```
index.html
assets/
  css/style.css        design system + all sections + responsive
  js/config.js         ← THE ONE FILE YOU EDIT (all content & settings)
  js/butterflies.js    butterfly motion system
  js/pixel.js          photo→pixel-miniature engine + pixel motifs
  js/intro.js          cinematic video intro controller
  js/main.js           timeline builder, reveals, nav, confetti, modal
  video/               ← put the intro video here
  photos/              ← put her photographs here
  audio/               ← optional background music
```

## Personalize (2 minutes)

Everything lives in **`assets/js/config.js`**:

| What | Where |
| --- | --- |
| Her name / your signature | `herName`, `nameShort`, `senderName` |
| Intro video | `introVideo` |
| Background music (optional) | `backgroundAudio` |
| Age 1–18 messages | `ages[]` |
| Photographs | `ages[n].photo` — e.g. `"age-01.jpg"` |
| The letters | `letters[]` |
| Finale / celebration text | `finale`, `celebration`, `finalLetter` |

### Add the intro video

Copy your video into `assets/video/`. The config already points to
`Its my birthday YAAAAY_#explore #fyp #beybladeburst #foryou #animation.mp4`
(spaces and `#` are handled automatically). Renaming it to `intro.mp4`
and updating `introVideo` is optional but tidier. MP4 (H.264/AAC)
recommended. If no video is present, the site simply skips the intro.

### Add photographs

1. Put the photo in `assets/photos/` (e.g. `age-01.jpg`).
2. In `config.js`, set that age's `photo: "age-01.jpg"`.

The pixel miniature and the compare toggle are generated automatically.
Leave `photo: null` for ages without a photo — a pixel-art age visual
is shown instead.

### Optional music

Drop a file into `assets/audio/` and set `backgroundAudio`. The Sound
toggle in the navigation appears automatically; leave `""` for none.

---

*Made with love, butterflies and pixel memories.*
