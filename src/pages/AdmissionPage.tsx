import React, { useState } from 'react';
import { CheckCircle2, FileUp, Search, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  lookupApplicationStatus,
  submitAdmissionApplication,
  uploadAssetToStorage,
} from '../firebase/services';
import type { ApplicationTracking } from '../types/models';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  MAX_ADMISSION_FILE_BYTES,
  validateAdmissionInput,
  validateUploadFile,
} from '../utils/validation';
import { PageHeader } from '../components/SharedUI';

export function AdmissionPage() {
  const { lang, t } = useLanguage();

  const [form, setForm] = useState({
    applicantNameEn: '',
    applicantNameBn: '',
    dateOfBirth: '',
    gender: 'male' as 'male' | 'female' | 'other',
    targetClass: 'Class 6',
    academicGroup: 'general' as 'general' | 'science' | 'humanities' | 'business_studies',
    guardianName: '',
    guardianRelation: '',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
    previousSchool: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedTracking, setSubmittedTracking] = useState('');

  // Tracking status lookup
  const [trackingQuery, setTrackingQuery] = useState('');
  const [trackingResult, setTrackingResult] = useState<ApplicationTracking | null>(null);
  const [trackingChecked, setTrackingChecked] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const check = validateUploadFile(file, ALLOWED_DOCUMENT_MIME_TYPES, MAX_ADMISSION_FILE_BYTES);
    if (!check.valid) {
      setSelectedFile(null);
      setFileError(
        check.reason === 'type' ? t.validation.invalid_file_type : t.validation.invalid_file_size,
      );
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validateAdmissionInput(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || fileError) {
      return;
    }

    setSubmitting(true);
    try {
      let documentUrl = '';
      let documentName = '';
      if (selectedFile) {
        const uploaded = await uploadAssetToStorage('admissions/uploads', selectedFile);
        documentUrl = uploaded.url;
        documentName = uploaded.fileName;
      }

      const tracking = await submitAdmissionApplication({
        ...form,
        documentUrl,
        documentName,
      });
      setSubmittedTracking(tracking);
      setForm({
        applicantNameEn: '',
        applicantNameBn: '',
        dateOfBirth: '',
        gender: 'male',
        targetClass: 'Class 6',
        academicGroup: 'general',
        guardianName: '',
        guardianRelation: '',
        guardianPhone: '',
        guardianEmail: '',
        address: '',
        previousSchool: '',
      });
      setSelectedFile(null);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit application at this time. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackingLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingQuery.trim()) return;
    setTrackingLoading(true);
    setTrackingChecked(false);
    try {
      const res = await lookupApplicationStatus(trackingQuery);
      setTrackingResult(res);
    } catch {
      setTrackingResult(null);
    } finally {
      setTrackingLoading(false);
      setTrackingChecked(true);
    }
  };

  const classOptions = [
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10',
    'Class 11 (HSC)',
    'Class 12 (HSC)',
  ];

  const renderError = (field: string) => {
    const code = errors[field] as keyof typeof t.validation | undefined;
    if (!code) return null;
    return <p className="text-xs text-red-600 mt-1">{t.validation[code]}</p>;
  };

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.admission.pageTitle}
        subtitle={t.admission.pageSubtitle}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Application Form */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {submittedTracking ? (
            <div className="py-8 text-center space-y-5">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <h2 className="text-2xl font-bold text-[#0B1F3A]">{t.admission.successTitle}</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {t.admission.successMessage}
              </p>
              <div className="inline-block px-6 py-4 bg-slate-50 border border-slate-300 rounded-xl">
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                  {lang === 'bn' ? 'অফিশিয়াল ট্র্যাকিং নম্বর' : 'Official Tracking Number'}
                </p>
                <p className="text-2xl font-bold text-[#0B1F3A] font-mono tabular-nums">
                  {submittedTracking}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setTrackingQuery(submittedTracking);
                    setSubmittedTracking('');
                  }}
                  className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg hover:bg-[#102A43]"
                >
                  {lang === 'bn' ? 'আরেকটি আবেদন করুন' : 'Submit Another Application'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
                <p>{t.admission.privacyNote}</p>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="applicantNameEn"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.applicantNameEn}
                  </label>
                  <input
                    id="applicantNameEn"
                    type="text"
                    value={form.applicantNameEn}
                    onChange={(e) => setForm({ ...form, applicantNameEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('applicantNameEn')}
                </div>

                <div>
                  <label
                    htmlFor="applicantNameBn"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.applicantNameBn}
                  </label>
                  <input
                    id="applicantNameBn"
                    type="text"
                    value={form.applicantNameBn}
                    onChange={(e) => setForm({ ...form, applicantNameBn: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.dateOfBirth}
                  </label>
                  <input
                    id="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('dateOfBirth')}
                </div>

                <div>
                  <label
                    htmlFor="gender"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.gender}
                  </label>
                  <select
                    id="gender"
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value as 'male' | 'female' | 'other' })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="male">{t.admission.male}</option>
                    <option value="female">{t.admission.female}</option>
                    <option value="other">{t.admission.other}</option>
                  </select>
                  {renderError('gender')}
                </div>

                <div>
                  <label
                    htmlFor="targetClass"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.targetClass}
                  </label>
                  <select
                    id="targetClass"
                    value={form.targetClass}
                    onChange={(e) => setForm({ ...form, targetClass: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {classOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {renderError('targetClass')}
                </div>

                <div>
                  <label
                    htmlFor="academicGroup"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.academicGroup}
                  </label>
                  <select
                    id="academicGroup"
                    value={form.academicGroup}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        academicGroup: e.target.value as
                          | 'general'
                          | 'science'
                          | 'humanities'
                          | 'business_studies',
                      })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="general">{t.admission.general}</option>
                    <option value="science">{t.admission.science}</option>
                    <option value="humanities">{t.admission.humanities}</option>
                    <option value="business_studies">{t.admission.business_studies}</option>
                  </select>
                  {renderError('academicGroup')}
                </div>

                <div>
                  <label
                    htmlFor="guardianName"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.guardianName}
                  </label>
                  <input
                    id="guardianName"
                    type="text"
                    value={form.guardianName}
                    onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('guardianName')}
                </div>

                <div>
                  <label
                    htmlFor="guardianRelation"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.guardianRelation}
                  </label>
                  <input
                    id="guardianRelation"
                    type="text"
                    value={form.guardianRelation}
                    onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                    placeholder={lang === 'bn' ? 'পিতা / মাতা / অভিভাবক' : 'Father / Mother / Guardian'}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('guardianRelation')}
                </div>

                <div>
                  <label
                    htmlFor="guardianPhone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.guardianPhone}
                  </label>
                  <input
                    id="guardianPhone"
                    type="tel"
                    value={form.guardianPhone}
                    onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('guardianPhone')}
                </div>

                <div>
                  <label
                    htmlFor="guardianEmail"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t.admission.guardianEmail}
                  </label>
                  <input
                    id="guardianEmail"
                    type="email"
                    value={form.guardianEmail}
                    onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('guardianEmail')}
                </div>
              </div>

              <div>
                <label
                  htmlFor="previousSchool"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.admission.previousSchool}
                </label>
                <input
                  id="previousSchool"
                  type="text"
                  value={form.previousSchool}
                  onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.admission.address}
                </label>
                <textarea
                  id="address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
                {renderError('address')}
              </div>

              <div>
                <label
                  htmlFor="admissionDoc"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t.admission.documentLabel}
                </label>
                <label
                  htmlFor="admissionDoc"
                  className="flex items-center gap-3 px-4 py-3 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 text-sm text-slate-700"
                >
                  <FileUp className="w-4 h-4 text-[#0B1F3A]" />
                  <span>{selectedFile ? selectedFile.name : 'PDF / JPG / PNG / WEBP (<= 5 MB)'}</span>
                </label>
                <input
                  id="admissionDoc"
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                {fileError && <p className="text-xs text-red-600 mt-1">{fileError}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3 bg-[#0B1F3A] hover:bg-[#102A43] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {submitting ? t.admission.submitting : t.admission.submitBtn}
              </button>
            </form>
          )}
        </div>

        {/* Non-PII Tracking Status Checker */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">{t.admission.trackTitle}</h2>
            <p className="text-xs text-slate-600 mt-1">
              {lang === 'bn'
                ? 'শুধুমাত্র আবেদনের অবস্থা প্রদর্শিত হবে; ব্যক্তিগত তথ্য গোপন থাকবে।'
                : 'Displays application status only; personal details remain protected.'}
            </p>
          </div>

          <form onSubmit={handleTrackingLookup} className="space-y-3">
            <input
              type="text"
              value={trackingQuery}
              onChange={(e) => setTrackingQuery(e.target.value)}
              placeholder={t.admission.trackPlaceholder}
              aria-label={t.admission.trackPlaceholder}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm uppercase font-mono"
            />
            <button
              type="submit"
              disabled={trackingLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C59B27] hover:bg-[#D9B44A] text-[#0B1F3A] text-sm font-semibold rounded-lg transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>{t.admission.trackButton}</span>
            </button>
          </form>

          {trackingChecked && (
            <div className="border-t border-slate-200 pt-4 text-sm">
              {trackingResult ? (
                <dl className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Tracking</dt>
                    <dd className="font-mono font-semibold text-[#0B1F3A]">
                      {trackingResult.trackingNumber}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{lang === 'bn' ? 'শ্রেণি' : 'Class'}</dt>
                    <dd className="font-medium">{trackingResult.targetClass}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">{t.results.statusLabel}</dt>
                    <dd className="font-semibold text-[#A17A14]">
                      {t.admission.trackingStatusLabels[trackingResult.status]}
                    </dd>
                  </div>
                  {trackingResult.adminRemarks && (
                    <div className="pt-2 border-t border-slate-100">
                      <dt className="text-xs text-slate-500 mb-1">Remarks</dt>
                      <dd className="text-slate-700">{trackingResult.adminRemarks}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-xs text-slate-600">{t.admission.trackNotFound}</p>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
