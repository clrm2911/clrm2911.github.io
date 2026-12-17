# clrm2911.github.io

My portfolio: one static page (`index.html`, plain HTML and CSS) served by GitHub Pages.

Every push to `main` runs `.github/workflows/pages.yml`: it validates the HTML with html-validate, then deploys the site with the official GitHub Pages actions.

Preview locally:

```sh
python3 -m http.server 8000
```
