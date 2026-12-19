import { useRef, useState } from 'react';
import { useGame } from '../game/useGame';

/** A hidden loot crate: hit it for a coin. Six are scattered across the page. */
export default function LootCrate({ id, className = '' }: { id: string; className?: string }) {
  const { crates, addCoin, openCrate } = useGame();
  const opened = crates.includes(id);
  const [bouncing, setBouncing] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  const hit = () => {
    if (opened) return;
    setBouncing(true);
    const r = ref.current?.getBoundingClientRect();
    addCoin(100, r ? r.left + r.width / 2 - 24 : undefined, r ? r.top - 8 : undefined);
    openCrate(id);
    window.setTimeout(() => setBouncing(false), 480);
  };

  return (
    <button
      ref={ref}
      type="button"
      className={`crate ${opened ? 'opened' : ''} ${bouncing ? 'bounce' : ''} ${className}`}
      onClick={hit}
      disabled={opened}
      aria-label={opened ? 'Loot crate (already opened)' : 'Loot crate: open it for a coin'}
      title={opened ? 'Looted' : 'Open me'}
    >
      <span aria-hidden="true">{opened ? '' : '</>'}</span>
      {bouncing && <span className="crate-coin" aria-hidden="true" />}
    </button>
  );
}
