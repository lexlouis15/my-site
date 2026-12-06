import { NextResponse } from "next/server";
import { saveLatest, type ProblemType } from "@/lib/reasoning-store";

export async function POST(req: Request) {
  const problem = await req.json().catch(() => null);
  if (!problem || typeof problem.type !== "string") {
    return NextResponse.json({ error: "expected a JSON problem" }, { status: 400 });
  }

  let answer: Record<string, any> | undefined;

  if (problem.type === "syllogism") {
    // Station 2.1: the one-way street as a lookup.
    const forms: Record<string, { verdict: string; fallacy?: string }> = {
      "A": { verdict: "valid" }, // affirming the antecedent
      "not-B": { verdict: "valid" }, // denying the consequent
      "B": { verdict: "invalid", fallacy: "affirming the consequent" },
      "not-A": { verdict: "invalid", fallacy: "denying the antecedent" },
    };
    answer = forms[problem.observation?.asserts];
  }

  if (problem.type === "plausibility") {
    // Station 2.3: the counting method with 10,000 imaginary cases.
    const { baseRate, hitRate, falseAlarmRate } = problem;
    const N = 10000;
    const trueFlags = N * baseRate * hitRate;
    const falseFlags = N * (1 - baseRate) * falseAlarmRate;
    answer = { posterior: trueFlags / (trueFlags + falseFlags) };
  }

  if (problem.type === "bernoulli") {
    // Station 2.4: support, expected payoff, and P(X = x) from theta.
    const { theta, payoffs, probabilityOf } = problem;
    answer = {
      support: [0, 1],
      expectedValue: theta * payoffs.onSuccess + (1 - theta) * payoffs.onFailure,
      probabilityStatement: probabilityOf === 1 ? theta : 1 - theta,
    };
  }

  if (answer === undefined) {
    return NextResponse.json({ error: "unknown problem type" }, { status: 400 });
  }

  try {
    await saveLatest(problem.type as ProblemType, problem, answer);
  } catch (err) {
    console.error("saveLatest failed:", err);
  }
  return NextResponse.json(answer);
}
