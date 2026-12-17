import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { resolvePublicAsset, useRouter } from '../components/RouterContext';
import { useSiteData } from '../context/SiteDataContext';
import { fetchPublicDocuments, fetchPublicRoutines } from '../firebase/services';
import type { AcademicDocument, ClassRoutine } from '../types/models';
import { EmptyState, ErrorBanner, LoadingState, PageHeader, SafeImage } from '../components/SharedUI';

export function AcademicInfoPage() {
  const { lang, t, pick } = useLanguage();
  const { navigate } = useRouter();
  const { settings } = useSiteData();
  const academic = settings.academicInfo;

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.academicInfo}
        subtitle={
          lang === 'bn'
            ? 'মাধ্যমিক ও উচ্চমাধ্যমিক শিক্ষা কার্যক্রম, পাঠ্যক্রম ও মূল্যায়ন পদ্ধতি'
            : 'Academic structure, curriculum standards, and evaluation overview.'
        }
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {pick(
                academic?.titleEn,
                academic?.titleBn,
                'Academic Structure & Standards',
                'একাডেমিক কাঠামো ও শিক্ষানীতি',
              )}
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {pick(
                academic?.bodyEn,
                academic?.bodyBn,
                'Kashinath Alauddin School and College follows the national curriculum framework for Secondary and Higher Secondary education. Detailed shift timings, attendance rules, and assessment schedules are managed by the academic office and published in the Class Routine and Syllabus sections.',
                'কাশিনাথ আলাউদ্দিন স্কুল অ্যান্ড কলেজ মাধ্যমিক ও উচ্চমাধ্যমিক স্তরে জাতীয় শিক্ষাক্রম অনুসরণ করে। বিস্তারিত ক্লাসের সময়সূচি, উপস্থিতির নিয়মাবলি ও মূল্যায়ন পদ্ধতি একাডেমিক অফিস কর্তৃক প্রকাশিত রুটিন ও সিলেবাস বিভাগে পাওয়া যাবে।',
              )}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/routine')}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#102A43]"
              >
                {t.nav.classRoutine}
              </button>
              <button
                type="button"
                onClick={() => navigate('/syllabus')}
                className="px-4 py-2 border border-slate-300 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-100"
              >
                {t.nav.syllabusDownloads}
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
            <SafeImage
              src={resolvePublicAsset('/src/assets/images/library_academic_1796621513705.jpg')}
              alt={t.nav.academicInfo}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClassesDepartmentsPage() {
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();

  const divisions = [
    {
      title: lang === 'bn' ? 'মাধ্যমিক শাখা (ষষ্ঠ – অষ্টম শ্রেণি)' : 'Junior Secondary (Classes 6 – 8)',
      desc:
        lang === 'bn'
          ? 'বাংলা, ইংরেজি, গণিত, সাধারণ বিজ্ঞান, বাংলাদেশ ও বিশ্বপরিচয় এবং তথ্য ও যোগাযোগ প্রযুক্তি ভিত্তিক মৌলিক শিক্ষা।'
          : 'Foundational secondary education covering Bangla, English, Mathematics, General Science, Social Studies, and ICT.',
    },
    {
      title: lang === 'bn' ? 'মাধ্যমিক বিভাগসমূহ (নবম – দশম শ্রেণি)' : 'Secondary Streams (Classes 9 – 10)',
      desc:
        lang === 'bn'
          ? 'এসএসসি পরীক্ষার প্রস্তুতিমূলক বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখা।'
          : 'SSC preparation across Science, Humanities, and Business Studies departments.',
    },
    {
      title: lang === 'bn' ? 'উচ্চমাধ্যমিক — বিজ্ঞান বিভাগ (একাদশ – দ্বাদশ)' : 'Higher Secondary — Science (Classes 11 – 12)',
      desc:
        lang === 'bn'
          ? 'পদার্থবিজ্ঞান, রসায়ন, উচ্চতর গণিত ও জীববিজ্ঞানসহ ব্যবহারিক ল্যাবরেটরি শিক্ষা।'
          : 'HSC Science curriculum featuring Physics, Chemistry, Higher Mathematics, Biology, and laboratory practicals.',
    },
    {
      title: lang === 'bn' ? 'উচ্চমাধ্যমিক — মানবিক ও ব্যবসায় শিক্ষা' : 'Higher Secondary — Humanities & Business Studies',
      desc:
        lang === 'bn'
          ? 'হিসাববিজ্ঞান, ব্যবসায় সংগঠন ও ব্যবস্থাপনা, অর্থনীতি, ইতিহাস ও পৌরনীতি।'
          : 'HSC Humanities and Business Studies covering Accounting, Management, Economics, History, and Civics.',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.classesDepartments}
        subtitle={
          lang === 'bn'
            ? 'স্কুল ও কলেজ পর্যায়ের শ্রেণি ও বিভাগসমূহের পরিচিতি'
            : 'Academic divisions and study streams offered across school and college levels.'
        }
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {divisions.map((div) => (
            <div key={div.title} className="bg-white border border-slate-200 rounded-xl p-7">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">{div.title}</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{div.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A]">
              {lang === 'bn' ? 'ভর্তির যোগ্যতা ও আসন সংখ্যা জানতে চান?' : 'Looking for admission eligibility details?'}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {lang === 'bn'
                ? 'অফিশিয়াল ভর্তি তথ্য ও অনলাইন আবেদন পোর্টাল দেখুন।'
                : 'Review official admission guidelines or proceed directly to the online application form.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admission-info')}
            className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#102A43] shrink-0"
          >
            {t.nav.admissionInfo}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdmissionInfoPage() {
  const { lang, t, pick } = useLanguage();
  const { navigate } = useRouter();
  const { settings } = useSiteData();
  const admissionInfo = settings.admissionInfo;

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.admissionInfo}
        subtitle={
          lang === 'bn'
            ? 'ভর্তি নির্দেশিকা, প্রয়োজনীয় কাগজপত্র ও সময়সূচি'
            : 'Official admission guidelines, required documents, and application procedures.'
        }
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <h2 className="text-xl font-bold text-[#0B1F3A]">
            {pick(
              admissionInfo?.titleEn,
              admissionInfo?.titleBn,
              'Admission Guidelines & Required Documents',
              'ভর্তির নিয়মাবলি ও প্রয়োজনীয় কাগজপত্র',
            )}
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {pick(
              admissionInfo?.bodyEn,
              admissionInfo?.bodyBn,
              '1. Completed Online Admission Application form.\n2. Copy of applicant’s Birth Registration Certificate.\n3. Academic transcript / transfer certificate from the previous institution (where applicable).\n4. Guardian contact verification.\n\n[Specific admission fee schedules and seat capacities can be updated directly by the administrator in Site Settings.]',
              '১. সঠিকভাবে পূরণকৃত অনলাইন ভর্তির আবেদন ফরম।\n২. শিক্ষার্থীর জন্ম নিবন্ধন সনদের কপি।\n৩. পূর্ববর্তী শিক্ষাপ্রতিষ্ঠানের নম্বরপত্র / ছাড়পত্র (প্রযোজ্য ক্ষেত্রে)।\n৪. অভিভাবকের সচল মোবাইল নম্বর ও ঠিকানা।\n\n[নির্দিষ্ট ভর্তি ফি ও আসন সংখ্যা অ্যাডমিন ড্যাশবোর্ডের সাইট সেটিংস থেকে হালনাগাদযোগ্য।]',
            )}
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => navigate('/admission')}
              className="px-6 py-3 bg-[#C59B27] hover:bg-[#D9B44A] text-[#0B1F3A] font-semibold text-sm rounded-lg transition-colors"
            >
              {t.nav.onlineAdmission}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClassRoutinePage() {
  const { lang, t, pick } = useLanguage();
  const [routines, setRoutines] = useState<ClassRoutine[]>([]);
  const [classFilter, setClassFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchPublicRoutines()
      .then((list) => setRoutines(list))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load routines.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const classes = Array.from(new Set(routines.map((r) => r.className).filter(Boolean)));
  const filtered = routines.filter((r) =>
    classFilter === 'all' ? true : r.className === classFilter,
  );

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.classRoutine}
        subtitle={
          lang === 'bn'
            ? 'শ্রেণি ও শাখাভিত্তিক প্রকাশিত ক্লাস রুটিন'
            : 'Published class timetables by class, section, and academic year.'
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex justify-end">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter routine by class"
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm"
          >
            <option value="all">{t.common.allCategories}</option>
            {classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorBanner message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#A17A14]">{item.className}</span>
                  {item.section && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.section}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{item.academicYear}</span>
                </div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  {pick(item.titleEn, item.titleBn)}
                </h2>
                {(item.scheduleTextEn || item.scheduleTextBn) && (
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                    {pick(item.scheduleTextEn, item.scheduleTextBn)}
                  </p>
                )}
                {item.pdfUrl && (
                  <a
                    href={item.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#A17A14] pt-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.common.downloadPdf}</span>
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AcademicCalendarPage() {
  const { lang, t, pick } = useLanguage();
  const [calendarDocs, setCalendarDocs] = useState<AcademicDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicDocuments()
      .then((docs) => setCalendarDocs(docs.filter((d) => d.docType === 'calendar')))
      .catch(() => setCalendarDocs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.academicCalendar}
        subtitle={
          lang === 'bn'
            ? 'বার্ষিক একাডেমিক ক্যালেন্ডার, ছুটির তালিকা ও পরীক্ষার সময়সূচি'
            : 'Annual academic calendar, institutional holidays, and examination terms.'
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {loading ? (
          <LoadingState />
        ) : calendarDocs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {calendarDocs.map((docItem) => (
              <div
                key={docItem.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-500 tabular-nums mb-1">{docItem.academicYear}</p>
                  <h2 className="text-lg font-bold text-[#0B1F3A]">
                    {pick(docItem.titleEn, docItem.titleBn)}
                  </h2>
                  {(docItem.descriptionEn || docItem.descriptionBn) && (
                    <p className="text-sm text-slate-600 mt-1">
                      {pick(docItem.descriptionEn, docItem.descriptionBn)}
                    </p>
                  )}
                </div>
                <a
                  href={docItem.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#102A43] shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{t.common.downloadPdf}</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SyllabusDownloadsPage() {
  const { lang, t, pick } = useLanguage();
  const [docs, setDocs] = useState<AcademicDocument[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'syllabus' | 'prospectus' | 'form' | 'calendar'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchPublicDocuments()
      .then((list) => setDocs(list))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Unable to load documents.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = docs.filter((item) => {
    if (typeFilter !== 'all' && item.docType !== typeFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.titleEn.toLowerCase().includes(q) ||
      item.titleBn.toLowerCase().includes(q) ||
      (item.className ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.syllabusDownloads}
        subtitle={
          lang === 'bn'
            ? 'শ্রেণিভিত্তিক সিলেবাস, প্রসপেক্টাস ও ডাউনলোডযোগ্য ফরমসমূহ'
            : 'Official syllabi, academic documents, prospectuses, and downloadable forms.'
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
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
            {(['all', 'syllabus', 'calendar', 'prospectus', 'form'] as const).map((typeKey) => (
              <button
                key={typeKey}
                type="button"
                onClick={() => setTypeFilter(typeKey)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                  typeFilter === typeKey
                    ? 'bg-white text-[#0B1F3A] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {typeKey}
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
            {filtered.map((docItem) => (
              <div
                key={docItem.id}
                className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="uppercase font-semibold text-[#A17A14]">
                      {docItem.docType}
                    </span>
                    {docItem.className && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{docItem.className}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{docItem.academicYear}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    {pick(docItem.titleEn, docItem.titleBn)}
                  </h2>
                  {(docItem.descriptionEn || docItem.descriptionBn) && (
                    <p className="text-sm text-slate-600 mt-1">
                      {pick(docItem.descriptionEn, docItem.descriptionBn)}
                    </p>
                  )}
                </div>
                <a
                  href={docItem.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B1F3A] text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-[#102A43] shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.common.downloadPdf}</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
