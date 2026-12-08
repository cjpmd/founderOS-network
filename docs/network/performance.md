# Performance check (public pages)

Measured on 2026-12-08 with `node scripts/perf-check.mjs` against a production build (`npm run build && npm start`) on the build machine. Each page was loaded on a first visit, on a phone-sized screen, with network and CPU throttling (150 ms latency, about 9 Mbit/s, CPU 4× slower). There was no database connected, so the events and stories lists were empty. Expect 50 to 150 ms more on those pages once Supabase is connected.

| Page | TTFB ms | LCP ms | Load ms | HTML KB | JS KB | CSS KB | Requests |
|---|---|---|---|---|---|---|---|
| / | 98 | 492 | 852 | 5 | 140 | 5 | 28 |
| /how-it-works | 16 | 472 | 760 | 5 | 140 | 5 | 26 |
| /co-founders | 18 | 452 | 727 | 5 | 140 | 5 | 26 |
| /projects | 13 | 504 | 766 | 5 | 140 | 5 | 26 |
| /funders | 10 | 428 | 717 | 5 | 140 | 5 | 26 |
| /events | 67 | 476 | 791 | 4 | 140 | 5 | 38 |
| /stories | 27 | 456 | 751 | 4 | 140 | 5 | 38 |
| /join | 26 | 480 | 768 | 5 | 143 | 5 | 31 |

**What this means**

- Largest contentful paint is under 0.6 seconds on every page. The "good" threshold is 2.5 seconds.
- The 140 KB of JavaScript (compressed) is Next.js and React. Page-specific code adds almost nothing. The only client-side forms are on `/join` and `/funders`.
- There are no web fonts (system fonts only), no images on public pages and no third-party scripts. YouTube is loaded only on a story page with a video, from `youtube-nocookie.com`.
- The extra requests are Next.js prefetching the pages linked from the screen, so the next click is instant.

**After launch:** run the script against the live domain. Real hosting adds network distance, but a CDN serves the static parts.
