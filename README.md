# Nebula Inn — sito

Sito statico (Astro + React) per GitHub Pages. Tutti i contenuti stanno in `content/`: **la guida completa è in [`GESTIONE-SITO.md`](GESTIONE-SITO.md).**

## Primo avvio in locale
```bash
npm install
npm run dev          # http://localhost:4321
npm run validate     # controlla i file in content/
npm run build        # genera dist/
npm run lore:import  # importa la light novel dalla cartella della lore (sola lettura)
npm run art          # converte le illustrazioni generate e le collega ai contenuti
```
Serve Node 20 o superiore.

## Pubblicare su GitHub Pages
1. Crea un repository e carica tutta questa cartella (branch `main`).
2. Vai in **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. In **Settings → Secrets and variables → Actions → Variables** crea:
   - `SITE_URL`: ad esempio `https://utente.github.io` o `https://nebula.example`;
   - `BASE_PATH`: `/nome-repo/` senza dominio proprio, `/` con un dominio proprio.
4. Fai un commit su `main`: il workflow **Deploy** pubblica il sito in 2–3 minuti.
5. **Dominio proprio (facoltativo):** crea `public/CNAME` con dentro solo il dominio.
6. **Calendario Raid-Helper (facoltativo):** aggiungi i Secrets `RAIDHELPER_API_KEY` e `DISCORD_SERVER_ID`.

## Struttura
```
content/            i contenuti (vedi GESTIONE-SITO.md)
public/media/       immagini servite così come sono
src/pages/          una pagina per rotta (giochi e capitoli generati dai dati)
src/kit/            schermate (React)
src/ds/             componenti del design system Nebula
src/styles/         token, componenti, layout
src/lib/content.mjs lettura di content/ al build
scripts/            validazione, sync Raid-Helper, import della lore, illustrazioni
docs/artwork/       prompt delle illustrazioni (rev4/ è il set in uso) e manifest.json
.github/workflows/  deploy + sync calendario
```

## Limiti noti di questa versione
- **Pagine renderizzate nel browser:** ogni pagina è statica, con titolo, meta, Open Graph e sitemap, ma il contenuto visibile lo disegna React nel browser. Fa eccezione la pagina WoW Forever, generata già completa al build (`ssr` in `src/pages/giochi/[slug].astro`): è il modello per le altre.
- **Una sola pagina gioco:** il layout dei giochi è pensato per WoW Forever. Un secondo gioco con tab diverse richiede di generalizzare `src/kit/Games.jsx`.
- **Immagini:** le illustrazioni generate passano da `npm run art`, che le converte in WebP della misura giusta. Le altre immagini vengono servite così come sono, senza `srcset`.
- **Niente Tailwind:** lo stile usa i token CSS del design system (`src/styles/tokens/`) invece di Tailwind.
