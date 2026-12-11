import type { OutcomeIcon } from '../../data/toolbox';

const TICKET =
  'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z';

const SHIELD =
  'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z';

/** Base e marca de cada ícone, a partir dos lucide ticket-* (cupons) e shield-* (awesome-security). */
const GLYPHS: Record<OutcomeIcon, { base: string; mark: string }> = {
  'ticket-check': { base: TICKET, mark: 'm9 12 2 2 4-4' },
  ticket: { base: TICKET, mark: 'M13 5v2m0 10v2m0-8v2' },
  'ticket-x': { base: TICKET, mark: 'm9.5 9.5 5 5m-5 0 5-5' },
  'shield-check': { base: SHIELD, mark: 'm9 12 2 2 4-4' },
  'shield-alert': { base: SHIELD, mark: 'M12 8v4m0 4h.01' },
  'shield-x': { base: SHIELD, mark: 'm14.5 9.5-5 5m0-5 5 5' }
};

export function OutcomeGlyph({ icon }: { icon: OutcomeIcon }) {
  const { base, mark } = GLYPHS[icon];
  return (
    <svg className={`outcome__icon is-${icon}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={base} />
      <path d={mark} />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect width="14" height="14" x="8" y="8" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
