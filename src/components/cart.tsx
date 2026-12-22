'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { lei } from '@/lib/format';
import { Icon } from './icons';

export interface CartLine {
  productId: string;
  slug: string;
  name: string;
  variant: string;
  price: number | null;
  image: string | null;
  qty: number;
}

interface CartApi {
  lines: CartLine[];
  count: number;
  add: (line: Omit<CartLine, 'qty'>, qty?: number) => void;
  setQty: (index: number, qty: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const KEY = 'aqn-rezervare';
const MAX_QTY = 99;
const Ctx = createContext<CartApi | null>(null);

/* The cart lives in localStorage, read through useSyncExternalStore so server and client agree on the first render. */
const listeners = new Set<() => void>();
let snapshot: CartLine[] | null = null;

function read(): CartLine[] {
  if (snapshot) return snapshot;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    snapshot = Array.isArray(parsed)
      ? parsed.filter((l) => l && typeof l.productId === 'string' && l.qty > 0)
      : [];
  } catch {
    snapshot = [];
  }
  return snapshot!;
}
function write(lines: CartLine[]) {
  snapshot = lines;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* private mode: the cart still works for this page view */
  }
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      snapshot = null;
      cb();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}
const EMPTY: CartLine[] = [];

export function CartProvider({ children }: { children: React.ReactNode }) {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY);
  const [open, setOpen] = useState(false);

  const add = useCallback((line: Omit<CartLine, 'qty'>, qty = 1) => {
    const cur = read();
    const i = cur.findIndex((l) => l.productId === line.productId && l.variant === line.variant);
    if (i >= 0)
      write(
        cur.map((l, j) => (j === i ? { ...l, ...line, qty: Math.min(MAX_QTY, l.qty + qty) } : l)),
      );
    else write([...cur, { ...line, qty: Math.min(MAX_QTY, qty) }]);
  }, []);
  const setQty = useCallback((index: number, qty: number) => {
    const cur = read();
    write(
      qty < 1
        ? cur.filter((_, j) => j !== index)
        : cur.map((l, j) => (j === index ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
    );
  }, []);
  const clear = useCallback(() => write([]), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  const value = useMemo(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      add,
      setQty,
      clear,
      open,
      setOpen,
    }),
    [lines, add, setQty, clear, open],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}

export function totals(lines: CartLine[]) {
  const known = lines.filter((l) => l.price != null);
  return {
    sum: known.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0),
    unknown: known.length < lines.length,
  };
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button
      className="cart-btn"
      type="button"
      onClick={() => setOpen(true)}
      aria-label={`Lista de rezervare, ${count} produse`}
    >
      <Icon name="bag" />
      <span className="lbl">Rezervare</span>
      <span className="n" data-z={count ? undefined : '1'}>
        {count}
      </span>
    </button>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty } = useCart();
  return (
    <ul className={`lines${compact ? ' compact' : ''}`}>
      {lines.map((l, i) => (
        <li key={`${l.productId}|${l.variant}`} className="li">
          {l.image ? (
            <Image src={l.image} alt="" width={64} height={64} />
          ) : (
            <span className="ph">
              <Icon name="fish" />
            </span>
          )}
          <div>
            <Link href={`/produs/${l.slug}/`}>{l.name}</Link>
            <small>
              {l.variant ? `${l.variant} · ` : ''}
              {l.price != null ? lei(l.price) : 'preț în magazin'}
            </small>
          </div>
          <div className="qty">
            <button
              type="button"
              onClick={() => setQty(i, l.qty - 1)}
              aria-label={`Mai puțin: ${l.name}`}
            >
              −
            </button>
            <span>{l.qty}</span>
            <button
              type="button"
              onClick={() => setQty(i, l.qty + 1)}
              aria-label={`Mai mult: ${l.name}`}
            >
              +
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function CartDrawer({ holdHours }: { holdHours: number }) {
  const { lines, count, open, setOpen } = useCart();
  const { sum, unknown } = totals(lines);
  return (
    <>
      <div
        className={`scrim${open ? ' open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`drawer${open ? ' open' : ''}`}
        aria-label="Lista de rezervare"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="dr-h">
          <h2>Lista de rezervare</h2>
          <button className="x" type="button" onClick={() => setOpen(false)} aria-label="Închide">
            <Icon name="x" />
          </button>
        </div>
        <div className="dr-b">
          {count ? (
            <>
              <p className="dr-info">
                <Icon name="info" />
                <span>
                  Rezervi online, plătești și ridici din magazin. Produsele te așteaptă {holdHours}{' '}
                  de ore.
                </span>
              </p>
              <CartLines compact />
            </>
          ) : (
            <div className="dr-empty">
              <Icon name="bag" />
              <p>
                Lista e goală.
                <br />
                Apasă „Rezervă” pe produsele din catalog.
              </p>
            </div>
          )}
        </div>
        {count > 0 && (
          <div className="dr-f">
            <div className="tot">
              <span>
                {count} {count === 1 ? 'produs' : 'produse'}
              </span>
              <b>
                {sum ? `${lei(sum)}${unknown ? ' + restul în magazin' : ''}` : 'preț în magazin'}
              </b>
            </div>
            <Link className="btn btn-coral wide" href="/rezervare/" onClick={() => setOpen(false)}>
              Continuă rezervarea <Icon name="arrow" />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

export function AddToCart({
  product,
  withQty = false,
}: {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number | null;
    image: string | null;
    variants: { name: string; price: number | null }[];
  };
  withQty?: boolean;
}) {
  const { add, setOpen } = useCart();
  const [variant, setVariant] = useState(product.variants[0]?.name ?? '');
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const v = product.variants.find((x) => x.name === variant);

  function onAdd() {
    add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        variant,
        price: v ? v.price : product.price,
        image: product.image,
      },
      qty,
    );
    setDone(true);
    window.setTimeout(() => setDone(false), 1600);
    if (withQty) setOpen(true);
  }

  return (
    <div className={`atc${withQty ? ' big' : ''}`}>
      {product.variants.length > 0 && (
        <select value={variant} onChange={(e) => setVariant(e.target.value)} aria-label="Variantă">
          {product.variants.map((x) => (
            <option key={x.name} value={x.name}>
              {x.name}
              {x.price != null ? ` – ${lei(x.price)}` : ''}
            </option>
          ))}
        </select>
      )}
      <div className="atc-row">
        {withQty && (
          <div className="qty">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Mai puțin"
            >
              −
            </button>
            <span aria-live="polite">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              aria-label="Mai mult"
            >
              +
            </button>
          </div>
        )}
        <button className={`add${done ? ' done' : ''}`} type="button" onClick={onAdd}>
          <Icon name={done ? 'check' : 'plus'} />
          {done ? 'Adăugat' : withQty ? 'Adaugă la rezervare' : 'Rezervă'}
        </button>
      </div>
    </div>
  );
}
