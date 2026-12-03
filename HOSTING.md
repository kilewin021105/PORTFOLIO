# Hosting Your Portfolio

This portfolio is a static website (`index.html`, `css/`, `js/`, `assets/`) with no build step required. The local project editor (`js/editor.js`) only loads on `localhost` / `file://`, so live visitors will never see your Edit, Delete, or Add buttons.

---

## Option 1: Netlify Drop (Fastest — no account setup or Git required to start)

1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop) (sign in with a free Netlify account to keep the site permanently).
2. Drag and drop your entire `c:\portfolio` folder onto the page.
3. Netlify reads `netlify.toml` and publishes your site immediately at a `https://<site-name>.netlify.app` link.

To update later, open your site in Netlify -> **Deploys** -> drag and drop the updated `c:\portfolio` folder again.

---

## Option 2: GitHub Pages (Free forever)

1. Create a new repository on [https://github.com](https://github.com) (e.g. `portfolio`).
2. In `c:\portfolio`, run:
   ```powershell
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/portfolio.git
   git push -u origin main
   ```
3. In your GitHub repository, open **Settings -> Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. After 1-2 minutes, your site is live at `https://<your-username>.github.io/portfolio/`.

---

## Option 3: Vercel or Cloudflare Pages

- **Vercel**: Run `npx vercel --prod` inside `c:\portfolio` (or import your GitHub repo on [https://vercel.com](https://vercel.com)). `vercel.json` is already included.
- **Cloudflare Pages**: Upload the `c:\portfolio` folder directly in **Workers & Pages -> Create -> Pages -> Direct Upload**, or connect your GitHub repository with no build command and output directory `.`.

---

## Helpful Notes Before Sharing

- **Video compatibility**: Two animations in `assets/videos/` are currently `.mkv` files (`a-walking-mechanical-robots.mkv` and `a-wip-spider.mkv`). `.mkv` plays in some desktop browsers, while Safari and some mobile browsers only play `.mp4` inline (they will automatically show a Download button fallback). Converting `.mkv` clips to `.mp4` (H.264) ensures every visitor sees them play automatically.
- **Editing projects**: Keep editing your projects locally by opening `index.html` or running the local VS Code server (`http://127.0.0.1:5500`), then re-upload or `git push` your changes.
