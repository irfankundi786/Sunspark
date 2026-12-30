# SunSpark Solar Solution

Website of SunSpark Solar Solution: React 18, Vite 5, Tailwind CSS 4 and a Three.js hero, hosted on Vercel.

## Run it

```
npm install
npm run dev       # http://localhost:3000
npm test          # lead handling, calculator and Urdu tests
npm run build     # production files in dist/
npm run preview   # serve the production build
```

## Settings

Copy `.env.example` to `.env` for local work. On Vercel, add the same names under
Project Settings > Environment Variables, then redeploy.

| Name | Needed for | Without it |
| --- | --- | --- |
| `GEMINI_API_KEY` | AI replies in the chatbot | The chatbot offers the FAQ answers and WhatsApp |
| `RESEND_API_KEY`, `LEAD_TO_EMAIL` | Emailing enquiries from our own backend | Enquiries go to the Web3Forms inbox, without the electricity bill photo. The same happens if our server is down |
| `LEAD_FROM_EMAIL` | Sending from your own domain | Resend's test sender, which only reaches your own Resend address |
| `VITE_GA_ID` | Visitor statistics in Google Analytics | No statistics are collected |

`VITE_GA_ID` is public by design. Read the note in `.env.example` about "Outbound clicks" before using it.
All the others are server-side only. Never add a `VITE_` prefix to them: that publishes the value to every visitor.

## Where things are

- `src/data/site.js`: page text, contact details, products, projects, reviews, net billing facts, panel figures, team and FAQ
- `PRICE_PER_WATT` and `PROJECTS` in that file: the price range in the quick estimate, and the project pages. The notes beside them say what to fill in
- `src/data/ur.js`: the Urdu version (`/ur/`), one line per English text; `npm test` lists any text without Urdu
- `src/components/`: one file per section; `hero/` is the 3D scene and `calculator/` the five calculators
- `src/data/tariff.js`: official electricity rates and adjustments, and the backup choices in the quick estimate. **Update it when NEPRA changes a rate**; the fuel and quarterly adjustments in it end with the February 2027 bills
- `src/lib/solarBill.js`: the quick estimate: system size, hour-by-hour solar, battery and grid energy, and the bill before and after
- `src/lib/solarEstimate.js`: formulas of the other calculators
- `server/` and `api/`: chatbot and enquiry backend, shared by Vercel and the local server
- `server/prerender.js`: after each build, writes the finished pages into `dist/`, in English and Urdu, for speed and search engines. Project pages stay out of Google until they have a city and a story
- `tools/renders/`: draws the illustrations in `public/solutions` and `public/system`
- `originals/`: full-size source images, not used by the site

Only publish prices, warranties, statistics or stock claims that the owner has confirmed.
