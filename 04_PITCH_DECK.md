# Living History: Pitch Deck (7 slides)

This file has three parts: the slide content, the design layout, and the prompt for NotebookLM. Upload this file to NotebookLM as a source, then paste the prompt from Part 3.

Fill in the two placeholders before presenting: `[TEAM NAME]` and `[YOUR NAMES]`.

Live demo: https://living-history-pink.vercel.app/

---

## Part 1. Slide content

Each slide lists its label, its headline, the only text that appears on it, the picture to use, and one line to say out loud. Keep the on-slide text exactly as written; do not add bullet points.

### Slide 1. Title

- **Label:** `[ 01 ]`
- **Headline:** STEP INSIDE
- **Accent line (italic):** art history.
- **Body:** From Van Gogh's sky to the frescoes of Ajanta: walk through the artworks the world forgot, and the ones it never stopped loving.
- **Footer left:** Living History · [TEAM NAME] · [YOUR NAMES]
- **Footer right:** living-history-pink.vercel.app
- **Picture:** the Starry Night world, full slide (`src/assets/hero/starry-night.jpg`)
- **Say:** "This is Living History. You don't look at these paintings. You walk into them."

### Slide 2. The problem

- **Label:** `[ 02 ]`
- **Headline:** ART HISTORY IS FLAT
- **Body, three short lines:**
  - Museum sites let you zoom. They never let you move.
  - "Walk into a painting" demos exist, but each one is a single painting with nothing around it.
  - Indian heritage art gets a photo in a textbook. It never gets the experience.
- **Picture:** the Bodhisattva Padmapani fresco shown small and flat, like a textbook plate (`src/assets/images/south/padmapani.jpg`)
- **Say:** "Fifteen centuries old, one of the great paintings of the world, and most people have only ever seen it this size."

### Slide 3. The idea

- **Label:** `[ 03 ]`
- **Headline:** A COMPASS, NOT A CORRIDOR
- **Body:** One hub. Four eras at the four points of a compass. Walk north to Rome, east to Egypt, south to India, west to the Renaissance.
- **Three figures in a row:** 4 eras · 15 real artworks · 2 worlds you can walk into
- **Picture:** the hub seen from above, with the compass rose and both glowing doorways (`src/assets/hero/hub.jpg`)
- **Say:** "Every panel is a real work with real information. Two of the doorways are open. The other two say 'coming soon', and that is a design choice, not a gap."

### Slide 4. The two worlds

- **Label:** `[ 04 ]`
- **Headline:** TWO WORLDS, EQUAL WEIGHT
- **Left half, label `[ W ]`:** The Starry Night, 1889. The sky is the painting's own paint, and it moves: every brushstroke drifts along the swirl it belongs to.
- **Right half, label `[ S ]`:** Ajanta, Cave 1, c. 450–490 CE. You carry a lamp into a rock-cut hall, and the frescoes come out of the dark as your light reaches them.
- **Pictures:** the two worlds side by side, the same size (`src/assets/hero/starry-night.jpg` and `src/assets/hero/ajanta.jpg`)
- **Say:** "The Indian world is not the bonus level. It was built to the same standard as Van Gogh, on purpose."

### Slide 5. Why it is different

- **Label:** `[ 05 ]`
- **Headline:** WHAT NOBODY ELSE COMBINED
- **Body, three short lines:**
  - A hub that holds many eras, not one painting.
  - Indian heritage at full production value, not as an afterthought.
  - A map that is honest about what is built and what is coming.
- **Small caption at the bottom:** Walking into a single painting is not new, and we do not claim it is. The combination is.
- **Picture:** the South zone of the hub, showing the temple and the gold doorway (crop of `src/assets/hero/hub.jpg`, left side)
- **Say:** "You can find a walk-in Starry Night online today. What you cannot find is this, next to that."

### Slide 6. Built to survive a demo

- **Label:** `[ 06 ]`
- **Headline:** IT PLAYS ITSELF
- **Body, four short lines:**
  - Touch nothing for ten seconds and it gives you the tour: hub, Starry Night, hub, Ajanta.
  - Low and High quality, and it lowers itself on a slow laptop.
  - No backend and no AI at runtime. It is real-time 3D in the browser.
  - Every image is public domain or openly licensed, and credited.
- **Small caption at the bottom:** React · Three.js · React Three Fiber · Tailwind · 31 automated tests. We used AI to build it fast; nothing in the demo calls an AI model.
- **Picture:** none. Dark slide with the four lines as four cards.
- **Say:** "If you never pick up the keyboard, you still see everything."

### Slide 7. Try it

- **Label:** `[ 07 ]`
- **Headline:** YOUR TURN
- **Accent line (italic):** step inside.
- **Main line, largest after the headline:** living-history-pink.vercel.app
- **Controls line:** W A S D to walk · mouse to look · P for the painting · C for the tour
- **Next line:** Coming next: Tanjore and Pichwai, then Egypt and Rome.
- **Picture:** the Ajanta cave, full slide (`src/assets/hero/ajanta.jpg`)
- **Say:** "Bringing forgotten art back to life is finally possible, and fast. Come and walk around."

---

## Part 2. Design layout

The deck must look like the product. These rules come from the project's design system.

### Format

- 16:9, dark throughout. No white or light slides.
- One idea per slide. No more than about 35 words of text on any slide, not counting the label and footer.
- No bullet symbols. Short lines are set as separate lines or as cards.

### Colors

