import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { FeedbackMessage } from '../types/auth';

interface FeedbackBannerProps {
  feedback: FeedbackMessage | null;
  onDismiss?: () => void;
}

export function FeedbackBanner({ feedback, onDismiss }: FeedbackBannerProps) {
  if (!feedback) {
    return null;
  }

  const isError = feedback.type === 'error';
  const isSuccess = feedback.type === 'success';

  const containerClasses = isError
    ? 'border-[#E4105D]/50 bg-[#E4105D]/12 text-white'
    : isSuccess
      ? 'border-[#23DD7A]/45 bg-[#23DD7A]/10 text-white'
      : 'border-white/15 bg-white/6 text-white';

  const iconColorClass = isError
    ? 'text-[#FF5C93]'
    : isSuccess
      ? 'text-[#23DD7A]'
      : 'text-white/80';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3.5 text-sm transition-opacity duration-150 ${containerClasses}`}
    >
      <span className={`mt-0.5 shrink-0 ${iconColorClass}`} aria-hidden="true">
        {isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : isSuccess ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Info className="h-4 w-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug text-white">{feedback.title}</p>
        <p className="mt-0.5 leading-relaxed text-white/80">{feedback.message}</p>
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar mensagem"
          className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
