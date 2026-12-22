'use client';

import type { ButtonHTMLAttributes } from 'react';
import { useFormStatus } from 'react-dom';

/** Submit button that shows the form is being sent (server actions give no other feedback). */
export function Submit({
  busy,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      {...props}
      disabled={pending || disabled}
      aria-busy={pending || undefined}
    >
      {pending && busy ? busy : children}
    </button>
  );
}
