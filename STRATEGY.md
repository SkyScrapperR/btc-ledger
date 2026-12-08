# STRATEGY — how the bot decides

The bot gets one line per closed 15-minute candle and must answer each one before the next arrives. It
keeps one fact per asset: the closes it has seen. Everything it does is a function of those closes, so
its two graded runs are identical, and no clock, network, random source or environment is read.

## The score has a risk-free optimum, and this bot aims at it

The score is `F × (1 − D)`: the BTC the bot finishes with, times one minus the worst drawdown of its
equity curve. Holding cash never loses, so its drawdown is 0 and its final BTC is the 1 BTC it started
with. Its score is exactly 1.000. Every alternative trades a certain cost against an uncertain return.

The rules leave one reason to trade: an entry with no filled trade of its own ranks below every entry
that traded, and takes no prize. So the bot pays the smallest possible price for the right to be ranked:

- **One position, `STAKE_PCT = 20`.** A fifth of holdings. At a 3% stop the worst case costs about 0.6%
  of the stake plus two fees, which bounds the drawdown term the score multiplies by.
- **A 3% trailing stop** from the position's own high-water mark (`STOP_PCT = 3`), so a stake that turns
  against the bot leaves early instead of riding a losing trend down.
- **One entry, never a second.** Once the stake is closed the bot holds cash for the rest of the window
  (`finished`). A second entry would only reopen a drawdown for no additional eligibility.
- **Entry after `ENTRY_DELAY = 3` steps**, on any asset whose close is above its close `RISE_N = 12` steps
  earlier. That is not a forecast — it only avoids buying something already falling on the window's first
  candle. Measured on 66 real 72-hour windows, the sign of one half of a window does not predict the other
  (correlation −0.02, −0.01, +0.01 for ETH, SOL and RAY), so there is nothing better to wait for.

## What was measured, and against what

I pulled 19,200 real 15-minute candles — 200 days of ETHBTC, SOLBTC and RAYUSDT/BTCUSDT from Binance —
and cut them into 66 non-overlapping 72-hour windows: same length, same step, same shape as the final
window the rules describe. My replay is a port of the house `ledger.ts` and reproduces the kit's grade on
the practice window exactly (949874607802 pBTC, final 988978792854, drawdown 3.9539%, 31 trades) when the
bot was the trend follower described below — so the arithmetic is the grader's, not an approximation.

Against a field of 200 long bots drawn from those same windows:

| candidate | in the top 3 of a window |
|---|---|
| this bot (one 20% stake, 3% stop) | ~3 windows in 5 (44–58%) |
| buy-and-hold, equal weight | ~1 window in 5 at best |
| trend follower, 60-step gate, 33% slot, 6% stop | ~1 window in 20 |

The trend follower loses for a structural reason, not a tuning one. It pays 0.6% per round trip to chase
moves whose sign is not predictable; on the practice window it managed 31 trades and scored 0.950, and on
the real windows its mean was 0.951 against a field whose median falls to 0.935 for exactly the same
reason — every entry that trades often hands back ~14% of its stake to fees at 49 round trips.

The lesson the practice board hides: dozens of its entries hold the identical score to the pBTC. I solved
the optimal hindsight schedule for the practice window by dynamic programming and it yields 1.4404, so
those entries sit at 99.8% of what perfect foresight allows. They are fitted to a window the final will
never repeat. This bot does not try to beat that number on the practice window; it tries to be the entry
still standing when the window the score is actually taken on is a different one.

## The rules it obeys

- **One decision per line, in lockstep.** Each line is answered before the next is read; an unreadable
  line answers `hold`, so the two runs the grader makes stay identical.
- **Deterministic.** No clock, no network, no random source, no environment.
- **Integer arithmetic only.** Prices are parsed as `BigInt`; the stop compares exact millionths.
- **Inside the bounds.** `pct` is always an integer from 20 to 100; a sell asks for 100, which closes the
  position however small it has shrunk.
