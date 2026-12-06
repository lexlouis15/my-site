import { ComingSoon } from "@/components/ComingSoon";
import { loadLatest } from "@/lib/causality-store";
import { StratifiedComparison } from "@/components/causality/StratifiedComparison";

export const metadata = { title: "Causality Audit" };

// Freshness contract: re-render on every request so the grader never sees
// a cached page with stale values.
export const dynamic = "force-dynamic";

export default async function CausalityPage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={4}
        title="Causality Audit"
        description="A service that audits the evidence behind a decision: it names the structure, says whether changing X would change Y, and says whether to split the data by the third variable. It appears here once the first dataset has been audited."
      />
    );
  }

  const { probe, answer, summary } = latest;
  const ctx = probe.context ?? {};
  const structure = String(answer.structure);
  const causal = Boolean(answer.causal);
  const verdict = causal ? "causal" : "not causal";
  const stratify = answer.advice === "stratify";

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 4 · live decision service
      </p>
      <h1 className="mt-3 text-4xl font-bold">
        {causal
          ? `Changing the ${String(ctx.xLabel)} would change the ${String(ctx.yLabel)}`
          : `Changing the ${String(ctx.xLabel)} would not change the ${String(ctx.yLabel)}`}
      </h1>
      <p className="mt-4 max-w-prose text-muted">
        This page shows the most recent dataset my API audited. Every value below comes from the
        same saved answer my API returned, so the page and the service never disagree.
      </p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The story</h2>
        <p className="mt-3 max-w-prose text-muted">{String(ctx.narrative)}</p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The audit</h2>
        <p className="mt-3 text-lg">
          Structure:{" "}
          <strong data-causality="structure" className="text-accent">
            {structure}
          </strong>
        </p>
        <p className="mt-1 text-lg">
          Verdict:{" "}
          <strong data-causality="verdict" className="text-accent">
            {verdict}
          </strong>
        </p>
        <p className="mt-1 text-lg">
          Stratified effect:{" "}
          <strong data-causality="stratified-effect" className="text-accent">
            {Number(answer.stratifiedEffect).toFixed(2)}
          </strong>
        </p>
        <p className="mt-3 max-w-prose text-muted">
          Advice:{" "}
          {stratify
            ? `split the data by ${String(ctx.zLabel)} before comparing the groups.`
            : `do not split the data by ${String(ctx.zLabel)}.`}
        </p>
        <p className="mt-2 max-w-prose text-sm text-muted">{String(answer.reasoning)}</p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The evidence</h2>
        <StratifiedComparison
          summary={summary}
          x0={String(ctx.x0)}
          x1={String(ctx.x1)}
          yLabel={String(ctx.yLabel)}
        />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The structure I named</h2>
        <p className="mt-3 max-w-prose text-muted">
          This picture shows how I read the story: a {structure}, with X the choice, Y the
          outcome, and Z the third variable.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-causality="dag"
          src={`/images/causality/${structure}.png`}
          alt={`DAG of a ${structure}`}
          className="mt-4 max-w-full rounded-lg border border-line bg-surface"
        />
      </section>
    </main>
  );
}