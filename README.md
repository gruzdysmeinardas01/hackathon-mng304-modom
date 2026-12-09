# CashDash

Hackathon app · MNG304 Topic 10 · challenge F1: The bank young people skip

## Who it is for
A traditional bank's team (product, marketing or strategy) that wants to win young customers who open their first account in a fintech app.

## The problem
Young people open their first account in a fintech app, not at a traditional bank, and copying the app is not enough. Revolut had 68.3 million retail customers at the end of 2025 and gained 16 million new ones that year; over 63% joined through word of mouth or referrals (Revolut 2025 results, March 2026).

## What the app does
- Main feature: a 4-step analysis that ends in an opportunity card: what the bank can offer one group of young customers that a fintech app cannot easily copy.
- Customer side, "My plan": a savings game for the young customer. Set one goal (first-flat down payment, safety cushion, trip, car), log each month, keep a streak, earn XP and level up. Rewards at 25/50/75% are the bank's own "Win here" strengths from step 4 (e.g. a mortgage pre-check, a talk with a real adviser), so the game is something the fintech app cannot copy.
- Guided goal setup in 4 short screens (goal, income and essentials, deadline, plan) with a Reality meter: the monthly amount as a % of what is left after essentials, rated Realistic (up to 30%), Stretch (up to 60%), Risky (up to 100%) or Not realistic, with one tap to the earliest realistic date.
- Budget sectors (optional, "Find the money"): the customer enters spending per sector (groceries, cafés, shopping, fun, subscriptions...) and a deadline. The app works out the monthly saving, what % of income it is, and how many % to cut from each flexible sector to reach the goal on time (rent stays fixed). If the goal is impossible in time, it shows the shortest realistic deadline.
- Money With Friends: shared savings goals (trip, festival) with messages and reactions, shared costs split between friends, an opt-in streak ranking (by consistency, not money) and a friends' activity feed with kudos. Like Strava for money goals: friends cheer saving, not spending.
- Financial XP: XP for saving on plan and weekly money challenges, membership levels (Bronze, Silver, Gold, Platinum) with example partner perks and bank-only perks. Responsible behaviour is rewarded, never spending.
- A copycat check and other warnings built from the course models, each with what to do next.

## Where the course models are in the app
| Step | Course model | What the user sees |
|---|---|---|
| 1. Customers | Task environment: customers | Picks one customer group and up to 3 jobs to be done; the group changes what matters (importance) |
| 2. Competitors | Task environment: competitors | Rates the bank vs. the fintech app on 9 factors; each factor is labelled live: Win here / Match the basics / Nice extra / Leave to fintech |
| 3. Forces | Five Forces (new entrants, substitutes) and PESTEL: technology | Threat levels for new entrants and substitutes; each technology trend marked as opportunity, threat or both |
| 4. Opportunity | Opportunity discovery | Advantage map (importance × who is ahead), ranked openings, idea builder with a copycat warning and a word-of-mouth check |

## Live link
https://gruzdysmeinardas01.github.io/hackathon-mng304-modom/

## Built with
Claude (code), plain HTML, CSS and JavaScript in one `index.html`, browser storage (localStorage), GitHub, GitHub Pages. No API keys.

## Tests
The decision logic (quadrants, ranking, threat levels, warnings, verdict) has automated tests: run `npm test` (Node 18+, nothing to install).

## Team
MODOM · Builder · Product lead · Researcher · Tester and video lead (first names only)

The bank, the people and the ratings in this app are invented example data. The Revolut figures come from Revolut's 2025 results.
