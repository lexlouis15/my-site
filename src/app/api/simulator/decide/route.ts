import { NextResponse } from "next/server";
import { saveLatest, type CandidateSummary } from "@/lib/simulator-store";

const INVESTORS = 20_000;

// Final balance at a sorted-position fraction (0.5 = median).
function at(sorted: Float64Array, p: number): number {
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

export async function POST(req: Request) {
  const problem = await req.json().catch(() => null);
  const { upPct, downPct, horizonYears, buyIn, candidateFractions } = problem ?? {};

  if (
    typeof upPct !== "number" ||
    typeof downPct !== "number" ||
    typeof horizonYears !== "number" ||
    typeof buyIn !== "number" ||
    !Array.isArray(candidateFractions) ||
    candidateFractions.length === 0 ||
    !candidateFractions.every((f: unknown) => typeof f === "number") ||
    horizonYears < 1
  ) {
    return NextResponse.json({ error: "expected an investment-game problem" }, { status: 400 });
  }

  const up = upPct / 100;
  const down = downPct / 100;
  const years = Math.floor(horizonYears);

  // Node 1: the coin flips. One heads-count per investor, shared by every
  // candidate stake so the comparison is fair (same simulated worlds).
  const heads = new Uint16Array(INVESTORS);
  for (let i = 0; i < INVESTORS; i++) {
    let k = 0;
    for (let t = 0; t < years; t++) if (Math.random() < 0.5) k++;
    heads[i] = k;
  }

  // Node 2: the final balance is plain arithmetic on the flips and the stake.
  const candidates: CandidateSummary[] = [];
  for (const f of candidateFractions as number[]) {
    const finals = new Float64Array(INVESTORS);
    let below = 0;
    for (let i = 0; i < INVESTORS; i++) {
      const k = heads[i];
      const balance =
        buyIn * Math.pow(1 + f * up, k) * Math.pow(1 - f * down, years - k);
      finals[i] = balance;
      if (balance < buyIn) below++;
    }
    finals.sort();
    candidates.push({
      fraction: f,
      p5: Math.round(at(finals, 0.05)),
      p25: Math.round(at(finals, 0.25)),
      median: Math.round(at(finals, 0.5)),
      p75: Math.round(at(finals, 0.75)),
      p95: Math.round(at(finals, 0.95)),
      probLoss: below / INVESTORS,
    });
  }

  // Recommend the stake whose MEDIAN final balance is highest.
  let best = candidates[0];
  for (const c of candidates) if (c.median > best.median) best = c;

  const answer = {
    recommendedFraction: best.fraction,
    medianFinalBalance: best.median,
    probLoss: Math.round(best.probLoss * 1000) / 1000,
    reasoning:
      `Of the ${candidates.length} stakes simulated, staking ` +
      `${Math.round(best.fraction * 100)}% each year left the typical investor ` +
      `with the most: about $${best.median.toLocaleString("en-US")} after ` +
      `${years} years, from a $${buyIn.toLocaleString("en-US")} buy-in. ` +
      `${Math.round(best.probLoss * 100)}% of simulated investors still ended ` +
      `below the buy-in.`,
  };

  try {
    await saveLatest(problem, answer, candidates);
  } catch (err) {
    console.error("saveLatest failed:", err);
  }
  return NextResponse.json(answer);
}
