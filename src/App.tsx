import { AuthCard } from './components/AuthCard';
import { BrandHero } from './components/BrandHero';
import { Header } from './components/Header';
import { HomeDashboard } from './components/HomeDashboard';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const {
    session,
    view,
    isSubmitting,
    feedback,
    login,
    register,
    logout,
    navigateTo,
    clearFeedback,
  } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-[#1E192C] text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#23DD7A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#151515]"
      >
        Pular para o conteúdo principal
      </a>

      <Header
        view={view}
        session={session}
        onNavigate={navigateTo}
        onLogout={logout}
      />

      <main id="main-content" className="flex flex-1 flex-col">
        {view === 'home' && session ? (
          <HomeDashboard
            session={session}
            feedback={feedback}
            onDismissFeedback={clearFeedback}
            onLogout={logout}
          />
        ) : (
          <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-16">
            <div className="lg:col-span-7">
              <BrandHero view={view} />
            </div>
            <div className="lg:col-span-5">
              <AuthCard
                view={view === 'register' ? 'register' : 'login'}
                isSubmitting={isSubmitting}
                feedback={feedback}
                onSubmitLogin={login}
                onSubmitRegister={register}
                onNavigate={navigateTo}
                onClearFeedback={clearFeedback}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 bg-[#151515]/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/55 sm:flex-row sm:px-6 lg:px-8">
          <p>DIO Auth · Desafio React &amp; TypeScript (trilha-react-desafio-4)</p>
          <p>React Hook Form · Axios · Acessibilidade WCAG AA</p>
        </div>
      </footer>
    </div>
  );
}
