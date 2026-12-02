# CIAR Designs — Portfolio Website (Mohit Malviya)

A fast, lightweight, **100% free** multi-page portfolio website built with **HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5.3.9**. Ready to host for free on **GitHub Pages** or any static host.

## Included Pages & Bundle Structure

```text
├── index.html          # Front page (Apple-style Big Text Intro, Studio Arcade, Timeline, Book Spotlight)
├── portfolio.html      # Podcasts, 7-Slide Thumbnail Carousel, Velvex (14), Cocoa Boutique (12), Newspaper Ads (5), Behance (42)
├── intro-video.html    # Video Introduction ("Who I Am & What I Can Do")
├── about.html          # About Mohit Malviya, Tools Stack & Book Spotlight
├── services.html       # 6 Services + Interactive Turnaround & Scope Planner
├── inquiry.html        # Mail Inquiry Form (ciardesigns1@gmail.com) & WhatsApp (7987749433)
├── .nojekyll           # Tells GitHub Pages to serve pure static HTML/CSS/JS directly
├── .gitignore          # Excludes OS/editor temp files
├── css/style.css       # Custom Apple-inspired white/green/black styles & animations
├── js/main.js          # All interactive decks, games, audio SFX & form routing
└── assets/             # All optimized images, logo, favicon & intro-video.mp4
```

## How to Upload & Host on GitHub Pages (100% Free)

### Method A — Easiest (GitHub Website Upload, No Commands Needed)
1. Sign in to [GitHub](https://github.com) and click **+ → New repository** (e.g. `ciar-designs-portfolio`, set to **Public**).
2. On the new repository page, click **uploading an existing file**.
3. Open the `ciar-designs-portfolio` folder (or unzip `ciar-designs-portfolio-github-bundle.zip`), select **all files and folders inside it** (`index.html`, `portfolio.html`, `css`, `js`, `assets`, `.nojekyll`, etc.), and drag them onto GitHub.
   > **Important:** Upload the *contents inside* `ciar-designs-portfolio` so `index.html` is in the main root of your repository.
4. Click **Commit changes**.
5. Go to **Settings → Pages** in your repository:
   - Under **Build and deployment → Source**, choose **Deploy from a branch**.
   - Select **Branch: `main`** and **`/ (root)`**, then click **Save**.
6. Wait ~1 minute—your live website URL (`https://<your-username>.github.io/<repo-name>/`) will appear at the top of the **Pages** settings!

### Method B — Using Git CLI
```bash
cd ciar-designs-portfolio
git init
git add .
git commit -m "Initial portfolio deploy"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
Then enable **Settings → Pages → Branch: `main` / `(root)`**.