# Nishanth's 2026 Wrapped

My year in films and series as one scrolling page: 36 film watches, 14 theatre visits, 13 five-star films, top heroes, heroines, directors and studios.

**Live site:** https://nishanth-wrapped.vercel.app

The code is open source. Use it to make your own.

## Make your own with AI (ChatGPT, Gemini or Claude)

The full prompt is in [PROMPT.md](PROMPT.md). It works with no coding knowledge.

### 1. Collect your data
- Screenshots of your watch diary, or a typed list: `date | title | rating out of 5 | theatre or home`
- The series you finished, with ratings
- One poster per film, saved in a folder with short names like `master.jpg`

### 2. Start a chat
Open [ChatGPT](https://chatgpt.com), [Gemini](https://gemini.google.com) or [Claude](https://claude.ai). Paste the master prompt, fill in the `[brackets]`, and attach your screenshots and posters. If the app limits attachments, send them in batches and say "wait until I say done".

### 3. Fix the table first
The AI shows what it read before writing code. Check every title, date and rating. This is where mistakes are cheapest to fix, especially actor and studio names.

### 4. Build and preview
Save what it gives you like this:

```
my-wrapped/
  index.html
  img/
    master.jpg
    ...
```

Double-click `index.html` to open it in your browser. Also check it on your phone once it is online.

### 5. Improve it
Ask for one change at a time and attach a screenshot of what looks wrong. The follow-up prompts at the end of [PROMPT.md](PROMPT.md) help.

### 6. Put it online with Vercel
**Easiest:** open [vercel.com/drop](https://vercel.com/drop) and drag your `my-wrapped` folder or its zip onto the page.

**With GitHub:**
1. Create a repository at [github.com/new](https://github.com/new).
2. Upload `index.html` and the `img` folder (Add file, then Upload files).
3. Open [vercel.com/new](https://vercel.com/new), import the repository and press Deploy. No build settings are needed.

Anyone with the link can see the page, so leave out anything you would not want public.

## Reuse this code directly

| File | What it is |
|---|---|
| `index.html` | The finished page |
| `img/` | Posters |
| `build/build.py` | Generates `index.html` from the film list |
| `build/fonts/` | Bricolage Grotesque font |

```bash
python3 build/build.py
```

In `build/build.py`, the film list `F`, the watch list `W` and the credits `C` are at the top. Month counts and the text of each section are written further down, so change those too. The script stops with an error if some counts no longer match mine.

## Licence and credits
- Code: [MIT](LICENSE).
- Posters belong to their studios and distributors. They are **not** covered by the MIT licence. Use your own images in your version.
- Font: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License ([copy](build/fonts/OFL.txt)).
- Inspired by the year-end recap format. Not affiliated with Spotify.
