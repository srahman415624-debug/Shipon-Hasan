import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Printer, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useRouter } from '../components/RouterContext';
import { fetchNoticeById, fetchPublicNotices } from '../firebase/services';
import type { Notice, NoticeCategory } from '../types/models';
import { filterNotices, formatBilingualDate } from '../utils/validation';
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../components/SharedUI';

const CATEGORIES: Array<NoticeCategory | 'all'> = [
  'all',
  'general',
  'academic',
  'exam',
  'admission',
  'event',
  'urgent',
];

export function NoticeBoardPage() {
  const { lang, t, pick } = useLanguage();
  const { navigate } = useRouter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<NoticeCategory | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchPublicNotices(80)
      .then((list) => setNotices(list))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load notices.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = filterNotices(notices, search, category);

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.noticeBoard}
        subtitle={
          lang === 'bn'
            ? 'প্রতিষ্ঠানের সকল অফিশিয়াল নোটিশ, পরীক্ষার বিজ্ঞপ্তি ও সার্কুলার'
            : 'Official announcements, circulars, admission notices, and examination updates.'
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              aria-label={t.common.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:border-[#0B1F3A] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'all' ? t.common.allCategories : t.categories[cat]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorBanner message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl">
            {filtered.map((notice) => (
              <article
                key={notice.id}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#A17A14]">
                      {t.categories[notice.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatBilingualDate(notice.publishedDate, lang)}
                    </span>
                    {notice.attachmentUrl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>PDF</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    <button
                      type="button"
                      onClick={() => navigate(`/notices/${notice.id}`)}
                      className="text-left hover:underline"
                    >
                      {pick(notice.titleEn, notice.titleBn)}
                    </button>
                  </h2>
                  <p className="text-sm text-slate-600 line-clamp-2 max-w-2xl">
                    {pick(notice.descriptionEn, notice.descriptionBn)}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/notices/${notice.id}`)}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-[#102A43] whitespace-nowrap"
                  >
                    {t.common.readMore}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function NoticeDetailPage({ noticeId }: { noticeId: string }) {
  const { lang, t, pick } = useLanguage();
  const { navigate } = useRouter();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchNoticeById(noticeId)
      .then((docItem) => setNotice(docItem))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load notice.'),
      )
      .finally(() => setLoading(false));
  }, [noticeId]);

  return (
    <div>
      <PageHeader eyebrow={t.nav.noticeBoard} title={t.institutionName} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          type="button"
          onClick={() => navigate('/notices')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.common.backToList}</span>
        </button>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorBanner message={error} />
        ) : !notice ? (
          <EmptyState />
        ) : (
          <article className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-[#A17A14]">
                    {t.categories[notice.category]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatBilingualDate(notice.publishedDate, lang)}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  {pick(notice.titleEn, notice.titleBn)}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 print:hidden"
              >
                <Printer className="w-4 h-4" />
                <span>{t.common.print}</span>
              </button>
            </div>

            <div className="text-slate-800 leading-loose whitespace-pre-line">
              {pick(notice.descriptionEn, notice.descriptionBn)}
            </div>

            {notice.attachmentUrl && (
              <div className="pt-6 border-t border-slate-200">
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#102A43]"
                >
                  <Download className="w-4 h-4" />
                  <span>{notice.attachmentName || t.common.downloadPdf}</span>
                </a>
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
