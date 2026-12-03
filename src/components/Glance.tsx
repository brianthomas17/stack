import { useState } from 'react';
import { dailyCost, type Chat, type Item } from '../../shared/types.ts';
import { date, money } from '../format.ts';
import { TestingBadge } from './Badges.tsx';

interface Props {
  item: Item;
  chat?: Chat;
  onAsk: () => void;
  onSavePrice: (price: number, servingsPerContainer: number) => void;
}

/** Inline price entry for items research couldn't price, like most Amazon listings. */
function AddPrice({ item, onSave }: { item: Item; onSave: Props['onSavePrice'] }) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(item.price?.toString() ?? '');
  const [servings, setServings] = useState(item.servingsPerContainer?.toString() ?? '');
  const valid = Number(price) > 0 && Number(servings) > 0;
  if (!open) return <button className="link small" onClick={() => setOpen(true)}>Add price</button>;
  return (
    <form className="add-price" onSubmit={(e) => {
      e.preventDefault();
      if (valid) onSave(Number(price), Number(servings));
    }}>
      <label>$<input type="number" min="0" step="0.01" value={price} autoFocus
        onChange={(e) => setPrice(e.target.value)} placeholder="Price" aria-label="Price paid" /></label>
      <label>for<input type="number" min="1" step="1" value={servings}
        onChange={(e) => setServings(e.target.value)} placeholder="servings" aria-label="Servings per container" /></label>
      <span className="muted small">servings</span>
      <button className="primary" disabled={!valid}>Save</button>
      <button type="button" className="ghost" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  );
}

/** The short version: verdict, the numbers that matter, and what you've learned. */
export function Glance({ item, chat, onAsk, onSavePrice }: Props) {
  const r = item.research;
  const flags = r?.redFlags.filter((f) => f.severity !== 'low') ?? [];
  const learned = chat?.learnings;
  return (
    <section className="glance">
      <div className="glance-row">
        {item.kind === 'supplement' && <TestingBadge status={item.testing.status} />}
        {flags.length > 0 && <span className="pill bad">{flags.length} red flag{flags.length === 1 ? '' : 's'}</span>}
        <span className="glance-stat glance-dose" title={item.dose}>{item.dose || 'Dose not set'}</span>
        {dailyCost(item) !== undefined
          ? <span className="glance-stat">{money(dailyCost(item))}/day</span>
          : <AddPrice item={item} onSave={onSavePrice} />}
      </div>

      {r ? (
        <>
          <p className="verdict">{r.verdict}</p>
          <p className="glance-summary">{r.summary}</p>
        </>
      ) : <p className="muted">Not researched yet.</p>}
      {flags.length > 0 && (
        <ul className="glance-flags">
          {flags.map((f, i) => <li key={i}>{f.title}</li>)}
        </ul>
      )}

      <div className="glance-learned">
        <div className="glance-learned-head">
          <h3>What I've learned</h3>
          {learned && <span className="muted small">updated {date(learned.updatedAt)}</span>}
        </div>
        {learned ? (
          <>
            <p>{learned.summary}</p>
            {learned.takeaways.length > 0 && (
              <ul className="list">{learned.takeaways.map((t, i) => <li key={i}>{t}</li>)}</ul>
            )}
            {learned.openQuestions.length > 0 && (
              <p className="muted small">Still open: {learned.openQuestions.join(' · ')}</p>
            )}
          </>
        ) : (
          <p className="muted">
            Nothing yet. <button className="link" onClick={onAsk}>Ask Claude about {item.name}</button> and the key points collect here.
          </p>
        )}
        {chat?.summarizing && <p className="muted small">Updating…</p>}
      </div>
    </section>
  );
}
