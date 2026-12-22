import React from 'react';

export const DocumentationPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)]">
          Documentation
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
          Protocol reference, QBER mathematics, noise modeling assumptions, and simulation boundaries.
        </p>
      </div>

      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
          1. BB84 Quantum State Encoding
        </h2>
        <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
          Alice encodes each random classical bit into a single-qubit quantum circuit using one of two conjugate bases:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                <th className="px-3 py-2">Basis</th>
                <th className="px-3 py-2">Bit 0 State</th>
                <th className="px-3 py-2">Bit 1 State</th>
                <th className="px-3 py-2">Qiskit Circuit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
              <tr>
                <td className="px-3 py-2 text-[var(--text-primary)]">Z (0)</td>
                <td className="px-3 py-2">|0⟩</td>
                <td className="px-3 py-2">|1⟩</td>
                <td className="px-3 py-2 text-[var(--text-secondary)]">id(0) or x(0)</td>
              </tr>
              <tr>
                <td className="px-3 py-2 text-[var(--text-primary)]">X (1)</td>
                <td className="px-3 py-2">|+⟩</td>
                <td className="px-3 py-2">|−⟩</td>
                <td className="px-3 py-2 text-[var(--text-secondary)]">h(0) or x(0); h(0)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
          2. Intercept-Resend &amp; QBER Threshold
        </h2>
        <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
          When Eve intercepts a qubit with probability p_eve, she guesses a measurement basis (50% chance of guessing wrong). Measuring in the wrong basis collapses Alice&apos;s superposition, producing a 50% bit-flip probability when Bob measures in Alice&apos;s basis. Thus, expected ideal QBER ≈ 25% × p_eve.
        </p>
        <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
          After basis sifting, Alice and Bob publicly compare a random verification sample (default 25%) and discard all revealed bits. Using the simplified Shor–Preskill reference threshold of 11.0%, sessions with observed QBER &lt; 11.0% are accepted (`SAFE`), while QBER &ge; 11.0% triggers `ABORT / INTRUSION DETECTED`. A 95% Wilson confidence interval is reported alongside QBER to illustrate finite-sample uncertainty; the educational verdict uses the observed point estimate rather than the upper bound.
        </p>
      </section>

      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
          3. Educational Scope &amp; Limitations
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-[var(--text-secondary)]">
          <li>
            Channel noise models single-qubit depolarizing error and symmetric readout error via Qiskit Aer; photon attenuation and detector dark counts are omitted.
          </li>
          <li>
            The 11.0% cutoff is an asymptotic reference benchmark and does not replace finite-key analysis, error correction, or privacy amplification.
          </li>
          <li>
            This simulator and its One-Time Pad demonstration are strictly educational and do not provide production-grade cryptographic security.
          </li>
        </ul>
      </section>
    </div>
  );
};
