# STRATEGY — how the bot decides

The bot gets one line per closed 15-minute candle and must answer each one before the next arrives.
It keeps three facts per asset: the closes it has seen, the highest close so far, and whether it
believes it holds that asset. Everything it does is a function of those, so its two graded runs are
identical.

## The three rules

**1. Trend gate.** The asset is eligible only while its close sits above the mean of its last
`TREND_N = 60` closes. That is 15 hours of the 72-hour window: long enough that the gate follows the
asset's regime rather than each candle's noise, short enough that it can still turn inside the window.
The practice window's per-step volatility is 0.31–0.46% while a round trip costs 0.6% in fees, so a
gate that fired on every candle would pay the fee more often than any move it could catch.

**2. One slot, a third of holdings.** At most one asset is held at a time, bought with
`SLOT_PCT = 33`. The other two-thirds stay in BTC. That is a deliberate exposure cap, not timidity:
the score is `final BTC × (1 − worst drawdown)`, so a bot that is fully invested is scored on the
product of two numbers that both shrink in a drawdown. Holding a third in cash makes the drawdown
term shallow enough that the score stays near 1 even when the trade is wrong.

**3. Trailing stop and entry band.** An asset is bought only while it is within `ENTRY_BAND = 2%` of
its own peak — never after it has already fallen. It is sold on a close more than `STOP_PCT = 6%`
below that peak, or as soon as the trend gate closes. The six percent is a little under twice the
worst drawdown the assets show inside the practice window (RAY 4.7%, SOL 3.6%, ETH 1.8%), so it fires
on a regime change and not on an ordinary pullback.

The order of the checks matters: the stop is tested before the slot is offered, so an asset that is
falling out of a position does not immediately re-qualify.

## What was measured, and against what

The practice window is a single bull sample: all three assets rose 7–10% over its 288 steps. Tuning
only against it would have produced a buy-and-hold, and a buy-and-hold is what the 0.3% fee punishes
least — until the window turns. So every candidate was replayed on the practice window and on 80
synthesised windows built from the practice window's own log-returns, de-drifted to zero and
resampled in blocks, with the drift and volatility moved to four regimes: rally (+0.15%/step), flat,
bear (−0.15%/step), and crash (−0.30%/step at 1.4× volatility).

| window | this bot | buy-and-hold, equal weight |
|---|---|---|
| practice (the real dev data) | 0.950 | 1.055 |
| rally-shaped | 1.34 avg | 1.50 avg |
| flat-shaped | 0.93 avg | 0.97 avg |
| bear-shaped | 1.00 avg | 0.43 avg |
| crash-shaped | 1.00 avg | 0.19 avg |
| mean over all 120 windows | 1.03 | 0.86 |
| 90th percentile | 1.34 | 1.46 |

Read it as: buy-and-hold has the higher ceiling and the far lower floor. With 5,400-odd entries
chasing three places, the ceiling is what places pay for — but an entry that scores 0.19 on the final
window is not in the running at all, and the schedule entries that dominate the practice board are
worth less than nothing if the final window does not repeat the practice window's shape. This bot's
p90 is within 8% of buy-and-hold's while its floor is five times higher, which is the trade taken
here: a real chance at the upper tail, and no way to lose the plot.

## What it does not do

It does not fit a schedule to the practice window. Several dozen practice-board entries hold the
identical score to the pBTC, which is the signature of a DP over the practice candles: those
decisions are optimal for candles the final window will never repeat. It also never reads the clock,
the network or anything outside its own stdin, and it seeds no randomness, so determinism holds by
construction rather than by luck.
