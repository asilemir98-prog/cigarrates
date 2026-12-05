# Project memory

## Product intent & audience

- **QuitSmooth** — Expo (React Native, SDK 58, Expo Router) quit-smoking app built on gradual harm reduction, not cold-turkey abstinence.
- Audience: daily smokers who want to taper slowly; non-judgmental tone is core to positioning (most quit apps demand overnight abstinence).
- Core differentiator: micro-scientific bio-impact feedback — firing when the user smokes even 1 fewer than yesterday.

## Brand personality & voice

- Calm, encouraging, science-backed; explicitly anti-guilt ("One tap. No judgment.").
- Never penalizes overage; language frames slips as recalibration, not failure.
- Badges reward harm-reduction progress ("First 50 Avoided", "7-Day Steady Decline"), not streak perfection.

## Visual design & UX direction

- Clean, calming, modern; dark-mode supported; palette of deep blues, teals, warm neutrals; teal as primary action color with warm accents for SOS.
- Four tabs: Home, Craving SOS, Progress, Settings; onboarding shown first until complete.
- Home: large gradient card with circular progress ring (smoked ÷ baseline), one-tap "I smoked one" button, three stat tiles (money kept, mg tar avoided, hours of life gained), Body Recovery timeline card with checkmarks, warm-accented Craving SOS card.
- Logging opens a bottom-sheet trigger picker; insights appear as a fade-in gradient modal with category icon, bold title, scientific body with concrete numbers, single dismiss button.
- SVG line chart for trajectory forecasts; lucide icons.

## Decisions, constraints & rationale

- Supabase (Postgres) backend with RLS enabled; tables: `profile` (baseline_per_day, pack_price, currency, wake_hour, weekly_reduction, onboarding_complete, start_date), `cigarette_logs` (smoked_at, nullable trigger tag, note), `daily_targets` (per-date target/actual; recalibration overrides forward), `insights`, `milestones`. Open policies since no sign-in yet; on-device mirror keeps preview working without credentials.
- Tapering: compounded 10%/week drop from baseline; adaptive recalibration eases the next 7 days from an overage back onto the curve.
- Insight engine is deterministic rule-based (`lib/science.ts`) — zero latency, free, scientifically accurate; upgrade path is a Supabase Edge Function calling an LLM for personalized variants with rule engine as fallback.
- Recovery timeline modeled (20 min heart rate → 8 h blood oxygen → 48 h nicotine clearance → 2–12 wk cilia → 1 yr cardiac risk); later goal: make it *measured* via Health/Fit APIs.
- Craving SOS: 4-4-6-2 box-breathing visualizer (~3 min), trigger-keyed cognitive reframes, quick-log chips.
- Analytics: money saved (pack price ÷ 20 × avoided), tar/nicotine avoided, 11 min life expectancy per cigarette, 1/6/12-month trajectory forecasts.
- MVP complete: typecheck and production build pass.

## Open questions & assumptions

- No `.env`/Supabase credentials yet — data persists on-device until env vars are provided; cloud connection unverified.
- No auth/accounts yet; cross-device sync deferred.
- Roadmap next: LLM insight variants via Edge Function, server-side daily_targets writes, notifications (remaining-count, evening wind-down).
- Later: accounts + sync, RevenueCat premium tier, Apple Health/Google Fit integration.