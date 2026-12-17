import React from 'react';
import { AlertTriangle, FileText, Loader2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { resolvePublicAsset } from './RouterContext';

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-[#0B1F3A] text-white border-b border-[#C59B27]/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <p className="text-xs font-medium tracking-widest uppercase text-[#D9B44A] mb-3">
          {eyebrow}
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white leading-tight max-w-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useLanguage();
  return (
    <div className="py-16 flex flex-col items-center justify-center text-center">
      <Loader2 className="w-7 h-7 text-[#0B1F3A] animate-spin mb-3" />
      <p className="text-sm text-slate-600">{label ?? t.common.loading}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="border border-slate-200 bg-white rounded-xl p-10 text-center max-w-2xl mx-auto">
      <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
      <h3 className="text-base font-semibold text-slate-900 mb-1">
        {title ?? t.common.emptyTitle}
      </h3>
      <p className="text-sm text-slate-600">{description ?? t.common.emptyDescription}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div
      role="alert"
      className="border border-red-200 bg-red-50 text-red-900 rounded-xl p-5 flex items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold">{t.common.errorTitle}</p>
          <p className="text-sm text-red-800 mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-red-200 rounded-lg hover:bg-red-100 transition-colors shrink-0"
        >
          {t.common.retry}
        </button>
      )}
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#0B1F3A] to-[#1E3A5F] text-white flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <img
          src={resolvePublicAsset('/src/assets/images/institution_crest_1796621514724.jpg')}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-full object-cover mb-2 border border-[#C59B27]/60"
        />
        <span className="text-xs font-medium text-slate-200 line-clamp-2">
          {fallbackTitle ?? alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvePublicAsset(src)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
