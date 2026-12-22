'use client';

import { useState } from 'react';

import { Icon } from './icons';

/** Google Maps loads only after a click, so visitors get no third-party cookies until they ask for the map. */
export function MapEmbed({ query }: { query: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="map">
      {on ? (
        <iframe
          title="Harta până la Aquanick"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`}
        />
      ) : (
        <button type="button" className="map-ph" onClick={() => setOn(true)}>
          <Icon name="pin" />
          <b>Arată harta</b>
          <small>Se încarcă Google Maps</small>
        </button>
      )}
    </div>
  );
}
