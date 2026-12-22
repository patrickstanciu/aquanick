import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { saveSettingsForm } from '../actions';
import { Submit } from '../Submit';

export default async function SettingsAdmin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  await requireAdmin();
  const [sp, s] = await Promise.all([searchParams, getSettings()]);
  return (
    <>
      <h1>Contact și anunț</h1>
      <p className="sub">
        Datele de contact apar în antetul, subsolul și pagina de contact a site-ului. Anunțul apare
        într-o bandă colorată, sus, pe toate paginile.
      </p>
      {sp.ok && <p className="flash">Salvat. Modificarea apare pe site în câteva secunde.</p>}
      <form action={saveSettingsForm}>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Anunț pe site</h2>
          <div className="checks" style={{ marginBottom: 12 }}>
            <label>
              <input
                type="checkbox"
                name="announceOn"
                value="1"
                defaultChecked={s.announcement.on}
              />
              <span>
                Arată anunțul
                <small>De exemplu: „Între 24 și 27 decembrie magazinul e închis.”</small>
              </span>
            </label>
          </div>
          <label className="fld">
            Textul anunțului
            <input name="announceText" defaultValue={s.announcement.text} maxLength={200} />
          </label>
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Contact</h2>
          <div className="cols">
            <label className="fld">
              Telefon
              <input name="phone" defaultValue={s.phone} required maxLength={30} />
            </label>
            <label className="fld">
              E-mail <span className="muted">(opțional)</span>
              <input name="email" type="email" defaultValue={s.email} maxLength={120} />
            </label>
            <label className="fld">
              Adresa
              <input name="address" defaultValue={s.address} required maxLength={120} />
            </label>
            <label className="fld">
              Zona / orașul
              <input name="area" defaultValue={s.area} maxLength={120} />
            </label>
          </div>
          <label className="fld">
            Program
            <input
              name="hours"
              defaultValue={s.hours}
              maxLength={160}
              placeholder="ex. Luni–Vineri 10–19 · Sâmbătă 10–15 · Duminică închis"
            />
            <small>Gol = programul nu apare pe site.</small>
          </label>
          <div className="cols">
            <label className="fld">
              Instagram
              <input name="instagram" defaultValue={s.instagram} maxLength={200} />
            </label>
            <label className="fld">
              Facebook <span className="muted">(opțional)</span>
              <input name="facebook" defaultValue={s.facebook} maxLength={200} />
            </label>
          </div>
          <label className="fld" style={{ maxWidth: 260 }}>
            Câte ore păstrați o rezervare
            <input name="holdHours" type="number" min={1} max={240} defaultValue={s.holdHours} />
          </label>
        </div>
        <div className="savebar">
          <Submit className="btn btn-brand" busy="Se salvează…">
            Salvează
          </Submit>
        </div>
      </form>
    </>
  );
}
