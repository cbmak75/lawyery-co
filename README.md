# lawyery.co

The public website of Lawyery Limited, a law firm in England and Wales authorised and regulated by the Solicitors Regulation Authority (SRA number 8001894). The site lives at [www.lawyery.co](https://www.lawyery.co).

Lawyery advises on business and personal immigration, sponsor licences and compliance, Innovator Founder and Global Talent, employment law and family law. Dias Solicitors is a trading name of Lawyery Limited.

This repository is public so that clients, referrers and the wider legal community can see what sits behind the site. The code is open to read; the content, images and brand are not licensed for reuse (see [LICENSE](LICENSE)).

## How the site is built

Plain static HTML, one stylesheet and two small scripts. No framework and no build step: what is in the repository is what is served.

| File | What it does |
| --- | --- |
| `index.html` and the other `.html` pages | One file per page: practice areas, people, pricing, reviews, complaints, policies |
| `blog/` | Articles on immigration policy, AI in law and professional ethics |
| `styles.css` | The whole site's styling |
| `site.js` | Navigation, the cookie banner and consent-gated analytics |
| `concierge.js`, `concierge-index.json` | The concierge: a guide that runs in the browser and points visitors to the right page, with no cookies or AI calls |
| `llms.txt` | A plain-text summary of the firm for AI assistants and search tools |
| `sitemap.xml`, `robots.txt` | Search engine indexing |
| `_redirects` | Netlify redirects, including the retired lawyery.co.uk and diassolicitors.com domains |

Hosting is on Netlify, which deploys from `main`. Google Analytics loads only after a visitor accepts cookies.

## Running it locally

Any static file server will do.

```bash
git clone https://github.com/cbmak75/lawyery-co.git
cd lawyery-co
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Former domains

The firm's previous site at lawyery.co.uk and the older diassolicitors.com domain both redirect permanently to www.lawyery.co, keeping the path, so old links and search results still land on the right page.

## Not legal advice

The content on the site is general information about the law of England and Wales. It is not legal advice and does not create a solicitor and client relationship. Advice depends on full instructions, the documents and current Home Office or court practice.

## Contact

[info@lawyery.co](mailto:info@lawyery.co) · 3 Waterhouse Square, 138-142 Holborn, London EC1N 2SW
