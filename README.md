# HypeCheck

Hackathon app · MNG304 Topic 10 · challenge F3: Investing because TikTok said so

## Who it is for
A student investment club (5 or so friends) deciding together where to put the club's money.

## The problem
Young investors pick stocks and coins from TikTok tips and group chats, so decisions follow hype and fear of missing out, not a plan or evidence. Among US Gen Z investors, 48% learn mainly from social media and 50% have invested out of FOMO (FINRA and CFA Institute, 2023).

## What the app does
- Main feature: a 4-step check of any tip before the club buys (hypothesis, evidence, risk, private vote), ending in a decision card that weighs a Hype score against an Evidence score.
- Second feature: bias warnings built from the course models (herding, confirmation bias, overconfidence, groupthink, risk vs. uncertainty), each with what to do next.

## Where the course models are in the app
| Step | Course model | What the user sees |
|---|---|---|
| 1. Hypothesis | Hypotheses and evidence | Writes "will… because… we are wrong if…"; warning when there is no way to be wrong |
| 2. Evidence | Confirmation bias | Evidence for and against, strong vs. weak sources; warning when nothing argues against |
| 3. Risk | Decisions under risk and uncertainty | Best / likely / worst case with chances, expected change, worst-case loss vs. what the club can afford; "uncertainty" label when chances are unknown |
| 4. Private vote | Group decisions and groupthink | Hidden pass-the-phone vote, random devil's advocate, reveal all at once; groupthink and overconfidence warnings |

## Live link
https://gruzdysmeinardas01.github.io/hackathon-mng304-modom/

## Built with
Claude (code), plain HTML, CSS and JavaScript in one `index.html`, browser storage (localStorage), GitHub, GitHub Pages. Real Stocktwits sentiment snapshot (9 Dec 2026) for the example tips, pulled by Claude through the Stocktwits connector. No API keys in the app.

## Tests
The decision logic (scores, warnings, verdict) has automated tests: run `npm test` (Node 18+, nothing to install).

## Team
Builder · Product lead · Researcher · Tester and video lead (first names only)

All data in this app is invented example data. This is a student project for practising group decisions, not investment advice.
