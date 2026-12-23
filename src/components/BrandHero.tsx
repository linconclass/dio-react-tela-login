import type { AuthView } from '../types/auth';
import { AUTH_API_CONFIG } from '../services/api';

interface BrandHeroProps {
  view: AuthView;
}

const HIGHLIGHTS = [
  {
    title: 'Validação tipada com React Hook Form',
    description:
      'Verificação em tempo real no evento onBlur, regras reutilizáveis em TypeScript estrito e mensagens acessíveis por campo.',
  },
  {
    title: 'Tratamento explícito de respostas HTTP',
    description:
      'Normalização de falhas 401 (credenciais inválidas), 409 (e-mail duplicado) e indisponibilidade de rede via Axios.',
  },
  {
    title: 'Persistência de sessão configurável',
    description:
      'Controle opcional em localStorage para manter o acesso ativo entre recarregamentos e encerramento seguro no logout.',
  },
] as const;

export function BrandHero({ view }: BrandHeroProps) {
  const isRegister = view === 'register';

  return (
    <section aria-labelledby="hero-heading" className="flex flex-col justify-center">
      <div className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-white/65">
        <span className="text-[#23DD7A]">Trilha React</span>
        <span aria-hidden="true">·</span>
        <span>Desafio 04</span>
        <span aria-hidden="true">·</span>
        <span>
          {AUTH_API_CONFIG.useMockApi ? 'Modo mock local ativo' : 'API REST configurada'}
        </span>
      </div>

      <h1
        id="hero-heading"
        className="max-w-xl text-balance text-3xl font-bold leading-[1.14] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
      >
        {isRegister ? (
          <>
            Comece sua jornada com{' '}
            <span className="text-[#E4105D]">React e TypeScript</span> em projetos reais.
          </>
        ) : (
          <>
            A plataforma para você aprender com experts e{' '}
            <span className="text-[#E4105D]">evoluir seu código</span> todos os dias.
          </>
        )}
      </h1>

      <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-white/75">
        {isRegister
          ? 'Crie sua conta de demonstração para testar o fluxo completo de cadastro, validação de senha forte, detecção de e-mail duplicado e autenticação imediata.'
          : 'Acesse sua conta para validar o fluxo de login com React Hook Form, tipagem estrita sem any, estados de carregamento acessíveis e tratamento de erros de API.'}
      </p>

      <div className="mt-10 divide-y divide-white/10 border-t border-white/10">
        {HIGHLIGHTS.map((item) => (
          <div key={item.title} className="py-4">
            <h2 className="text-sm font-semibold text-white">{item.title}</h2>
            <p className="mt-1 max-w-[56ch] text-sm leading-relaxed text-white/65">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
