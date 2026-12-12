import { useMemo, useState } from 'react';
import { ArrowRight, Plus, RotateCcw, Users } from 'lucide-react';
import { calculateSettlement } from '../../utils/settlementEngine';
import type { Expense } from '../../types';

interface Person {
  id: string;
  name: string;
  initials: string;
  paid: string;
}

const startPeople: Person[] = [
  { id: 'you', name: 'You', initials: 'You', paid: '0' },
  { id: 'praveen', name: 'Praveen', initials: 'PS', paid: '3200' },
  { id: 'rohit', name: 'Rohit', initials: 'RP', paid: '1800' },
];

const roster: Omit<Person, 'paid'>[] = [
  { id: 'rahul', name: 'Rahul', initials: 'R' },
  { id: 'aman', name: 'Aman', initials: 'A' },
  { id: 'neha', name: 'Neha', initials: 'N' },
  { id: 'karan', name: 'Karan', initials: 'K' },
];

const inr = (value: number) =>
  `₹${value.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  })}`;

export const SettlementCalculator = () => {
  const [people, setPeople] = useState<Person[]>(startPeople);

  const updatePaid = (id: string, raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '').slice(0, 7);
    setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, paid: cleaned } : p)));
  };

  const addPerson = () => {
    const next = roster.find((r) => !people.some((p) => p.id === r.id));
    if (!next) return;
    setPeople((prev) => [...prev, { ...next, paid: '0' }]);
  };

  const reset = () => setPeople(startPeople);

  const result = useMemo(() => {
    const members = people.map((p) => p.id);
    const iso = new Date().toISOString();
    const expenses: Expense[] = people
      .filter((p) => Number(p.paid) > 0)
      .map((p) => ({
        id: `demo-${p.id}`,
        tripId: 'demo-trip',
        title: `Contribution by ${p.name}`,
        amount: Number(p.paid),
        category: 'Other',
        paidBy: { [p.id]: Number(p.paid) },
        createdBy: p.id,
        createdAt: iso,
        date: iso.slice(0, 10),
        time: '12:00',
        status: 'approved',
        votes: {},
        rejectReasons: {},
        version: 1,
        updatedAt: iso,
        updatedBy: p.id,
        participants: members,
      }));

    return calculateSettlement(members, expenses);
  }, [people]);

  const nameFor = (id: string) => people.find((p) => p.id === id)?.name ?? id;
  const initialsFor = (id: string) => people.find((p) => p.id === id)?.initials ?? id.slice(0, 2);

  const ranked = people
    .map((p) => ({ ...p, balance: result.balances[p.id] ?? 0 }))
    .sort((a, b) => b.balance - a.balance);

  const anyonePaid = people.some((p) => Number(p.paid) > 0);
  const canAdd = people.length < startPeople.length + roster.length;

  return (
    <div className="mk-calc" id="settlement-calculator">
      <div className="mk-calc__intro">
        <div className="mk-eyebrow" style={{ marginBottom: 14 }}>Try the logic. No signup.</div>
        <h2 className="mk-h2">
          Add what each person paid.
          <br />
          Watch the settle-up collapse.
        </h2>
        <p className="mk-lead">
          This is the same greedy minimizer that runs in the app, reduced to one shared group expense. Add people,
          change amounts, and see the fewest transfers needed.
        </p>
        <p className="mk-calc__hint">
          <Users aria-hidden="true" />
          {people.length} {people.length === 1 ? 'member' : 'members'} · split equally · updated live
        </p>
      </div>

      <div className="mk-calc__grid">
        <div className="mk-calc__panel">
          <div className="mk-calc__panel-head">
            <span>Who paid into the pool</span>
            <button type="button" className="mk-calc__reset" onClick={reset}>
              <RotateCcw aria-hidden="true" /> Reset
            </button>
          </div>

          <div className="mk-calc__people">
            {people.map((person) => (
              <label className="mk-member-row" key={person.id}>
                <span className="mk-avatar">{person.initials}</span>
                <span className="mk-member-row__name">{person.name}</span>
                <span className="mk-member-row__field">
                  <span aria-hidden="true">₹</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={person.paid}
                    onChange={(e) => updatePaid(person.id, e.target.value)}
                    placeholder="0"
                    aria-label={`Amount paid by ${person.name} in rupees`}
                    autoComplete="off"
                  />
                </span>
              </label>
            ))}
          </div>

          <div className="mk-calc__actions">
            <button type="button" className="mk-btn mk-btn--ghost mk-btn--sm" onClick={addPerson} disabled={!canAdd}>
              <Plus aria-hidden="true" /> Add a member
            </button>
            <div className="mk-calc__total">
              Pool <strong>{inr(result.totalExpense)}</strong>
            </div>
          </div>

          <p className="mk-calc__fine">
            In the app, every expense has its own payer and participant list, plus a majority approval vote. This demo
            simplifies all of that into one equal split to show the settlement math.
          </p>
        </div>

        <div className="mk-calc__result" aria-live="polite">
          <div className="mk-calc__result-head">
            <span>Live settlement</span>
            <span className="mk-calc__badge">{result.transactions.length} transfers</span>
          </div>

          {!anyonePaid ? (
            <div className="mk-calc__empty">
              <p>Add a contribution on the left to see how the debts resolve.</p>
            </div>
          ) : (
            <>
              <ul className="mk-calc__balances">
                {ranked.map((person) => (
                  <li key={person.id} className="mk-result__row">
                    <span className="mk-result__who">
                      <span className="mk-avatar mk-avatar--sm">{initialsFor(person.id)}</span>
                      {nameFor(person.id)}
                    </span>
                    <span
                      className={
                        person.balance > 0.01
                          ? 'mk-result__amount mk-result__amount--up'
                          : person.balance < -0.01
                            ? 'mk-result__amount mk-result__amount--down'
                            : 'mk-result__amount'
                      }
                    >
                      {person.balance > 0.01 ? '+' : ''}
                      {inr(person.balance)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mk-calc__divider" />

              <div className="mk-calc__result-head">
                <span>Settle up</span>
                <span className="mk-calc__badge">
                  {inr(result.perMember)} / person
                </span>
              </div>

              <ul className="mk-calc__transfers">
                {result.transactions.length === 0 && (
                  <li className="mk-calc__empty">
                    <p>Everyone paid their exact share — nothing to settle.</p>
                  </li>
                )}
                {result.transactions.map((tx, idx) => (
                  <li className="mk-transfer" key={`${tx.from}-${tx.to}-${idx}`}>
                    <span className="mk-transfer__from">{nameFor(tx.from)}</span>
                    <span className="mk-transfer__flow">
                      <span>{inr(tx.amount)}</span>
                      <ArrowRight aria-hidden="true" />
                    </span>
                    <span className="mk-transfer__to">{nameFor(tx.to)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
