# BTC Ledger — trend-gated single-slot long

An entry for make.fun's [BTC Ledger: Trade 3 Assets, Keep the Most BTC](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) bounty.

It reads one closed 15-minute candle per line on stdin and answers each with one decision, as the
`agent-fun/btc-ledger/v1` protocol requires. It starts from cash (1 BTC of paper money), commits at
most one third of total holdings to one asset at a time, and exits on a trend break or a trailing stop.

## Run it

```sh
node main.ts
```

The bot speaks the kit's line protocol on stdin/stdout. Nothing else is printed, no network is read
and no clock is consulted, so the two runs the grader makes always agree.

## Why this and not a fitted schedule

The practice window is one 288-step sample, and most of the leaderboard is a hindsight optimisation
fitted to it: dozens of entries there hold the identical score to the pBTC. The final window is
recorded *after* entries close, so a schedule replayed from the practice data cannot survive it.

Measured on the practice window, then on 40 zero-drift resamples of it and 80 synthesised windows
(rally / flat / bear / crash at matched volatility), this bot gives up some practice score for a floor
that a buy-and-hold does not have:

* practice window: score 0.950 (final 0.989 BTC, worst drawdown 3.95%)
* mean over all 120 windows: 1.03, 90th percentile 1.34
* buy-and-hold of all three assets averages 0.19 on a crash-shaped window; this holds about 1.00 there

The 0.3% fee is 0.3% of the traded amount, and a step's volatility is about 0.35%, so a bot that turns
over on every candle pays the fee far more often than it captures a move. Round trips are kept few:
31 trades over 288 steps on the practice window.

## Files

* `main.ts` — the bot, one file, erasable TypeScript (Node 22 runs it as it is)
* `STRATEGY.md` — how it decides, and the numbers behind the parameters
* `.makefun/owner.json` — the payout wallet that signed the entry
