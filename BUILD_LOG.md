## Day 1 — 2026-12-15
**Hours worked:** 4.0
**Shipped today:** Initialized TokenTrim (Next.js 16 + TypeScript + Tailwind), built the landing page and initial single-model calculator prototype, configured Vitest and GitHub Actions CI, pushed to a public repo, deployed to Vercel, and sent outreach for customer interviews.
**Learned:** Vitest 5 requires `@types/node` v22+, which conflicted with Next's default pin. Also learned Next.js 16 generates `LayoutProps` into `.next/types/`, so CI needs `next typegen` before `tsc --noEmit`.
**Stuck on:** CI `typecheck` failed on `Cannot find name 'LayoutProps'` on a fresh checkout; fixed by updating the `typecheck` script to `next typegen && tsc --noEmit`.
**Tomorrow:** Replace the 2-model prototype with a verified 6-provider pricing catalog (`PRICING_SOURCES.md` and `MODEL_TIERS.md`), build the deterministic cost engine with ordered non-double-counted levers, and write 5+ unit tests.