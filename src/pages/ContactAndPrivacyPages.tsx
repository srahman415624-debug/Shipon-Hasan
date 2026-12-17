import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { submitContactMessage } from '../firebase/services';
import { validateContactInput } from '../utils/validation';
import { PageHeader } from '../components/SharedUI';

export function ContactPage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const general = settings.general;

  const [form, setForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: '',
    messageBody: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validateContactInput(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSending(true);
    try {
      await submitContactMessage(form);
      setSent(true);
      setForm({
        senderName: '',
        senderEmail: '',
        senderPhone: '',
        subject: '',
        messageBody: '',
      });
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  const renderError = (field: string) => {
    const code = errors[field] as keyof typeof t.validation | undefined;
    if (!code) return null;
    return <p className="text-xs text-red-600 mt-1">{t.validation[code]}</p>;
  };

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.contact.pageTitle}
        subtitle={t.contact.pageSubtitle}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 space-y-6">
          <h2 className="text-xl font-bold text-[#0B1F3A]">{t.home.contactTitle}</h2>
          <div className="space-y-4 text-sm text-slate-700">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#A17A14] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">
                  {lang === 'bn' ? 'ক্যাম্পাস ঠিকানা' : 'Campus Address'}
                </p>
                <p>
                  {pick(
                    general?.addressEn,
                    general?.addressBn,
                    '[Campus Address Pending Admin Entry]',
                    '[ঠিকানা অ্যাডমিন দ্বারা সংযোজনের অপেক্ষায়]',
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#A17A14] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">
                  {lang === 'bn' ? 'ফোন' : 'Telephone'}
                </p>
                <p>
                  {general?.phone?.trim() ||
                    (lang === 'bn' ? '[ফোন নম্বর সংযোজন বাকি]' : '[Phone Pending Admin Entry]')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#A17A14] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">
                  {lang === 'bn' ? 'ইমেইল' : 'Official Email'}
                </p>
                <p>
                  {general?.email?.trim() ||
                    (lang === 'bn' ? '[ইমেইল সংযোজন বাকি]' : '[Email Pending Admin Entry]')}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#A17A14] shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-[#0B1F3A]">
                  {lang === 'bn' ? 'অফিস সময়' : 'Office Hours'}
                </p>
                <p>
                  {pick(
                    general?.officeHoursEn,
                    general?.officeHoursBn,
                    'Sunday – Thursday, 9:00 AM – 4:00 PM',
                    'রবিবার – বৃহস্পতিবার, সকাল ৯:০০ – বিকাল ৪:০০',
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 sm:p-8">
          {sent ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-11 h-11 text-emerald-700 mx-auto" />
              <p className="text-base font-semibold text-[#0B1F3A]">{t.contact.successMsg}</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg"
              >
                {lang === 'bn' ? 'নতুন বার্তা পাঠান' : 'Send Another Message'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {submitError && (
                <p role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg">
                  {submitError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="cName"
                    type="text"
                    value={form.senderName}
                    onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('senderName')}
                </div>
                <div>
                  <label htmlFor="cEmail" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.contact.emailLabel}
                  </label>
                  <input
                    id="cEmail"
                    type="email"
                    value={form.senderEmail}
                    onChange={(e) => setForm({ ...form, senderEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('senderEmail')}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="cPhone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.contact.phoneLabel}
                  </label>
                  <input
                    id="cPhone"
                    type="tel"
                    value={form.senderPhone}
                    onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="cSubject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.contact.subjectLabel}
                  </label>
                  <input
                    id="cSubject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                  {renderError('subject')}
                </div>
              </div>

              <div>
                <label htmlFor="cBody" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="cBody"
                  rows={5}
                  value={form.messageBody}
                  onChange={(e) => setForm({ ...form, messageBody: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                />
                {renderError('messageBody')}
              </div>

              <button
                type="submit"
                disabled={sending}
                className="px-6 py-3 bg-[#0B1F3A] hover:bg-[#102A43] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {sending ? t.contact.sending : t.contact.sendBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { lang, t } = useLanguage();

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.privacyPolicy}
        subtitle={
          lang === 'bn'
            ? 'শিক্ষার্থী, অভিভাবক ও দর্শনার্থীদের তথ্যের সুরক্ষা ও গোপনীয়তা নীতিমালা'
            : 'Student data protection, online admission privacy, and security standards.'
        }
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6 text-slate-700 leading-relaxed text-sm sm:text-base">
          {lang === 'bn' ? (
            <>
              <h2 className="text-xl font-bold text-[#0B1F3A]">১. তথ্য সংগ্রহ ও ব্যবহার</h2>
              <p>
                কাশিনাথ আলাউদ্দিন স্কুল অ্যান্ড কলেজ কেবলমাত্র ভর্তি আবেদন প্রক্রিয়া, ফলাফল যাচাই এবং প্রশাসনিক যোগাযোগের প্রয়োজনে শিক্ষার্থী ও অভিভাবকের তথ্য সংগ্রহ করে।
              </p>
              <h2 className="text-xl font-bold text-[#0B1F3A]">২. শিক্ষার্থীর ব্যক্তিগত তথ্যের সুরক্ষা</h2>
              <p>
                শিক্ষার্থী ও অভিভাবকের ফোন নম্বর, ঠিকানা, জন্ম নিবন্ধন বা সংযুক্ত নথিপত্র কখনোই জনসাধারণের জন্য উন্মুক্ত করা হয় না। শুধুমাত্র অনুমোদিত অ্যাডমিনিস্ট্রেটরগণ নিরাপদ প্রমাণীকরণের মাধ্যমে এই তথ্য দেখতে পারেন।
              </p>
              <h2 className="text-xl font-bold text-[#0B1F3A]">৩. ফলাফল ও ট্র্যাকিং নিরাপত্তা</h2>
              <p>
                অনলাইন ভর্তির অবস্থান যাচাই (Tracking) এবং পরীক্ষার ফলাফল অনুসন্ধানে কোনো বাল্ক তালিকা উন্মুক্ত নয়; কেবল নির্ভুল ট্র্যাকিং নম্বর অথবা রোল/শিক্ষার্থী আইডি ব্যবহার করে ফলাফল দেখা যায়।
              </p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-[#0B1F3A]">1. Information Collected</h2>
              <p>
                Kashinath Alauddin School and College collects applicant, guardian, and contact details solely for official admission processing, academic administration, and responding to inquiries.
              </p>
              <h2 className="text-xl font-bold text-[#0B1F3A]">2. Protection of Student Personal Data</h2>
              <p>
                Student enrollment records, guardian phone numbers, residential addresses, and uploaded admission documents are strictly restricted by Cloud Firestore and Storage security rules. Public visitors cannot list or read private student records.
              </p>
              <h2 className="text-xl font-bold text-[#0B1F3A]">3. Result & Tracking Isolation</h2>
              <p>
                Application tracking checks return only non-personal status updates. Published examination results require exact query verification and cannot be bulk-scraped.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
