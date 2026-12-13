# Nishanth's 2026 Wrapped

My year in films and series as tap-through stories: 36 film watches, 14 theatre visits, 13 five-star films, top heroes, heroines, directors and studios.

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

### 6. Put it online
Follow [Deploy on Vercel](#deploy-on-vercel-step-by-step) below.

## Deploy on Vercel, step by step

Your folder needs `index.html` at the top level, next to the `img` folder. To deploy a copy of this project, press **Fork** on GitHub first and start at Option A, step 3.

### Option A: through GitHub (best if you will keep editing)
1. Sign in to [GitHub](https://github.com) and create a repository at [github.com/new](https://github.com/new). Tick **Add a README**.
2. In the repository, choose **Add file**, then **Upload files**. Drag in `index.html` and the `img` folder (and `share`, if you have it), then press **Commit changes**. If GitHub limits one upload, add the posters in batches.
3. Go to [vercel.com/signup](https://vercel.com/signup), choose the free Hobby plan and **Continue with GitHub**.
4. Open [vercel.com/new](https://vercel.com/new). Find your repository and press **Import**. If it is missing, use the link there to give Vercel access to that repository.
5. On the setup screen:
   - **Project Name:** this becomes part of your web address.
   - **Framework Preset:** `Other`.
   - **Root Directory:** leave it at the top level.
   - **Build Command** and **Environment Variables:** leave empty.
6. Press **Deploy** and wait for it to finish.
7. Open your project. The short address under **Domains** (like `your-name.vercel.app`) is the one to share.

After this, every change you commit to the `main` branch updates the site automatically.

### Option B: drag and drop (no GitHub)
1. Put `index.html` and `img` in one folder, or zip them.
2. Open [vercel.com/drop](https://vercel.com/drop) and sign in.
3. Drag the folder or zip onto the page.
4. Choose your team, type a project name and press **Deploy**.

Each drop creates a new project with a new address. Use Option A if you want to update the same link.

### If something goes wrong
| Problem | Fix |
|---|---|
| "404: NOT_FOUND" | `index.html` is inside a subfolder. Move it to the top, or set **Root Directory** to that folder. |
| Posters do not show | File names must match exactly, including capitals: `img/Master.jpg` is not `img/master.jpg`. |
| Friends are asked to log in | You shared a preview link. Share the short address under **Domains**. |
| Changes do not appear | Check that you committed to `main`, then look at the **Deployments** tab. |

Anyone with the link can see the page, so leave out anything you would not want public.

## Reuse this code directly

| File | What it is |
|---|---|
| `index.html` | The finished page |
| `img/` | Posters |
| `share/` | One 1080x1920 picture per screen, used by **Share this story** |
| `build/share_images.py` | Re-renders `share/` |
| `build/build.py` | Generates `index.html` from the film list |
| `build/fonts/` | Bricolage Grotesque font |

```bash
python3 build/build.py
python3 build/share_images.py   # needs Playwright
```

In `build/build.py`, the film list `F`, the watch list `W` and the credits `C` are at the top. Month counts and the text of each section are written further down, so change those too. The script stops with an error if some counts no longer match mine.

## Licence and credits
- Code: [MIT](LICENSE).
- Posters belong to their studios and distributors. They are **not** covered by the MIT licence. Use your own images in your version.
- Font: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License ([copy](build/fonts/OFL.txt)).
- Inspired by the year-end recap format. Not affiliated with Spotify.
