import { phoneHref } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { Icon } from './icons';
import { MapEmbed } from './MapEmbed';

const QUERY = 'Strada Bogdan Petriceicu Hașdeu 61, Constanța';

export function MapBlock({
  settings,
  heading = 'h2',
}: {
  settings: Settings;
  heading?: 'h1' | 'h2';
}) {
  const H = heading;
  return (
    <div className="contact">
      <div className="ct-txt">
        <span className="kicker">Vizitează-ne</span>
        <H>
          Te așteptăm <em>la Aquanick</em>.
        </H>
        <ul className="ct-list">
          <li>
            <Icon name="pin" />
            <div>
              <b>{settings.address}</b>
              <span>{settings.area}</span>
            </div>
          </li>
          <li>
            <Icon name="phone" />
            <div>
              <b>
                <a href={phoneHref(settings.phone)}>{settings.phone}</a>
              </b>
              <span>sună-ne pentru stocul zilei sau o rezervare</span>
            </div>
          </li>
          {settings.hours && (
            <li>
              <Icon name="clock" />
              <div>
                <b>Program</b>
                <span>{settings.hours}</span>
              </div>
            </li>
          )}
          {settings.instagram && (
            <li>
              <Icon name="ig" />
              <div>
                <b>
                  <a href={settings.instagram} target="_blank" rel="noopener">
                    @aquanick_petshop
                  </a>
                </b>
                <span>noutăți și stoc nou, în fiecare săptămână</span>
              </div>
            </li>
          )}
        </ul>
        <div className="hero-ctas">
          <a
            className="btn btn-coral"
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(QUERY)}`}
            target="_blank"
            rel="noopener"
          >
            Cum ajungi <Icon name="arrow" />
          </a>
          <a className="btn btn-ghost" href={phoneHref(settings.phone)}>
            Sună acum
          </a>
        </div>
      </div>
      <MapEmbed query={QUERY} />
    </div>
  );
}
