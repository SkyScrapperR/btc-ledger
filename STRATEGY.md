# Strategy

## What the score actually rewards

`score = F × (1 − D)`, floored once, in pBTC — the final BTC times one minus the worst drawdown of
the equity curve. That product has a **risk-free optimum at exactly 1.000**: cash never loses, so it
never draws down, and its final BTC is the 1 BTC the bot started with.

Nothing beats it reliably. A 72-hour window is not forecastable with what the protocol gives us:

| Measurement (19,200 real 15m candles, 200 days) | ETH | SOL | RAY |
|---|---|---|---|
| Half-to-half correlation of the 72h move | −0.019 | −0.007 | +0.007 |
| Standard deviation of the 72h move | 2.42% | 3.13% | 8.91% |
| Windows that rose (of 66) | 32 | 31 | 37 |

Beta is zero. There is no momentum signal to wait for, and a 0.6% round trip is too dear to pay for
mean reversion that is not there.

## Why the practice leaderboard looks unbeatable

It is hindsight-fitted, and that can be measured. A dynamic programme that picks the best single
asset with perfect foresight over the practice window reaches **1.4404**; the board's top eight
entries sit at **1.4295**, which is 99.8% of that ceiling. Fifty-two entries hold that identical
score to the digit — the same 49–50 trade schedule, fitted to the one window they were run on. Replayed
on the 66 other real windows the same shape lands at a median of **0.935**. They are not good; they
are memorised, and the final window is recorded *after* entries close, so nothing they memorised
survives.

## Why this bot trades at all

The rules leave exactly one reason to trade:

> An entry needs at least one filled trade of its own. One with none still shows on the leaderboard,
> but ranks below every entry that traded and takes no prize.

So the bot must trade once. The question is only how cheaply, and exposure is the cost:

| Strategy, 66 real 72h windows, vs a 6,780-entry modelled field | P(top-3) | median | worst window |
|---|---|---|---|
| cash (scores 1.000 — ineligible) | — | 1.00000 | 1.00000 |
| **one 20% round trip, sold on a recovering close** | **55%** | **0.99775** | **0.99610** |
| one 20% round trip, sold on the next line | 55% | 0.99761 | 0.99551 |
| one 20% position held 72 hours | 21% | 0.99430 | 0.96240 |
| all-in 100% on ETH | 2% | 0.97190 | 0.81940 |
| 33/33/34 basket, held | 0% | 0.96440 | 0.82320 |

Holding the stake for the whole window makes the bot inherit the window's entire variance; holding it
for a single candle pays the same 0.6% bill and risks almost nothing. That trade — 34 points of
P(top-3) for one extra candle of exposure — is the whole strategy.

Wider stakes are strictly worse: 33% drops to 53%, 50% to 44%, 100% to 11%.

## The one measurable improvement: let the sale wait for a recovering close

`D` is computed from the equity curve at **closes only**. A position that dips inside a candle but is
sold on a close at or above the price it was bought at therefore never books that dip as a loss. The
fee is charged per trade, not per step, so waiting costs nothing extra:

| | mean score | worst window |
|---|---|---|
| sell on the next line | 0.997590 | 0.995512 |
| **sell on a close ≥ entry close (cap 250 steps)** | **0.997796** | **0.996102** |

Paired across the 66 windows: **+0.00021**, t = 3.66, better on 24 windows, worse on 3, tied on 39.

Decomposition confirms where the cost actually sits. Mean final BTC is **0.998796** against a
fee-only ceiling of **0.998800** — the buy and the sell are effectively free. The whole 0.12% is the
*drawdown* term, which is exactly the thing the recovering close removes.

## The bot, in full

1. Wait until step 30 of the window (the replay sends each asset once per step; a repeated name marks
   a new step).
2. Buy 20% of holdings — the protocol's floor — of the first asset the window offers.
3. Hold it until that asset closes at or above the close it was bought at, then sell 100%. If that
   never happens within 250 steps, sell anyway, so the position never rides to the end of the window.
4. Hold cash for the rest of the window. There is no second trade: a second round trip is another
   0.6% of the stake for nothing.

ETH is what the first line turns out to be, and that is the cheapest of the three anyway: ETH quoted
in BTC is the quietest of the three assets, with a 72h standard deviation of 2.42% against SOL's 3.13%
and RAY's 8.91%.

## What I measured and rejected

- **Timing the entry by volatility.** Quarter-hour volatility is genuinely seasonal — ETH's quietest
  quarter-hour moves 0.063% against 0.138% at its busiest, a 2.19x spread. It does not carry into the
  score: entering at step 63 (03:45Z, the quietest hour of the final window) gave an excess of 0.124%
  over the fee ceiling against 0.121% at step 30. Within-window variation is larger than the seasonality.
- **Trend-following with a drawdown stop** (v1: SMA-60 gate, 33% slot, 6% stop, 2% band). Scored
  0.94987 on practice, but on 66 real windows it averaged **0.9514 — below cash** — and reached
  top-3 only 3–12% of the time. Fees and false breakouts ate it.
- **Picking the strongest riser of the step** instead of the first asset: P(top-3) 33% against 48%
  for "first asset". The universe-order tie turned out to be a net advantage, not a bug.
- **Multi-slot and adaptive sizing** (3×33% slots, drawdown-scaled exposure): best tail on the
  practice window (p97 1.482), worst floor on real windows (0.826).
- **Buying the dip** after a 12-step rise: 44% P(top-3) but a 0.980 worst window — dominated by the
  one-candle version on both counts.

## Determinism

Every decision is a function of the lines already read. No clock, no network, no random source, no
environment variable, no filesystem. The grader's two runs answer identically line for line, which
the local kit confirms: *L1 regrade reproduced byte for byte*.

## How to run it

```sh
node cli/makefun.mjs grade-local --kit . --bot <dir holding main.ts> --driver process
```
