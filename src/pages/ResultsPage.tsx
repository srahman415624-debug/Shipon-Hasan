import React, { useState } from 'react';
import { Printer, Search, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { lookupPublishedExamResult } from '../firebase/services';
import type { PublicResultLookup } from '../types/models';
import { PageHeader } from '../components/SharedUI';

export function ResultsPage() {
  const { t } = useLanguage();
  const [academicYear, setAcademicYear] = useState('2026');
  const [className, setClassName] = useState('Class 10');
  const [examName, setExamName] = useState('Annual Examination');
  const [identifier, setIdentifier] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<PublicResultLookup | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!academicYear.trim() || !className.trim() || !examName.trim() || !identifier.trim()) {
      setFormError('Please fill in all required fields before searching.');
      return;
    }

    setLoading(true);
    setSearched(false);
    try {
      const found = await lookupPublishedExamResult({
        academicYear,
        className,
        examName,
        identifier,
      });
      setResult(found);
    } catch {
      setResult(null);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.results.pageTitle}
        subtitle={t.results.pageSubtitle}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex items-start gap-3 p-4 bg-white border border-slate-200 rounded-xl text-xs text-slate-700">
          <ShieldAlert className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
          <p>{t.results.privacyBanner}</p>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5 print:hidden"
        >
          {formError && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="resYear" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.results.yearLabel}
              </label>
              <input
                id="resYear"
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="resClass" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.results.classLabel}
              </label>
              <select
                id="resClass"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {[
                  'Class 6',
                  'Class 7',
                  'Class 8',
                  'Class 9',
                  'Class 10',
                  'Class 11 (HSC)',
                  'Class 12 (HSC)',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="resExam" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.results.examLabel}
              </label>
              <input
                id="resExam"
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="Half-Yearly / Annual / Test Examination"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label htmlFor="resId" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.results.identifierLabel}
              </label>
              <input
                id="resId"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g., 1045 or KASC-2026-001"
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B1F3A] hover:bg-[#102A43] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? t.results.searching : t.results.searchBtn}</span>
          </button>
        </form>

        {searched && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {!result ? (
              <p className="text-sm text-slate-600 text-center py-6">{t.results.notFound}</p>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A17A14]">
                      {result.examName} · {result.academicYear}
                    </p>
                    <h2 className="text-2xl font-bold text-[#0B1F3A] mt-1">
                      {result.studentDisplayName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 print:hidden"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{t.common.print}</span>
                  </button>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-sm">
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <dt className="text-xs text-slate-500">Roll / ID</dt>
                    <dd className="font-bold text-[#0B1F3A] mt-1 tabular-nums">
                      {result.rollNumber} · {result.studentIdCode}
                    </dd>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <dt className="text-xs text-slate-500">{t.results.gpaLabel}</dt>
                    <dd className="font-bold text-[#0B1F3A] mt-1 tabular-nums">{result.gpa}</dd>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <dt className="text-xs text-slate-500">{t.results.gradeLabel}</dt>
                    <dd className="font-bold text-[#0B1F3A] mt-1">{result.grade}</dd>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <dt className="text-xs text-slate-500">{t.results.statusLabel}</dt>
                    <dd className="font-bold text-[#A17A14] mt-1">
                      {t.results.statuses[result.status]}
                    </dd>
                  </div>
                </dl>

                {(result.subjectsSummary || result.remarks) && (
                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <h3 className="text-sm font-semibold text-[#0B1F3A]">
                      {t.results.subjectsLabel}
                    </h3>
                    {result.subjectsSummary && (
                      <p className="text-sm text-slate-700 whitespace-pre-line">
                        {result.subjectsSummary}
                      </p>
                    )}
                    {result.remarks && (
                      <p className="text-xs text-slate-500 pt-2">{result.remarks}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
