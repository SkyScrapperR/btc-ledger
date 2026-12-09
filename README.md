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
no clock is consulted, so the two runs the grader makes always agree. Local grade: **score 998734983601
pBTC**, final 999367291641, worst drawdown 632 millionths, 2 trades (one round trip), 0 of 864 decisions
rejected, replay reproduced byte for byte.

That grade is 669 millionths of pBTC better than the previous build's 998065846015, and the difference is
a real bug rather than a tuning: the sale used to be tested against the open of whichever candle line came
next, which after an ETH buy is **SOL's** — a different price in a different asset — so the exit condition
was true every time and the recovery rule never ran. The basis now comes from the target's own fill candle.

Submit it **with the transcripts bundle**, not just the repository: graded without `--bundle` this entry
reports `prize no` even though the score is identical, because the competition's `transcripts_required` gate
decides eligibility, not the score.

```sh
node cli/makefun.mjs submit --competition <slug> \
  --repo-url https://github.com/SkyScrapperR/btc-ledger --commit <sha> \
  --bundle <transcripts.tar.gz> --title "<name>" --keypair <keypair file>
```

## What makes this entry different from the ones above it on the board

Two properties, both measured on 66 real 72-hour windows cut from 200 days of candles:

**It always trades.** Zero trades is not a low score, it is no rank and no prize. Conditional strategies
skip windows: a dip-and-revert rule places no trade at all in 8 to 59 of 66 windows, where its 1.000000
score is worth nothing. This bot places **exactly 2 trades in all 66** windows — 0 windows with none.

**It is not fitted.** Ranking 252 configurations on half the sample and scoring the winner on the other
half: the fitted optimum loses 0.002028 out of sample and finishes *below* what ships. Ranked within each
half, the top-5 entry steps share 0 of 20 names with the other half. Every parameter here was reached by
rejecting alternatives, not by selecting a maximum.

## Why one small stake and then cash

The score is `F × (1 − D)`, and that product has a risk-free optimum at exactly 1.000: cash never draws
down. Since an entry with no filled trade takes no prize, the cheapest way to be ranked is to pay for one
small trade and stop. See [STRATEGY.md](STRATEGY.md) for the measurements — 66 real 72-hour windows cut
from 200 days of candles, evaluated against a field of 200 long bots.

The point that decides it: dozens of practice-board entries hold the *identical* score, and I solved the
optimal hindsight schedule for the practice window by dynamic programming — it yields 1.4404, so those
entries are at 99.8% of what perfect foresight allows. They are fitted to a window the final will never
repeat. This entry is not trying to win that board.

And it could not, even in principle: across the 66 real windows a 72-hour move reaches +43% — the return
1.43 would require — exactly **once**, on RAY, the most volatile asset. All-in from step 0 on any single
asset averages *below cash* (0.9723 ETH, 0.9642 SOL, 0.9391 RAY). Diversifying, averaging down and holding
to the end were each measured and each is worse than this one round trip; those tables are in STRATEGY.md.

## Files

* `main.ts` — the bot, one file, erasable TypeScript (Node 22 runs it as it is)
* `STRATEGY.md` — how it decides, and the numbers behind the parameters
* `.makefun/owner.json` — the payout wallet that signed the entry
