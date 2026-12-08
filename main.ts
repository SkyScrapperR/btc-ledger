/**
 * BTC Ledger entry: trend-gated, single-slot, drawdown-guarded long.
 *
 * The engine gives a bot one line per candle and takes one decision back. Nothing here looks at
 * anything but the closes it has already been handed, so the replay and the live run agree (the
 * grader runs every entry twice and refuses one whose two runs differ).
 */
const STEP_MS = 15 * 60_000;

// Tunables. See STRATEGY.md for why these numbers.
const TREND_N = 60;          // steps in the SMA the trend gate compares the close against
const SLOT_PCT = 33;         // percent of total holdings committed to the one slot
const STOP_PCT = 6;          // trailing stop from the asset's own peak, in percent
const ENTRY_BAND = 2;        // only enter within this percent of the asset's peak

interface AssetState {
  hist: bigint[];   // closes seen for this asset, oldest first
  peak: bigint;     // the asset's highest close so far
  held: boolean;    // whether we believe we hold it
}

const state = new Map<string, AssetState>();

function readLine(line: string): { asset: string; c: bigint } | null {
  let v: unknown;
  try {
    v = JSON.parse(line);
  } catch {
    return null;
  }
  const o = v as { asset?: unknown; close?: unknown };
  if (typeof o.asset !== 'string' || typeof o.close !== 'string' || !/^[0-9]{1,20}$/.test(o.close)) return null;
  return { asset: o.asset, c: BigInt(o.close) };
}

/** The decision for one candle line. Anything unreadable answers hold, so the streams stay in lockstep. */
function decide(line: string): object {
  const candle = readLine(line);
  if (candle === null) return { action: 'hold' };
  const { asset, c } = candle;

  let s = state.get(asset);
  if (s === undefined) state.set(asset, (s = { hist: [], peak: 0n, held: false }));
  s.hist.push(c);
  if (c > s.peak) s.peak = c;

  if (s.hist.length < TREND_N) return { action: 'hold' };

  // Trend gate: the close above the mean of the last TREND_N closes.
  let sum = 0n;
  for (let i = s.hist.length - TREND_N; i < s.hist.length; i++) sum += s.hist[i]!;
  const trendUp = c * BigInt(TREND_N) > sum;

  // Trailing stop, from the asset's own peak, in millionths to stay in integers.
  const drop = ((s.peak - c) * 1_000_000n) / s.peak;

  if (s.held) {
    if (!trendUp || drop > BigInt(STOP_PCT * 10_000)) {
      s.held = false;
      return { action: 'sell', pct: 100 };
    }
    return { action: 'hold' };
  }

  // One slot: only the first asset to qualify gets filled, and it keeps the slot while it qualifies.
  let used = 0;
  for (const other of state.values()) if (other.held) used++;
  if (used > 0) return { action: 'hold' };
  if (!trendUp || drop > BigInt(ENTRY_BAND * 10_000)) return { action: 'hold' };

  s.held = true;
  return { action: 'buy', pct: SLOT_PCT };
}

/** Splits stdin on "\n" alone (the replay never sends "\r"), answering each line before reading on. */
async function* lines(): AsyncGenerator<string> {
  let rest = Buffer.alloc(0);
  for await (const chunk of process.stdin as AsyncIterable<Buffer>) {
    rest = rest.length === 0 ? chunk : Buffer.concat([rest, chunk]);
    for (let nl = rest.indexOf(0x0a); nl !== -1; nl = rest.indexOf(0x0a)) {
      yield rest.subarray(0, nl).toString('utf8');
      rest = rest.subarray(nl + 1);
    }
  }
  if (rest.length > 0) yield rest.toString('utf8');
}

for await (const line of lines()) {
  if (!process.stdout.write(`${JSON.stringify(decide(line))}\n`)) {
    await new Promise<void>((resolve) => process.stdout.once('drain', resolve));
  }
}

export {};
