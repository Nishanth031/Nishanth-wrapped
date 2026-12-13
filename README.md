# Padam Recap

Your year in films and series, as tap-through stories. Upload your Letterboxd diary and get your own recap.

**Make yours:** https://padam-recap.vercel.app

**My 2026 Wrapped:** https://nishanth-wrapped.vercel.app (36 film watches, 14 theatre visits and 13 five-star films)

The code is open source. Use it to make your own.

## How to use it

Free, with nothing to install. You need a Letterboxd account, but the app needs no sign-up or API key.

### 1. Open the site

Open [padam-recap.vercel.app](https://padam-recap.vercel.app), type your name, pick the year and press **Start**.

<img src="docs/guide/step-1.jpg" width="360" alt="Start page with the Start button marked">

### 2. Get your diary

Open [letterboxd.com/data/export](https://letterboxd.com/data/export/) **in your browser** and sign in. If the Letterboxd app opens instead, press **copy the link** in Padam Recap and paste it into your browser. On a phone, turn on **Desktop site** if the export does not appear.

<img src="docs/guide/step-2.jpg" width="360" alt="Letterboxd diary instructions with copy the link marked">

### 3. Sign in to Letterboxd

Sign in, then download the ZIP file.

<img src="docs/guide/step-3.jpg" width="360" alt="Letterboxd sign in screen">

### 4. Upload the ZIP

Choose the ZIP in Padam Recap without unzipping it, then press **Next: theatre**.

<img src="docs/guide/step-4.jpg" width="360" alt="ZIP chosen, with the Next button marked">

### 5. Mark your theatre films

Tap the films you saw in a theatre.

<img src="docs/guide/step-5.jpg" width="360" alt="List of films with one marked as seen in a theatre">

### 6. Add your TV shows

Add any TV shows, rate them, mark whether you are still watching, and press **Make my wrap**.

<img src="docs/guide/step-6.jpg" width="360" alt="TV show rating screen with Make my wrap marked">

### 7. Share it

To send it to friends, press **Share**, then **Copy link**.

<img src="docs/guide/step-7.jpg" width="360" alt="Share box with Copy link marked">

You get animated stories in a colour theme of your own (you can change it), landscape film artwork, your favourite actors and directors, a guess-your-film-of-the-year question, and a summary card that shares to your story as a short video where the browser supports it.

## Sharing and privacy

- Your export file is read on your device and the file itself is not uploaded. Film titles are sent to TMDB to find artwork and cast, and TV searches go to TVmaze.
- A share link carries your name and watch list inside the link, so anyone who has it can see your recap.
- Some chat apps cut long messages. If a friend sees "This link is incomplete", send the link another way, such as email or a note.

## Host your own copy

Deploy this repository on Vercel, add a free [TMDB API key](https://developer.themoviedb.org/docs/getting-started) as the environment variable `TMDB_KEY`, and redeploy. The app is then at `/app/`.

`vercel.json` sends the front page of `padam-recap.vercel.app` to the app. Change that host name to your own address if you want the same.

## Or build a page by hand with AI (free plans are enough)

1. Download this repository (**Code**, then **Download ZIP**).
2. Follow [PROMPT.md](PROMPT.md): ChatGPT, Gemini or Claude turns your watch diary into `template/data.js`.
3. Add your posters to `template/img/`.
4. Put the `template` folder online (steps below).

You get the same stories, motion and wording. Your accent colour is picked automatically from your name.

## Deploy on Vercel, step by step

Upload the **contents of your `template` folder**: `index.html`, `data.js` and `img`. `index.html` must be at the top level.

### Option A: through GitHub (best if you will keep editing)
1. Sign in to [GitHub](https://github.com) and create a repository at [github.com/new](https://github.com/new). Tick **Add a README**.
2. In the repository, choose **Add file**, then **Upload files**. Drag in `index.html`, `data.js` and the `img` folder, then press **Commit changes**. If GitHub limits one upload, add the posters in batches.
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
1. Use your `template` folder as it is, or zip it.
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
| `app/` | The web app |
| `app/link.js` | Packs a recap into a short share link |
| `api/tmdb.js` | Looks films up on TMDB using the site owner's key |
| `vercel.json` | Server region and the front-page redirect |
| `img/` | Posters |
| `share/` | One 1080x1920 picture per screen, used by **Share this story** |
| `build/share_images.py` | Re-renders `share/` |
| `template/` | The reusable version: your data goes in `data.js` |
| `build/make_template.py` | Rebuilds the template from `index.html` |
| `build/build.py` | Generates `index.html` from the film list |
| `build/fonts/` | Bricolage Grotesque font |

```bash
python3 build/build.py
python3 build/share_images.py   # needs Playwright
python3 build/make_template.py
```

In `build/build.py`, the film list `F`, the watch list `W` and the credits `C` are at the top. Month counts and the text of each section are written further down, so change those too. The script stops with an error if some counts no longer match mine.

## Licence and credits
- Made by [Nishanth031](https://github.com/Nishanth031), Instagram [@nnishh.au](https://instagram.com/nnishh.au).
- Code: [MIT](LICENSE).
- App data: TV from [TVmaze](https://www.tvmaze.com) (CC BY-SA). This product uses the TMDB API but is not endorsed or certified by TMDB.
- App fonts: SIL Open Font License, copies in `app/fonts/`.
- Posters belong to their studios and distributors. They are **not** covered by the MIT licence. Use your own images in your version.
- Font: [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), SIL Open Font License ([copy](build/fonts/OFL.txt)).
- Inspired by the year-end recap format. Not affiliated with Spotify.
