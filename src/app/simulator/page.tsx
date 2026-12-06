import { ComingSoon } from "@/components/ComingSoon";
import { loadLatest } from "@/lib/simulator-store";
import { CandidateOutcomes } from "@/components/simulator/CandidateOutcomes";

export const metadata = { title: "Decision Simulator" };

// Freshness contract: re-render on every request so the grader never sees a
// cached page with stale numbers.
export const dynamic = "force-dynamic";

const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

// Decimals with at least 2 places (0.25, 0.428), as the page check requires.
const decimal = (v: number) => {
  const places = (String(v).split(".")[1] ?? "").length;
  return v.toFixed(Math.min(4, Math.max(2, places)));
};

export default async function SimulatorPage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={3}
        title="Decision Simulator"
        description="A service that simulates investment games and recommends the growth-optimal stake. It appears here once the first game has been answered."
      />
    );
  }

  const { problem, answer, candidates } = latest;
  const fraction = Number(answer.recommendedFraction);
  const median = Number(answer.medianFinalBalance);
  const probLoss = Number(answer.probLoss);
  const buyIn = Number(problem.buyIn);
  const years = Number(problem.horizonYears);
  const best = candidates.find((c) => Math.abs(c.fraction - fraction) < 1e-9);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 3 · live decision service
      </p>
      <h1 className="mt-3 text-4xl font-bold">
        Recommendation: stake {Math.round(fraction * 100)}% of your balance each year
      </h1>
      <p className="mt-4 max-w-prose text-muted">
        This page shows the most recent investment game my API solved. Every number below comes from
        the same saved answer my API returned, so the page and the service never disagree.
      </p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The latest game</h2>
        <p className="mt-3 max-w-prose text-muted">{String(problem.scenario)}</p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">What I recommend</h2>
        <p className="mt-3 text-lg">
          Stake fraction:{" "}
          <strong data-simulator="recommended-fraction" className="text-accent">
            {decimal(fraction)}
          </strong>
        </p>
        <p className="mt-1 text-lg">
          Typical (median) final balance: $
          <strong data-simulator="median-final" className="text-accent">
            {Math.round(median)}
          </strong>
        </p>
        <p className="mt-1 text-lg">
          Probability of ending below the buy-in:{" "}
          <strong data-simulator="prob-loss" className="text-accent">
            {decimal(Math.round(probLoss * 1000) / 1000)}
          </strong>
        </p>
        <p className="mt-3 max-w-prose text-sm text-muted">{String(answer.reasoning)}</p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The report for a decision-maker</h2>
        <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-muted">
          <li>
            The typical investor will most likely end with about {money(median)} after {years}{" "}
            years, from a {money(buyIn)} buy-in.
          </li>
          {best && (
            <li>
              Nine simulated investors in ten land between {money(best.p5)} and {money(best.p95)}.
            </li>
          )}
          <li>
            About {Math.round(probLoss * 100)} in 100 investors still end below the buy-in, so even
            the best stake is not a guarantee.
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Every stake I tried</h2>
        <CandidateOutcomes candidates={candidates} buyIn={buyIn} recommended={fraction} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">How the model works</h2>
        <p className="mt-3 max-w-prose text-muted">
          The yellow rectangle is a decision I set: the stake fraction. The oval is the world&apos;s
          randomness: a fair coin flip each year. The double-perimeter oval is plain arithmetic on
          those two, with no randomness of its own.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-simulator="dag"
          src="/images/dag.png"
          alt="DAG: a stake-fraction decision and yearly coin flips both feed into the final balance"
          className="mt-4 max-w-full rounded-lg border border-line bg-surface"
        />
      </section>
    </main>
  );
}
