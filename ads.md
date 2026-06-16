# Google AdSense Setup

Gel Finder shows minimal skyscraper ads in a right-hand column on wide screens (`xl` breakpoint, 1280px+). Until you configure AdSense, the ad column stays hidden.

## 1. Apply for Google AdSense

1. Go to [Google AdSense](https://www.google.com/adsense/)
2. Sign in and **Get started**
3. Add your site URL (your Vercel URL or custom domain)
4. Wait for Google to review and approve your site (can take a few days)

You need a live, publicly accessible site before approval. Deploy to Vercel first — see [deploy.md](./deploy.md).

## 2. Get your Publisher ID

After approval:

1. Open [AdSense](https://www.google.com/adsense/) → **Account** → **Settings**
2. Copy your **Publisher ID** — format: `ca-pub-XXXXXXXXXXXXXXXX`

## 3. Create two display ad units

Create two vertical sidebar units (one per slot on the page):

1. **Ads** → **By ad unit** → **Display ads** → **New display ad unit**
2. Name the first unit e.g. `Gel Finder Sidebar Top`
3. Choose a **Vertical** or fixed size close to **160 × 600** (skyscraper)
4. Save and copy the **Ad unit ID** (numeric, e.g. `1234567890`)
5. Repeat for a second unit: `Gel Finder Sidebar Bottom`

Each slot on the page must use a different ad unit ID.

## 4. Add environment variables

In `gel-finder/.env` (local) and in **Vercel → Project Settings → Environment Variables** (production):

```env
NEXT_PUBLIC_GOOGLE_ADSENSE_ID="ca-pub-XXXXXXXXXXXXXXXX"
NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_TOP="1234567890"
NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_BOTTOM="0987654321"
```

Restart the dev server after changing `.env`:

```bash
npm run dev
```

Redeploy on Vercel after adding production env vars.

## 5. Add `ads.txt` (required by AdSense)

After AdSense gives you an `ads.txt` snippet:

1. Create `gel-finder/public/ads.txt`
2. Paste the line AdSense provides, e.g.:

   ```
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```

3. Commit and deploy

Verify at `https://your-domain.com/ads.txt`.

## 6. Verify ads are working

1. Open your site on a screen **at least 1280px wide**
2. The right column appears with a small **Sponsored** label
3. Ads may take 20–60 minutes to start showing after setup
4. Use an incognito window with ad blockers disabled

**Local development:** Ads usually do not render on `localhost`. Test on your deployed Vercel URL.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| No ad column visible | Widen browser to 1280px+; confirm all three env vars are set |
| Column visible but empty | Wait for AdSense propagation; check ad units are active |
| "Ad slot not filled" | Normal for new sites; fill rate improves over time |
| Ads on localhost | Expected — AdSense serves on approved live domains |
| Account not approved | Site must be public with real content; reapply after deploy |

## Layout notes

- Ads only show on `xl` screens and up to keep mobile/tablet clean
- The sidebar is sticky and uses a minimal label — no heavy borders or boxes
- To disable ads, remove the three `NEXT_PUBLIC_GOOGLE_ADSENSE_*` variables
