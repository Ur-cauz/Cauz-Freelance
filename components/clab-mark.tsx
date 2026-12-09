// C-LAB mark: the ring takes the text colour and the L takes the lime accent (plain Lagoon palette, see lagoon.css .lg-mk).
export function ClabMark({ className = "lg-mk" }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className} aria-hidden="true" focusable="false">
      <path className="c" d="M205.287 58.41 A104 104 0 1 0 205.287 197.59 A18 18 0 0 0 178.534 173.501 A68 68 0 1 1 178.534 82.499 A18 18 0 0 0 205.287 58.41 Z" />
      <path className="l" d="M116 78 Q130 78 130 92 V138 H160 Q174 138 174 152 Q174 166 160 166 H116 Q102 166 102 152 V92 Q102 78 116 78 Z M234 128 A14 14 0 1 1 206 128 A14 14 0 1 1 234 128 Z" />
    </svg>
  );
}
