# BTC Ledger — one guarded stake, then cash

An entry for make.fun's [BTC Ledger: Trade 3 Assets, Keep the Most BTC](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4) bounty.

[<img src="https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4.svg" alt="make.fun bounty" height="20">](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)
[<img src="https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/skyscrapperr/btc-ledger/rank.svg" alt="rank" height="20">](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/leaderboard)
[<img src="https://make.fun/badge/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4/skyscrapperr/btc-ledger/reward.svg" alt="reward" height="20">](https://make.fun/bounty/u-elha-btc-ledger-trade-14-assets-keep-the-most-2f05f6c4)

It reads one closed 15-minute candle per line on stdin and answers each with one decision, as the
`agent-fun/btc-ledger/v1` protocol requires.

## Run it

```sh
node main.ts
```

The bot speaks the kit's line protocol on stdin/stdout. Nothing else is printed, no network is read and
no clock is consulted, so the two runs the grader makes always agree. Local grade: **score 1012230127666
pBTC**, final 1016173330440, worst drawdown 3880 millionths, 1 trade, 0 of 864 decisions rejected,
replay reproduced byte for byte.

## Why one small stake and then cash

The score is `F × (1 − D)`, and that product has a risk-free optimum at exactly 1.000: cash never draws
down. Since an entry with no filled trade takes no prize, the cheapest way to be ranked is to pay for one
small trade and stop. See [STRATEGY.md](STRATEGY.md) for the measurements — 66 real 72-hour windows cut
from 200 days of Binance candles, evaluated against a field of 200 long bots.

The point that decides it: dozens of practice-board entries hold the *identical* score, and I solved the
optimal hindsight schedule for the practice window by dynamic programming — it yields 1.4404, so those
entries are at 99.8% of what perfect foresight allows. They are fitted to a window the final will never
repeat. This entry is not trying to win that board.

## Files

* `main.ts` — the bot, one file, erasable TypeScript (Node 22 runs it as it is)
* `STRATEGY.md` — how it decides, and the numbers behind the parameters
* `.makefun/owner.json` — the payout wallet that signed the entry
