'use client';
import { useFormStatus } from 'react-dom';
export function Submit({ children, busy }: { children: React.ReactNode; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      aria-live="polite"
      aria-disabled={pending}
      disabled={pending}
      onFocus={(event) => {
        const button = event.currentTarget;
        if (button.matches(':focus-visible'))
          requestAnimationFrame(() =>
            button.scrollIntoView({ block: 'center', behavior: 'instant' }),
          );
      }}
    >
      {pending ? busy : children}
    </button>
  );
}
