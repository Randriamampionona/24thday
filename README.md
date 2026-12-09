# For Miora — 24th birthday surprise

A single-page, full-screen birthday experience built with Next.js 16, Motion (Framer Motion), GSAP and canvas-confetti. Soft blush-white canvas with purple and rose accents, French by default with an English switch (FR / EN, top-left), synthesised music-box sound (no audio files), and ten scenes that flow into each other:

1. **Gate**: "Ma, this one is for you." Tapping opens full screen and starts the music. It can show an optional countdown.
2. **Gift**: a wrapped box with a "To my Ma" tag. Unwrap it for light rays and confetti.
3. **Reveal**: "Today is 12 December…" then a counter rolls up to **24**.
4. **Her name**: "Miora" written in light, with a bouquet. *Miora to most. Chloé to some. Ma, to me.*
5. **Cake**: number candles 2 and 4. She makes a wish and blows into the mic (or taps the candles).
6. **Balloons**: six balloons, each hiding a reason you love her.
7. **Gifts**: four virtual gift boxes, each holding a love coupon.
8. **Gallery**: 20-photo 3D polaroid carousel under fairy lights. Swipe, arrows, autoplay, double-tap to heart.
9. **Letter**: a wax-sealed envelope that opens into a handwritten letter typed out live.
10. **Finale**: "Happy birthday, Ma", fireworks, her coupons, "Send a kiss", and "Watch it again".

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Tips while you edit:
- `?scene=7` jumps straight to a scene (0–9)
- `?lang=en` opens in English (French is the default; her last choice is remembered on her device)

## Personalise

**All text lives in `content/birthday.ts`**: names, reasons, coupons, captions, the letter, in two blocks: `copy.fr` (default) and `copy.en`. Edit both so the two languages say the same thing. Names, age, photo paths and gift colours are in `profile` at the top.

**Photos:** replace `public/photos/01.jpg` … `20.jpg` with real photos, keeping the same names (or change `profile.photos`). Portrait 4:5 looks best, but any size works because Next.js resizes them. Edit the 20 captions in `copy.fr.gallery.captions` and `copy.en.gallery.captions`.

**Countdown lock (optional):** set `unlockAt` in `content/birthday.ts`, e.g. `"2026-12-12T00:00:00+03:00"`. Until then, the first screen shows a countdown. Add `?preview` to the URL to bypass it yourself.

## Deploy (Vercel, recommended)

1. Push the folder to a GitHub repo and import it on vercel.com. No settings needed.
2. In Project → Settings → Environment Variables, add `NEXT_PUBLIC_SITE_URL` = your final URL (e.g. `https://miora-24.vercel.app`), then redeploy. This makes the link preview image use the right absolute URL. Vercel's own URL is used as a fallback if you skip this.
3. Before sharing, paste the link in WhatsApp/Messenger to yourself and check the preview card. If an old preview is cached, add `?v=2` to the link.

The microphone ("blow into the mic") only works over HTTPS, which Vercel provides.

## Link preview

- `public/og.jpg`: 1200×630 preview image (Open Graph + Twitter card), in French like the default language
- `app/icon.png`, `app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`: favicon and home-screen icons
- `app/manifest.ts`: "Add to Home Screen" opens it full screen on phones (iPhone Safari has no full-screen API, so this is the way to get true full screen there)

## Stack

- `next` 16 (App Router, TypeScript), `tailwindcss` 4 for layout utilities
- `motion` for scene transitions, springs, gestures (drag/swipe) and reveals
- `gsap` for the gift-unwrapping timelines
- `canvas-confetti` for confetti, heart bursts, drizzle and fireworks
- Canvas 2D for the starfield, floating hearts and cursor sparkles; Web Audio API for every sound
- Fonts are self-hosted via Fontsource: Fraunces (display) and Caveat (handwriting)

Respects `prefers-reduced-motion`, has keyboard focus states, text colours meet WCAG contrast on the blush background, and the sound can be muted at any time from the top-right button.
