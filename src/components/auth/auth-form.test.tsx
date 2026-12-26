// @vitest-environment jsdom
// Komponententest des Registrierformulars: Link zur Datenschutzerklärung vor „Registrieren“ (F-45).
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthForm } from './auth-form';

vi.mock('@/components/app/app-services', () => ({
  useAppServices: () => ({ auth: { listDemoAccounts: () => [] }, mode: 'supabase', user: null, authReady: true }),
}));
vi.mock('@/components/app/toast-provider', () => ({ useToast: () => vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }), useSearchParams: () => new URLSearchParams() }));

afterEach(cleanup);

describe('AuthForm', () => {
  it('F-45 AK3: beim Registrieren steht der Link zur Datenschutzerklärung vor dem Knopf, beim Anmelden nicht', () => {
    render(<AuthForm />);
    expect(screen.queryByRole('link', { name: 'Datenschutzerklärung' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Registrieren' }));
    const link = screen.getByRole('link', { name: 'Datenschutzerklärung' });
    expect(link.getAttribute('href')).toBe('/datenschutz');
    const submit = screen.getByRole('button', { name: 'Registrieren' });
    expect(link.compareDocumentPosition(submit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
