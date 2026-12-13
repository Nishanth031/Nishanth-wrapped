# Master prompt: your own year in films, Wrapped style

Copy everything inside the box into ChatGPT, Gemini or Claude. Attach your watch diary (screenshots or a typed list) and your posters in the same chat.

````text
You are building a personal "year in films" recap for me, in the style of a Wrapped.
It is a set of full-screen stories that I tap through, which I will share with friends and host on Vercel.

MY DETAILS
- Name to show: [YOUR NAME]
- Year: [YEAR]
- Main colour: [e.g. deep red with white text]
- Anything else I was doing that year (optional): [college, job, or leave empty]

MY DATA
I have attached my watch diary and posters. A typed line can look like this:
  date | title | my rating out of 5 | theatre or home
Series I finished this year, with ratings: [LIST]
Watching now: [LIST]

STEP 1: READ AND CONFIRM (no code yet)
1. Turn my diary into a table: date, title, rating, theatre or home, rewatch yes or no.
2. Never invent a film, date or rating. Ask me about anything you cannot read.
3. For each film add one main genre, the lead hero, lead heroine, director and
   production studio. Look these up if you can search. Mark anything unsure.
4. List the posters you are missing, by title.
5. Ask me how you should tell theatre watches from home watches if it is unclear.
6. Show me the table and wait for my corrections.

STEP 2: COUNT (use code, do not count by eye)
Total watches, unique films, rewatches, theatre visits, theatre rewatches,
watches per month, watches per genre, five-star films, average rating, busiest day,
languages, and top heroes, heroines, directors and studios.
A rewatch counts as a watch. If two names tie, say they tie.

STEP 3: BUILD THE PAGE
One screen per story, in this order. Tap right for next, left for back, hold to
pause, with a progress bar on top. Nothing should need scrolling, so split a full
screen into two:
 1. Opening screen with my name, a button and a moving poster wall
 2. Total watches as one huge number
 3. Month by month chart; tapping a month lists what I watched
 4. My busiest day
 5. Top genre: "You watch X. You like X."
 6. The genre I rate highest, if it differs from the one I watch most
 7. Top heroes
 8. Top heroines
 9. Directors I went back to
10. Top studios
11. Theatre visits
12. Films I rewatched
13. Languages
14. All my five-star films
15. Series
16. A viewer type with a fun name and a short description
17. Full credits for every film
18. A summary card made for screenshots

TONE
Personal and warm, spoken to "you", the way Spotify Wrapped talks.
Do not roast me or judge my taste. Every line must be backed by my data.
If I keep going back to an actor, director, studio or genre, say so.
Skip a section if my data cannot support it.

DESIGN
- Black background, one bold accent gradient per story, large confident type.
- A "Share this story" button that uses the phone's share menu, with a download
  fallback. It needs a ready-made 1080x1920 picture of each story.
- Show posters whole. Never crop or stretch them.
- Works well on a phone first, then on a laptop. No sideways scrolling.
- Arrow keys move between stories. Respect reduced-motion settings.
- Avoid a generic template look: no identical rounded cards everywhere.

FILES
- One index.html with the CSS and JavaScript inside it, and an img/ folder for
  posters with short lowercase file names. No build step, no framework.
- Give me the complete files. Never write "rest of the code here".

STEP 4: CHECK
Recount the numbers against the table, confirm every image path exists, and check
the layout at phone width and laptop width. Tell me what you could not verify.
````

## Follow-up prompts that help

- "Show me the table again with every number you used on each section."
- "The posters are cropped. Show them whole."
- "Make it more personal, but no roasting."
- "This looks like a template. Give each section its own layout."
- "On my phone, section [number] overflows. Fix only that."
