# amogujennifer.com — how to publish and how to edit

Plain HTML/CSS/JS. No build step. Every page is a file you can open and edit.

    index.html        home: green cutting mat, stickers, keycaps
    book.html         the flip-through book (each page is a <section class="pg">)
    experience.html   work (timeline, every job, Recalc, MLT, V2WS, volunteering, school + skills)
    venture.html      SEYA
    notes.html        what I learned at each job, plus books and podcasts
    now.html          Spotify + pods + off the clock
    colophon.html     how this was made
    styles.css        all styling (colors at the top, night mode under [data-theme="night"])
    main.js           day/night toggle, ⌘K quick-jump, copy email, Nashville clock, scroll-in
    book.js           the page-turning book (book.html)
    home.js           home: drag the stickers, the "You" cursor, type-my-name keycaps
    assets/           SEYA photos, og.jpg (the link preview image). No resume on the site.
    CNAME             tells GitHub Pages which domain this is

Live at https://amogujennifer.com from github.com/iamkindacool1/amogujennifer.com (GitHub Pages, main branch).
Pushing to main redeploys in about a minute.

v5 (Dec 14 2026): dark page, green cutting-mat hero with draggable die-cut stickers,
keyboard keycaps that spell JENNIFER (type it), Geist font. The v4 book lives at /book.html.
All the words are in COPY.md. Stickers are inline SVGs in index.html.
To edit a book page, find its <section class="pg" ...> in index.html. Keep each page's
content short: every page is a fixed size. To change a job, edit its <article class="job">
in experience.html and its tombstone in index.html.

## Preview locally

    cd ~/amogujennifer.com && python3 -m http.server 4610
    open http://localhost:4610

## Publish (GitHub Pages, free, ~10 min one time)

1. Sign in to GitHub in the terminal with YOUR account (not Integrusrocks):

       gh auth logout
       gh auth login

2. Create the repo and push:

       cd ~/amogujennifer.com
       gh repo create amogujennifer.com --public --source=. --push

3. Turn on Pages: GitHub → repo → Settings → Pages → Source "Deploy from a branch",
   branch `main`, folder `/ (root)`, Save. Under "Custom domain" type amogujennifer.com,
   Save, and tick "Enforce HTTPS" once it's available (can take a few minutes).

4. Point the domain. The domain was bought through Lovable (registrar is Name.com),
   so DNS lives in Lovable:
   Lovable → Workspace settings → Workspace domains → amogujennifer.com → Configure → DNS records.
   Delete the existing A record for `@` that points at Lovable (185.158.133.1), then add:

       Type   Host   Answer
       A      @      185.199.108.153
       A      @      185.199.109.153
       A      @      185.199.110.153
       A      @      185.199.111.153
       CNAME  www    <your-github-username>.github.io

   Records with a lock icon are Lovable's own and can't be edited. If the `@` A record is locked,
   use the "Nameservers" section instead and point the domain at a free Cloudflare DNS zone,
   then add the same records there.

5. Wait 5–30 minutes, then check https://amogujennifer.com. Old Lovable site can be
   unpublished afterwards (Lovable → project → Publish → Unpublish).

## Edit later

Change a file, then:

    cd ~/amogujennifer.com && git add -A && git commit -m "update" && git push

GitHub Pages redeploys in about a minute. Or open this folder in Claude Code and ask.
