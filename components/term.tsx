/**
 * A prose term with a hover definition: <Term tip="...">word</Term>.
 * Shares the bubble and highlight drawn by components/math-tips.tsx, so
 * prose terms and \tip math terms look and behave the same.
 */
export function Term({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="term" data-tip={tip} tabIndex={0}>
      {children}
    </span>
  );
}
