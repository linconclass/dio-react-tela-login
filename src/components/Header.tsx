import type { AuthSession, AuthView } from '../types/auth';

interface HeaderProps {
  view: AuthView;
  session: AuthSession | null;
  onNavigate: (nextView: AuthView) => void;
  onLogout: () => void;
}

export function Header({ view, session, onNavigate, onLogout }: HeaderProps) {
  const isAuthenticated = session !== null;

  return (
    <header className="w-full border-b border-white/10 bg-[#151515]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate(isAuthenticated ? 'home' : 'login')}
          className="shrink-0 whitespace-nowrap text-left text-2xl font-bold tracking-tight text-white transition-opacity duration-150 hover:opacity-90"
        >
          dio<span className="text-[#E4105D]">.</span>
        </button>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 text-sm font-medium text-white/75 sm:flex"
        >
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-current={view === 'home' ? 'page' : undefined}
              className={`shrink-0 whitespace-nowrap py-1 transition-colors duration-150 ${
                view === 'home'
                  ? 'border-b-2 border-[#23DD7A] text-white'
                  : 'hover:text-white'
              }`}
            >
              Painel
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                aria-current={view === 'login' ? 'page' : undefined}
                className={`shrink-0 whitespace-nowrap py-1 transition-colors duration-150 ${
                  view === 'login'
                    ? 'border-b-2 border-[#E4105D] text-white'
                    : 'hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                aria-current={view === 'register' ? 'page' : undefined}
                className={`shrink-0 whitespace-nowrap py-1 transition-colors duration-150 ${
                  view === 'register'
                    ? 'border-b-2 border-[#E4105D] text-white'
                    : 'hover:text-white'
                }`}
              >
                Criar conta
              </button>
            </>
          )}
        </nav>

        <div className="flex shrink-0 items-center">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/40 hover:bg-white/5"
            >
              Sair
            </button>
          ) : view === 'login' ? (
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#E4105D] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#c90d52]"
            >
              Criar conta
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:border-white/40 hover:bg-white/5"
            >
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
