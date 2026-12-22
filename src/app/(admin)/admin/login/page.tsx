import { redirect } from 'next/navigation';

import { LogoMark } from '@/components/Logo';
import { isAdmin } from '@/lib/auth';
import { login } from '../actions';

const ERRORS: Record<string, string> = {
  parola: 'Parola nu e corectă.',
  multe: 'Prea multe încercări. Încearcă din nou peste 15 minute.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string }>;
}) {
  if (await isAdmin()) redirect('/admin/');
  const { e } = await searchParams;
  return (
    <div className="login">
      <form action={login} className="login-card">
        <LogoMark size={56} />
        <h1>Panou Aquanick</h1>
        <p>Intră cu parola primită de la Technest Labs.</p>
        <label>
          Parola
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            autoFocus
          />
        </label>
        {e && ERRORS[e] && <p className="err">{ERRORS[e]}</p>}
        <button className="btn btn-brand wide" type="submit">
          Intră
        </button>
      </form>
    </div>
  );
}
