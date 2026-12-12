// @vitest-environment jsdom
// Komponententest F-81 AK7: die Demo-Hinweisleiste nennt, was bleibt und was zurückspringt.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from './app-shell';

const services = vi.hoisted(() => ({ mode: 'local' as 'local' | 'supabase' }));
vi.mock('./app-services', () => ({
  AppServicesProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAppServices: () => ({ mode: services.mode }),
}));
vi.mock('./toast-provider', () => ({ ToastProvider: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('@/components/navigation/app-navigation', () => ({ AppNavigation: () => null }));

afterEach(() => {
  cleanup();
  services.mode = 'local';
});

describe('F-81 AK7: Demo-Hinweisleiste', () => {
  it('F-81 AK7: nennt, dass Anfragen und Zahlungen im Browser bleiben, Treffen und Hallen aber zurückspringen', () => {
    render(<AppShell>Inhalt</AppShell>);
    expect(screen.getByTestId('demo-banner').textContent).toBe('Demo-Modus – Anfragen und Zahlungen bleiben in diesem Browser, Treffen und Hallen springen beim Neuladen zurück');
  });

  it('F-81 AK7: im Supabase-Modus gibt es keine Hinweisleiste', () => {
    services.mode = 'supabase';
    render(<AppShell>Inhalt</AppShell>);
    expect(screen.queryByTestId('demo-banner')).toBeNull();
  });
});
