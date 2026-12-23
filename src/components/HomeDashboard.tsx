import { useState } from 'react';
import { Check, Copy, LogOut } from 'lucide-react';
import type { AuthSession, FeedbackMessage } from '../types/auth';
import { formatSessionDate, formatXp } from '../utils/validation';
import { FeedbackBanner } from './FeedbackBanner';

interface HomeDashboardProps {
  session: AuthSession;
  feedback: FeedbackMessage | null;
  onDismissFeedback: () => void;
  onLogout: () => void;
}

interface ChallengeStep {
  id: string;
  title: string;
  area: string;
  completed: boolean;
}

type StepFilter = 'all' | 'done' | 'pending';

const INITIAL_STEPS: readonly ChallengeStep[] = [
  {
    id: 'step-types',
    title: 'Tipagem estrita sem any para formulários, sessão e erros HTTP',
    area: 'TypeScript',
    completed: true,
  },
  {
    id: 'step-rhf',
    title: 'Validação com React Hook Form no modo onBlur e mensagens acessíveis',
    area: 'Formulário',
    completed: true,
  },
  {
    id: 'step-axios',
    title: 'Cliente Axios reutilizável com normalização 401, 409 e erro de rede',
    area: 'Serviço HTTP',
    completed: true,
  },
  {
    id: 'step-a11y',
    title: 'Navegação por teclado, foco visível e suporte a prefers-reduced-motion',
    area: 'Acessibilidade',
    completed: true,
  },
  {
    id: 'step-api',
    title: 'Conectar backend real via VITE_API_BASE_URL com VITE_USE_MOCK_API=false',
    area: 'Integração',
    completed: false,
  },
];

export function HomeDashboard({
  session,
  feedback,
  onDismissFeedback,
  onLogout,
}: HomeDashboardProps) {
  const [steps, setSteps] = useState<ChallengeStep[]>(() => [...INITIAL_STEPS]);
  const [filter, setFilter] = useState<StepFilter>('all');
  const [copiedToken, setCopiedToken] = useState<boolean>(false);

  const completedCount = steps.filter((step) => step.completed).length;
  const visibleSteps = steps.filter((step) => {
    if (filter === 'done') return step.completed;
    if (filter === 'pending') return !step.completed;
    return true;
  });

  const handleToggleStep = (stepId: string) => {
    setSteps((prev) =>
      prev.map((item) =>
        item.id === stepId ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleCopyToken = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(session.token);
      setCopiedToken(true);
      window.setTimeout(() => setCopiedToken(false), 2000);
    } catch {
      setCopiedToken(false);
    }
  };

  const maskedToken = `${session.token.slice(0, 16)}••••${session.token.slice(-6)}`;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      {feedback ? (
        <FeedbackBanner feedback={feedback} onDismiss={onDismissFeedback} />
      ) : null}

      <section
        aria-labelledby="dashboard-heading"
        className="rounded-xl border border-white/10 bg-[#262038] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-white/65">
              <span className="text-[#23DD7A]">Sessão ativa</span>
              <span aria-hidden="true">·</span>
              <span>{session.user.track}</span>
              <span aria-hidden="true">·</span>
              <span>
                {session.source === 'mock' ? 'Origem: Mock local' : 'Origem: API REST'}
              </span>
            </div>
            <h1
              id="dashboard-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Olá, {session.user.name}
            </h1>
            <p className="mt-1 text-sm text-white/70">
              {session.user.role} ·{' '}
              <span className="font-mono text-white/85">{session.user.email}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#E4105D] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#c90d52]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sair da conta</span>
          </button>
        </div>

        <dl className="grid grid-cols-1 divide-y divide-white/10 pt-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="pb-4 sm:pb-0 sm:pr-6">
            <dt className="text-xs font-medium text-white/60">Nível atual</dt>
            <dd className="mt-1.5 text-2xl font-bold tabular-nums text-white">
              Nível {session.user.level}
            </dd>
          </div>
          <div className="py-4 sm:px-6 sm:py-0">
            <dt className="text-xs font-medium text-white/60">Experiência acumulada</dt>
            <dd className="mt-1.5 text-2xl font-bold tabular-nums text-[#23DD7A]">
              {formatXp(session.user.xp)} XP
            </dd>
          </div>
          <div className="pt-4 sm:pl-6 sm:pt-0">
            <dt className="text-xs font-medium text-white/60">Desafios concluídos</dt>
            <dd className="mt-1.5 text-2xl font-bold tabular-nums text-white">
              {session.user.completedChallenges} projetos
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="checklist-heading"
          className="rounded-xl border border-white/10 bg-[#262038] p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="checklist-heading" className="text-lg font-bold text-white">
                Checklist do Desafio 04
              </h2>
              <p className="mt-1 text-sm text-white/65 tabular-nums">
                {completedCount} de {steps.length} requisitos validados
              </p>
            </div>

            <div
              role="group"
              aria-label="Filtrar itens do checklist"
              className="inline-flex items-center gap-1 self-start rounded-lg bg-[#1E192C] p-1"
            >
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'done', label: 'Concluídos' },
                  { id: 'pending', label: 'Pendentes' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  aria-pressed={filter === option.id}
                  className={`min-h-[34px] rounded-md px-3 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                    filter === option.id
                      ? 'bg-[#262038] text-white'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {visibleSteps.length === 0 ? (
            <p className="py-8 text-center text-sm text-white/65">
              Nenhum item encontrado para o filtro selecionado.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {visibleSteps.map((step) => (
                <li key={step.id} className="py-3.5">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={step.completed}
                      onChange={() => handleToggleStep(step.id)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/30 bg-[#1E192C] accent-[#23DD7A]"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm leading-snug ${
                          step.completed ? 'text-white/60 line-through' : 'text-white'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-white/50">
                        {step.area} · {step.completed ? 'Validado' : 'Pendente'}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="session-details-heading"
          className="rounded-xl border border-white/10 bg-[#262038] p-6 sm:p-8 lg:col-span-5"
        >
          <h2 id="session-details-heading" className="text-lg font-bold text-white">
            Detalhes da sessão
          </h2>
          <p className="mt-1 text-sm text-white/65">
            Metadados gerados após a autenticação bem-sucedida.
          </p>

          <dl className="mt-6 divide-y divide-white/10 text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-white/60">ID do usuário</dt>
              <dd className="font-mono text-xs text-white">{session.user.id}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-white/60">Persistência local</dt>
              <dd className="font-medium text-white">
                {session.persisted ? 'Ativa (localStorage)' : 'Somente memória'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-white/60">Expira em</dt>
              <dd className="tabular-nums text-white">
                {formatSessionDate(session.expiresAt)}
              </dd>
            </div>
            <div className="py-3">
              <dt className="text-white/60">Token de acesso</dt>
              <dd className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#1E192C] px-3 py-2">
                <span className="truncate font-mono text-xs text-white/85">
                  {maskedToken}
                </span>
                <button
                  type="button"
                  onClick={handleCopyToken}
                  aria-label="Copiar token de sessão"
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold text-[#23DD7A] transition-colors duration-150 hover:bg-white/5"
                >
                  {copiedToken ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
