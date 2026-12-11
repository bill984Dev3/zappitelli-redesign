# Zappitelli Homes redesign concept

A static HTML version of the full site in a bold luxury editorial style, built from the
Phase 1 staging site (staging2.zappitellihomes.com). The copy is carried over word for word
and every photo is carried over, including all 492 project gallery photos. Nothing is
invented. The only text left out is the old awards strip that is hidden on the live homepage.
The Instagram feed and Google Reviews widgets use the same Elfsight embeds as the live site.

## What's here

- 36 pages: home, about, process, portfolio, 18 project pages, our homes, press and awards,
  testimonials, contact, 6 service pages, 3 town renovation pages and service areas
- The URL structure matches the current site (for example `/company/about-us/` and
  `/portfolio-home/pugh-road-custom-home-wayne-pa/`), so no redirects are needed at launch
- `assets/css/site.css` and `assets/js/site.js` are shared by every page
- No build step, no framework. Open any `index.html` in a browser.

## Design

- Type: Bodoni Moda for display, Hanken Grotesk for body (Google Fonts)
- Palette from Chester County building materials: slate `#2D3539`, fieldstone `#D5D0C6`,
  whitewash `#F5F5F2`, hedgerow green `#4F5D45`, ink `#1B1F21`
- One loud moment per page: the oversized serif headline over a full bleed photo

## Before launch

1. **Images.** Photos currently load from the staging server. Run
   `python3 localize_images.py` from this folder to download every image into
   `assets/img/` and rewrite the pages to use the local copies. Run it on a computer that
   can reach staging2.zappitellihomes.com.
2. **Contact form.** The form opens the visitor's email app addressed to
   Build@MAZconstruction.com. To receive submissions directly, connect a form service
   (Formspree, Basin, or a Vercel function) and change the form's `action`.
3. **Search engines.** Every page carries `noindex`, `robots.txt` blocks crawlers and
   `vercel.json` sends `X-Robots-Tag: noindex`, so the preview can't compete with the live
   site. Remove all three when this becomes the production site.
4. **Open items carried over from Phase 1:** Goshen Custom Home has no town, the Plymouth
   Meeting First Floor Renovation gallery uses files named Upper Gulph Remodel, and Our
   Process step 2 repeats the step 1 copy (carried over as is).

## Launch on Vercel

Preview (safe, does not touch the live domain):

```
npm i -g vercel
cd site
vercel            # creates a project and a preview URL
```

Or drag the `site` folder into vercel.com/new.

Production, once approved:

```
vercel --prod
```

Then add zappitellihomes.com under Project, Settings, Domains and update DNS as Vercel
instructs. Keep the WordPress site running until DNS has switched over.

`vercel.json` turns on clean URLs, so `/contact/index.html` serves as `/contact/`.