| Name | Hex | Use |
|---|---|---|
| Void | `#0B0A08` | Background of every slide |
| Parchment | `#F3EFE3` | Headlines and body text |
| Gilt Gold | `#C79F5F` | The one thing on a slide the viewer should act on or remember: the web address, the star glyph, a single key figure. Never more than one gold element group per slide. |
| Deep Slate | `#1D2B2E` | Cards and panels behind text |
| Ash Light | `#9A948A` | Labels, captions, footers |
| Ember | `#9E2A2B` | Only for the phrase "coming soon", if it appears |

The artwork is never tinted, filtered or recolored to match these colors. Pictures keep their own colors. A dark gradient may sit over the edges of a picture so text stays readable, but the middle of the picture stays clear.

### Type

| Role | Font | Treatment |
|---|---|---|
| Headline | Bodoni Moda, Black (900) | Upper case, very large, tight letter spacing, set across the upper-middle of the slide. It must fit inside the slide with a margin on both sides. |
| Accent line | Playfair Display, Italic | Lower case, directly under the headline. At most one per slide, and only on slides 1 and 7. |
| Body | Inter, Regular | Sentence case, comfortable size, left-aligned or centred to match the headline |
| Labels, captions, footers | Inter, Medium | Upper case, small, wide letter spacing |

If Bodoni Moda is not available, use Playfair Display Black. Do not use a default sans-serif for headlines.

### Recurring marks

- **Bracket label** in the top-left corner of every slide: `[ 01 ]` to `[ 07 ]`, in Ash Light. The same brackets mark compass directions: `[ W ]`, `[ S ]`.
- **Four-point star** `✦` in Gilt Gold, small, beside the project name in the footer. This is the only decorative glyph. No other icons, no emoji, no clip art.
- **Footer** on every slide: "✦ LIVING HISTORY" bottom-left, slide number bottom-right, both small.

### Layout of each slide

| Slide | Layout |
|---|---|
| 1 Title | Picture fills the slide. Headline centred across the upper-middle, accent line under it, body under that, narrow. Footer carries the team and the address. |
| 2 Problem | Split. Left two-thirds: headline at the top, three lines below with space between them. Right third: the fresco, small, framed in Deep Slate with a caption under it, like a plate in a book. |
| 3 Idea | Picture fills the top two-thirds. Headline overlaps the bottom edge of the picture. Body under it, then the three figures in one row, each number in Gilt Gold with its label in Ash Light below. |
| 4 Two worlds | Split exactly in half, with a thin Parchment line between. Each half: its picture on top, its bracket label, then its text. Both halves the same size and the same structure. Headline centred across the top. |
| 5 Different | Headline at the top-left. Three lines as three Deep Slate cards in a row. Caption in Ash Light under the cards. Picture as a narrow strip down the right edge. |
| 6 Demo | No picture. Headline at the top. Four lines as four Deep Slate cards in a two-by-two grid. Tech caption in Ash Light at the bottom. |
| 7 Try it | Picture fills the slide, darkened toward the bottom. Headline and accent line centred. The web address is the largest text after the headline, in Gilt Gold. Controls line and next line small, below it. |

### What not to do

- No stock photos, no AI-generated pictures of paintings, no invented artworks. Use only the pictures named in Part 1.
- No gradients in bright colors, no drop shadows on text, no rounded "app-style" cards with icons.
- No more than one gold element group per slide.
- Do not add slides, split slides, or add a "thank you" slide.

---

## Part 3. NotebookLM prompt

Paste this into the instructions box when generating the slide deck, with this file added as a source.

```
Create a presentation of exactly 7 slides for a hackathon pitch called "Living History". Use the source "04_PITCH_DECK.md" as the only source of truth.

CONTENT
- Use Part 1, "Slide content", exactly. Each slide's label, headline, accent line, body lines, captions and footer text must appear as written there, in the same order, slides 1 to 7.
- Do not rewrite, summarise, expand or add text. Do not add bullet points, extra slides, an agenda slide or a thank-you slide.
- The "Say" line for each slide goes in the speaker notes only, never on the slide.
- Leave the placeholders [TEAM NAME] and [YOUR NAMES] exactly as they are.

DESIGN
- Follow Part 2, "Design layout", for every slide. It overrides any default theme.
- Every slide has a near-black background (#0B0A08) with off-white text (#F3EFE3). No light slides.
- Headlines: Bodoni Moda Black, upper case, very large, fitting inside the slide with a margin. Accent line: Playfair Display Italic, lower case, only on slides 1 and 7. Body, labels and captions: Inter.
- Gold (#C79F5F) is used for one element group per slide only: the web address, the star glyph, or the three key figures on slide 3.
- Cards and panels behind text are dark slate (#1D2B2E). Labels, captions and footers are grey (#9A948A), small, upper case, widely spaced.
- Put the bracket label ([ 01 ] to [ 07 ]) in the top-left corner of each slide. Put "✦ LIVING HISTORY" in the bottom-left and the slide number in the bottom-right.
- Use the layout given for each slide in the "Layout of each slide" table: slide 1 full-picture title, slide 2 split with a small framed picture, slide 3 picture above three figures, slide 4 two equal halves, slide 5 three cards with a picture strip, slide 6 four cards and no picture, slide 7 full-picture closing slide with the web address largest.

PICTURES
- Each slide names the picture it needs. Leave a clearly marked picture area of the right size and position for it, labelled with the file name, so the real image can be dropped in.
- Do not generate, invent or substitute images of artworks, and do not recolor any artwork. No stock photos, icons, emoji or clip art.

TONE
- Wonder first, history second. This is a delight product, not a lecture. Short lines, plain words.
```
