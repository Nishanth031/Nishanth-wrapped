# Master prompt: your own year in films, on a free AI plan

The design is already built in [`template/`](template). Your AI does **not** write the website. It only turns your watch diary into one small file, `data.js`. That keeps you far inside free limits, and your page looks as good as mine because it uses the same design.

## 1. Get the template
On this GitHub page press **Code**, then **Download ZIP**. Unzip it and open the `template` folder.

## 2. Paste this into ChatGPT, Gemini or Claude

````text
Turn my film diary into a data file. Do not write any HTML, CSS or explanation.

My name: [NAME]
Year: [YEAR]

I will send my diary in small parts. After each part, reply only "got N watches"
and list anything you could not read. When I say DONE, reply with one code block
in exactly this shape:

window.WRAP = {
  name: "[NAME]",
  year: [YEAR],
  films: [
    {t:"Title", d:"YYYY-MM-DD", r:4.5, g:"Action", th:false, hero:"", heroine:"", director:"", studio:"", lang:"Tamil", p:"title.jpg"}
  ],
  series: [ {t:"Series title", r:4} ]
};

Rules:
- One line per watch. A rewatch is a new line with its own date.
- r = my rating out of 5. th = true only if I watched it in a theatre.
- g = one main genre: Action, Drama, Romance, Comedy, Horror, Thriller, Sci-fi or Animation.
- p = the title in lowercase with no spaces or symbols, plus .jpg
- For a series I am still watching, leave out r.
- Never invent a film, date or rating. Ask me if you cannot read one.
- Fill hero, heroine, director, studio and lang from what you know. Use "" if unsure.
````

## 3. Send your diary
Type it (cheapest) like this, about 15 films per message:

```
10 Jan | Master | 5 | home
12 Jan | Parasakthi | 1.5 | theatre
```

Or send diary screenshots, one or two at a time. Then send `DONE`.

**Do not upload posters to the AI.** It does not need them.

## 4. Put it together
1. Replace everything in `template/data.js` with the code block, and save.
2. Save your posters in `template/img/` with the names in `p`. A film without a poster shows its title, so set `p:""` for those.
3. Double-click `template/index.html`.
4. Drag the `template` folder onto [vercel.com/drop](https://vercel.com/drop). Full steps are in the [README](README.md).

## If you hit the limit
Start a new chat, paste the prompt again and send only the films that are left. Then copy the new `{...}` lines into `films` in your `data.js`.

## Fixing a mistake
No AI needed: edit that line in `data.js`, save and refresh.

## What is the same for everyone, and what changes
The layout, motion and wording are the same. The numbers and posters come from your data. The accent colour is picked automatically from your name and year.

The template has no share button: screenshot a story to post it.
