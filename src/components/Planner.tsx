'use client';

import { useState } from 'react';

import { Icon, type IconName } from './icons';

type Kind = 'trop' | 'plant' | 'rece' | 'marin';

const TYPES: {
  id: Kind;
  label: string;
  sub: string;
  flow: number;
  heat: boolean;
  light: string;
  tip: string;
}[] = [
  {
    id: 'trop',
    label: 'Tropical comunitar',
    sub: 'neoni, guppy, gourami',
    flow: 4,
    heat: true,
    light: 'LED standard, 8 ore pe zi',
    tip: 'Lasă acvariul să se cicleze 3–4 săptămâni înainte de primii pești și adaugă-i treptat, câte un grup pe rând. Neonii se țin în cârd de cel puțin 10.',
  },
  {
    id: 'plant',
    label: 'Plantat',
    sub: 'accent pe plante vii',
    flow: 5,
    heat: true,
    light: 'LED pentru plante, 6–8 ore pe zi',
    tip: 'Plantele vii consumă nitrații și concurează algele. Pornește cu multe plante de la început și fertilizează moderat; CO₂ poți adăuga mai târziu.',
  },
  {
    id: 'rece',
    label: 'Apă rece',
    sub: 'carași Ryukin, Oranda',
    flow: 6,
    heat: false,
    light: 'LED standard, 8 ore pe zi',
    tip: 'Carașii produc multe deșeuri, așa că filtrarea contează mai mult decât la tropicali. Calculează spațiul cu generozitate: un caraș fancy adult are nevoie de mult loc.',
  },
  {
    id: 'marin',
    label: 'Marin',
    sub: 'pești clovn, corali',
    flow: 10,
    heat: true,
    light: 'LED marin (spectru albastru)',
    tip: 'Un acvariu marin cere mai multă răbdare: sare marină, refractometru pentru salinitate (1,023–1,025) și skimmer. Vino să discutăm înainte să cumperi.',
  },
];

const round = (x: number, step: number) => Math.round(x / step) * step;

export function Planner() {
  const [kind, setKind] = useState<Kind>('trop');
  const [vol, setVol] = useState(60);
  const t = TYPES.find((x) => x.id === kind)!;
  // Standard tank proportions: width ≈ 0.5 × length, height ≈ 0.58 × length.
  const L = Math.cbrt((vol * 1000) / 0.29);
  const dims = `${round(L, 5)} × ${round(L * 0.5, 5)} × ${round(L * 0.58, 5)} cm`;

  const rows: { ic: IconName; h: string; p: string; b: string }[] = [
    {
      ic: 'filter',
      h: 'Filtru',
      p: `debit de ~${t.flow}× volumul pe oră${vol > 150 ? '; extern pentru volume mari' : '; intern sau extern'}`,
      b: `${round(vol * t.flow, 50)} L/h`,
    },
    t.heat
      ? {
          ic: 'heat',
          h: 'Încălzitor cu termostat',
          p: kind === 'marin' ? 'stabil la 24–26 °C' : 'pentru 24–26 °C',
          b: `~${round(vol, 25)} W`,
        }
      : {
          ic: 'heat',
          h: 'Încălzitor',
          p: 'nu e necesar: carașii preferă apa rece, 18–22 °C',
          b: '—',
        },
    { ic: 'light', h: 'Iluminare', p: t.light, b: 'timer' },
    {
      ic: 'test',
      h: 'Teste și condiționator',
      p: `pH, nitriți, nitrați${kind === 'marin' ? ', salinitate' : ''}, săptămânal la început`,
      b: 'kit',
    },
    kind === 'marin'
      ? {
          ic: 'salt',
          h: 'Sare marină și skimmer',
          p: `pentru ${vol} L ai nevoie de aprox. ${Math.round(vol * 0.036)} kg sare la pornire`,
          b: `${Math.round(vol * 0.036)} kg`,
        }
      : {
          ic: 'cycle',
          h: 'Ciclare',
          p: 'bacterii nitrificatoare și răbdare înainte de primii pești',
          b: '3–4 săpt.',
        },
  ];

  return (
    <div className="planner">
      <div className="pl-form">
        <span className="pl-lbl" id="pl-type">
          Tipul acvariului
        </span>
        <div className="types" role="radiogroup" aria-labelledby="pl-type">
          {TYPES.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={kind === x.id}
              className={kind === x.id ? 'on' : undefined}
              onClick={() => setKind(x.id)}
            >
              {x.label}
              <small>{x.sub}</small>
            </button>
          ))}
        </div>
        <div className="vol">
          <label className="pl-lbl" htmlFor="vol">
            Volum
          </label>
          <output htmlFor="vol">
            {vol}
            <small>litri</small>
          </output>
        </div>
        <input
          id="vol"
          type="range"
          min={20}
          max={400}
          step={10}
          value={vol}
          onChange={(e) => setVol(Number(e.target.value))}
        />
        <div className="dims">aprox. {dims}</div>
      </div>
      <div>
        <div className="pl-out">
          {rows.map((r) => (
            <div className="pl-row" key={r.h}>
              <span className="ic">
                <Icon name={r.ic} />
              </span>
              <div>
                <h3>{r.h}</h3>
                <p>{r.p}</p>
              </div>
              <b>{r.b}</b>
            </div>
          ))}
        </div>
        <p className="pl-tip">{t.tip}</p>
      </div>
    </div>
  );
}
