'use client';

import Link from 'next/link';
import { useState } from 'react';

import { lei } from '@/lib/format';
import { CartLines, totals, useCart } from './cart';
import { Icon } from './icons';

type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'done'; name: string; code: string }
  | { kind: 'error'; msg: string };

export function ReservationForm({ holdHours, phone }: { holdHours: number; phone: string }) {
  const { lines, count, clear } = useCart();
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const { sum, unknown } = totals(lines);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '').trim();
    const tel = String(fd.get('phone') ?? '').trim();
    const errs = { name: name.length < 2, phone: tel.replace(/\D/g, '').length < 9 };
    setBad(errs);
    if (errs.name || errs.phone) return;
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/rezervare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: tel,
          email: String(fd.get('email') ?? '').trim(),
          message: String(fd.get('message') ?? '').trim(),
          website: String(fd.get('website') ?? ''),
          lines: lines.map((l) => ({ productId: l.productId, variant: l.variant, qty: l.qty })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) throw new Error(data.error || 'Nu am putut trimite rezervarea.');
      clear();
      setState({ kind: 'done', name: name.split(' ')[0], code: data.code ?? '' });
    } catch (err) {
      setState({
        kind: 'error',
        msg: err instanceof Error ? err.message : 'Nu am putut trimite rezervarea.',
      });
    }
  }

  if (state.kind === 'done')
    return (
      <div className="res-ok">
        <Icon name="check" />
        <h2>Mulțumim, {state.name}!</h2>
        <p>
          Am primit rezervarea{state.code ? ` nr. ${state.code}` : ''}. Te sunăm în cel mai scurt
          timp să confirmăm stocul. Produsele te așteaptă în magazin {holdHours} de ore de la
          confirmare.
        </p>
        <Link className="btn btn-brand" href="/produse/">
          Înapoi la produse
        </Link>
      </div>
    );

  if (!count)
    return (
      <div className="res-empty">
        <Icon name="bag" />
        <p>Lista de rezervare e goală. Apasă „Rezervă” pe produsele care te interesează.</p>
        <Link className="btn btn-brand" href="/produse/">
          Vezi produsele <Icon name="arrow" />
        </Link>
      </div>
    );

  return (
    <div className="res">
      <section className="res-list" aria-label="Produsele rezervate">
        <CartLines />
        <div className="res-tot">
          <span>Total estimat</span>
          <b>
            {sum ? lei(sum) : '—'}
            {unknown && <small> + produse cu preț în magazin</small>}
          </b>
        </div>
      </section>
      <form className="res-form" onSubmit={onSubmit} noValidate>
        <h2>Datele tale</h2>
        <label>
          Nume *
          <input
            name="name"
            autoComplete="name"
            maxLength={80}
            aria-invalid={bad.name || undefined}
            required
          />
        </label>
        <label>
          Telefon *
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            aria-invalid={bad.phone || undefined}
            required
          />
        </label>
        <label>
          E-mail <span className="opt">(opțional)</span>
          <input name="email" type="email" autoComplete="email" maxLength={120} />
        </label>
        <label>
          Mesaj <span className="opt">(opțional)</span>
          <textarea
            name="message"
            rows={3}
            maxLength={600}
            placeholder="De ex. când treci pe la magazin"
          />
        </label>
        <label className="hp" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        {(bad.name || bad.phone) && (
          <p className="err">Completează numele și un număr de telefon valid.</p>
        )}
        {state.kind === 'error' && (
          <p className="err">
            {state.msg} Poți suna și direct la {phone}.
          </p>
        )}
        <button className="btn btn-coral wide" type="submit" disabled={state.kind === 'sending'}>
          {state.kind === 'sending' ? 'Se trimite…' : 'Trimite rezervarea'} <Icon name="arrow" />
        </button>
        <p className="fine">
          Nu plătești nimic acum. Plătești și ridici produsele din magazin. Folosim datele doar ca
          să te contactăm despre rezervare (
          <Link href="/confidentialitate/">confidențialitate</Link>).
        </p>
      </form>
    </div>
  );
}
