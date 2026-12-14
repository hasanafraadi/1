# Jim Design — Mohammad Javad Kermani

Full bilingual (FA/EN) portfolio site. Separate from the Payload scaffold on `cursor/portfolio-spec-6ec3`.

## Run

```bash
cd playground/kermany/site
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173`

## Structure

- `site/index.html` — home
- `site/work/` — work index + project cases (Pakia, Zhoana, Vanil, Selma, Cabine, Titi, Iraten)
- `site/about/` — about
- `site/contact/` — contact
- `CONTENT.md` — source inventory from the client PDFs

Language preference is stored in `localStorage` (`jim-lang`).
