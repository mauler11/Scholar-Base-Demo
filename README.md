# Scholar Base — AI Assistant Demo

Live demo of "Sarah", an AI lead-qualification agent for Scholar Base
Academy. Built by Dropbot.AI. Runs on Next.js + Gemini Flash + Vercel.

---

## Deploy in 10 minutes

### 1. Push to GitHub

```bash
cd scholar-base-demo
git init
git add .
git commit -m "initial demo"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/scholar-base-demo.git
git push -u origin main
```

If you've already created the GitHub repo, skip the `git remote add` line.

### 2. Deploy on Vercel

1. Go to https://vercel.com/new
2. Import your `scholar-base-demo` repo
3. Framework preset: **Next.js** (auto-detected)
4. **Before clicking Deploy**, expand "Environment Variables" and add:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini key (the new one you just rotated)
5. Click **Deploy**
6. Wait ~60 seconds. You'll get a URL like
   `scholar-base-demo.vercel.app` — that's what you send William.

### 3. (Optional) Custom domain

In Vercel → Project → Settings → Domains. Point a subdomain like
`demo.dropbot.ai` or `scholarbase.dropbot.ai` if you want it on-brand
for the pitch.

---

## Local development (optional)

```bash
cp .env.example .env.local
# Open .env.local and paste your real Gemini key
npm install
npm run dev
```

Open http://localhost:3000

---

## Architecture

```
Browser (page.tsx)
   │
   ├── POST /api/chat       ──▶  Gemini (Sarah persona, replies to parent)
   │
   └── POST /api/extract    ──▶  Gemini (silent JSON extractor → lead profile)
```

The API key only lives in Vercel's environment variables. The browser
never sees it. Server routes act as the proxy.

**Why two API calls per turn:** Sarah talks. The Extractor silently
parses the conversation into structured fields (parent name, child age,
qualification level, handoff triggers) which populates the live side
panel. This is the same pattern you'll use in n8n production —
separates conversation from data extraction so each can be tuned
independently.

---

## How to run the demo in the meeting

Best chip flow to escalate naturally to a hot lead:

1. Tap: **"I have two kids, thinking of moving them"**
2. Tap: **"He's 13, currently in Year 7 at Sri KDU"**
3. Tap: **"We're in Bukit Jalil area"**
4. Tap: **"Want to start January — fees and availability?"**
5. Tap: **"I'm Aishah, 012-3456789"**

By turn 5, William watches:

- Lead profile fill in row by row
- Chapter auto-route to Bukit Jalil
- Qualification jump from Cold → Warm → Hot
- Bottom panel flip dark and announce "🔥 Hot lead · handed to William"

Then offer him the keyboard. Let him try BM (`"Saya nak tanya pasal
homeschool untuk anak saya"`) or break it (`"Are you AI?"`) — Sarah
handles both.

---

## What's real vs. cosmetic

**Real:**
- Sarah's replies (live Gemini, different every run)
- The lead profile panel (live silent extraction)
- Conversation handling, language detection, handoff logic

**Cosmetic (production-ready in phase 2):**
- "WhatsApp ping sent" line — shown for demo, fires for real once
  WhatsApp middleware is wired in n8n
- "Logged to Google Sheet" line — same; webhook is a 5-min add

When William asks "is the WhatsApp ping real?" you answer:
*"In this demo it's the badge you see. In production we wire it to your
WhatsApp number with n8n — your team gets the ping in under 5 seconds
from the moment a lead goes hot. That's part of the build week."*

---

## Things that could go wrong (and the fix)

**1. Demo URL shows 500 / "Server is missing GEMINI_API_KEY"**

You forgot to set the env var. Vercel → Project → Settings →
Environment Variables → add `GEMINI_API_KEY`. Then **Redeploy**
(env vars don't apply to existing deployments without redeploy).

**2. Sarah replies in Mandarin or Tamil out of nowhere**

Gemini occasionally over-detects. The Sarah prompt already pins
EN/BM/rojak — if it happens, add to the prompt:
`Always reply in English unless the parent uses Bahasa Malaysia.`

**3. Side panel never updates**

Open browser console (F12). Look for `/api/extract` errors. Most
likely: Gemini hit the free-tier rate limit (15 req/min on Flash).
Wait a minute or upgrade to a paid tier ($0 still on first tier
with billing enabled).

**4. Sarah asks two questions in one reply**

The prompt says don't but models drift. Send me a screenshot, I'll
tighten the prompt — it's a 30-second fix.

**5. "Hot lead" never triggers**

The extractor is conservative on purpose (better to miss one than
spam William). To trigger it reliably: name a competitor school
+ name a near-term start date in the same conversation.

---

## After the deal closes

This demo is the pitch artifact, not the product. Production build:

1. Move to n8n (your preferred stack)
2. Wire real WhatsApp via WAHA or Cloud API
3. Real Google Sheets logging via webhook
4. Real Calendly booking integration
5. Embed on scholarbaseacademy.com (Webeeteck pastes the snippet)
6. Knowledge base with their actual fee sheet, FAQs, admission docs

Reuse: the Sarah and Extractor prompts in `app/prompts.ts` carry over
1:1 to n8n. The qualification logic is the same.

---

## Cost

Gemini 2.0 Flash free tier: 15 requests per minute, 1,500 per day.
Each conversation turn = 2 requests (Sarah + Extractor). So free tier
covers ~750 demo conversations/day. More than enough for the pitch.

If you ever run out: enable billing on Google AI Studio. Flash is
~$0.10 per 1M input tokens — Scholar Base would burn maybe $2/month
in production.

---

## File map

```
app/
  layout.tsx       — root HTML shell
  page.tsx         — the demo UI
  globals.css      — Tailwind + custom styling
  prompts.ts       — Sarah + Extractor prompts (production-reusable)
  api/
    chat/route.ts     — server-side Gemini call (Sarah)
    extract/route.ts  — server-side Gemini call (lead extraction)
package.json
next.config.js
tailwind.config.js
tsconfig.json
.env.example
.gitignore
```
