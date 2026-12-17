import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { LogOut, RefreshCw, ShieldCheck, ShieldX } from 'lucide-react';
import { auth } from '../firebase/config';
import { checkIsAdmin, fetchAdminCollection } from '../firebase/services';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import type {
  AcademicDocument,
  AdminUser,
  AdmissionApplication,
  ClassRoutine,
  ContactMessage,
  ExamResult,
  GalleryItem,
  Notice,
  StudentRecord,
  Teacher,
} from '../types/models';
import { LoadingState, PageHeader } from '../components/SharedUI';
import {
  AdmissionsPanel,
  GalleryAndDocsPanel,
  NoticesPanel,
  ResultsPanel,
  RoutinesPanel,
  SettingsMessagesAdminPanel,
  StudentsPanel,
  TeachersPanel,
} from './AdminOperationsPanels';

type AdminTab =
  | 'overview'
  | 'notices'
  | 'teachers'
  | 'admissions'
  | 'results'
  | 'students'
  | 'routines'
  | 'galleries'
  | 'settings'
  | 'messages'
  | 'admins';

function formatAuthError(err: unknown, lang: 'en' | 'bn'): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/popup-blocked') {
    return lang === 'bn'
      ? 'ব্রাউজার লগইন পপ-আপ ব্লক করেছে। দয়া করে পপ-আপ অনুমতি দিন অথবা নতুন ট্যাবে খুলে আবার চেষ্টা করুন।'
      : 'Sign-in popup was blocked by your browser. Please allow popups for this site or open the app in a new tab and try again.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return lang === 'bn'
      ? 'Google সাইন-ইন পপ-আপ সম্পন্ন হওয়ার আগেই বন্ধ হয়েছে। আবার চেষ্টা করুন।'
      : 'Google sign-in popup was closed before completing login. Please try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return lang === 'bn'
      ? `এই ডোমেইনটি (${window.location.hostname}) Firebase Authentication-এর Authorized domains-এ যুক্ত নেই। Firebase Console > Authentication > Settings > Authorized domains-এ যুক্ত করুন।`
      : `This domain (${window.location.hostname}) is not listed in Firebase Authentication Authorized domains. Add it in Firebase Console > Authentication > Settings > Authorized domains.`;
  }
  if (code === 'auth/operation-not-allowed') {
    return lang === 'bn'
      ? 'Firebase Console-এ Google Sign-In provider চালু নেই। Authentication > Sign-in method থেকে Google চালু করুন।'
      : 'Google Sign-In provider is not enabled in Firebase Console. Enable Google under Authentication > Sign-in method.';
  }
  return msg || 'Google sign-in failed.';
}

export function AdminDashboard() {
  const { lang, t } = useLanguage();
  const { settings, refreshSettings } = useSiteData();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionApplication[]>([]);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [routines, setRoutines] = useState<ClassRoutine[]>([]);
  const [galleries, setGalleries] = useState<GalleryItem[]>([]);
  const [documents, setDocuments] = useState<AcademicDocument[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const loadedUidRef = useRef<string | null>(null);

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [n, tr, adm, res, st, rt, gal, docList, msg, admUsers] = await Promise.all([
        fetchAdminCollection<Notice>('notices'),
        fetchAdminCollection<Teacher>('teachers'),
        fetchAdminCollection<AdmissionApplication>('admissionApplications'),
        fetchAdminCollection<ExamResult>('results'),
        fetchAdminCollection<StudentRecord>('students'),
        fetchAdminCollection<ClassRoutine>('routines'),
        fetchAdminCollection<GalleryItem>('galleries'),
        fetchAdminCollection<AcademicDocument>('documents'),
        fetchAdminCollection<ContactMessage>('messages'),
        fetchAdminCollection<AdminUser>('admins'),
      ]);
      setNotices(n);
      setTeachers(tr);
      setAdmissions(adm);
      setResults(res);
      setStudents(st);
      setRoutines(rt);
      setGalleries(gal);
      setDocuments(docList);
      setMessages(msg);
      setAdmins(admUsers);
      await refreshSettings();
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Unable to load admin collections.',
        isError: true,
      });
    } finally {
      setLoadingData(false);
    }
  }, [refreshSettings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        loadedUidRef.current = null;
        setIsAdmin(false);
        setCheckingRole(false);
        return;
      }
      if (loadedUidRef.current === currentUser.uid) {
        return;
      }
      setCheckingRole(true);
      try {
        const ok = await checkIsAdmin(currentUser.uid, currentUser.email);
        setIsAdmin(ok);
        if (ok) {
          loadedUidRef.current = currentUser.uid;
          await loadAllAdminData();
        }
      } finally {
        setCheckingRole(false);
      }
    });
    return unsub;
  }, [loadAllAdminData]);

  const handleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      setAuthError(formatAuthError(err, lang));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    setAuthError('');
    loadedUidRef.current = null;
    await signOut(auth);
    await handleSignIn();
  };

  const handleFeedback = (text: string, isError = false) => {
    setFeedback({ text, isError });
  };

  if (!authReady || checkingRole) {
    return (
      <div>
        <PageHeader eyebrow={t.institutionName} title={t.admin.title} subtitle={t.admin.subtitle} />
        <LoadingState />
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <PageHeader eyebrow={t.institutionName} title={t.admin.title} subtitle={t.admin.subtitle} />
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
            <ShieldCheck className="w-10 h-10 text-[#0B1F3A] mx-auto" />
            <h2 className="text-xl font-bold text-[#0B1F3A]">{t.admin.signInTitle}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.admin.signInDesc}</p>
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
              {lang === 'bn'
                ? 'অনুমোদিত অ্যাডমিন জিমেইল (shiponhasan857@gmail.com) অথবা অ্যাডমিন তালিকাভুক্ত Google অ্যাকাউন্ট নির্বাচন করুন।'
                : 'Select the authorized institution Gmail (shiponhasan857@gmail.com) or an admin-approved Google account.'}
            </p>
            {authError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg text-left">
                {authError}
              </p>
            )}
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full px-6 py-3 bg-[#0B1F3A] hover:bg-[#102A43] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {signingIn
                ? lang === 'bn'
                  ? 'সাইন-ইন করা হচ্ছে...'
                  : 'Signing in...'
                : t.admin.signInBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div>
        <PageHeader eyebrow={t.institutionName} title={t.admin.title} subtitle={t.admin.subtitle} />
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white border border-red-200 rounded-xl p-8 text-center space-y-4">
            <ShieldX className="w-10 h-10 text-red-700 mx-auto" />
            <h2 className="text-xl font-bold text-red-900">{t.admin.unauthorizedTitle}</h2>
            <p className="text-sm text-slate-600">{t.admin.unauthorizedDesc}</p>
            <div className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 break-all">
              {user.email} ({user.uid})
            </div>
            <p className="text-xs text-slate-500">
              {lang === 'bn'
                ? 'অনুমোদিত অ্যাডমিন অ্যাকাউন্ট: shiponhasan857@gmail.com'
                : 'Authorized bootstrap admin: shiponhasan857@gmail.com'}
            </p>
            {authError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg text-left">
                {authError}
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSwitchAccount}
                className="px-5 py-2.5 bg-[#0B1F3A] hover:bg-[#102A43] text-white text-sm font-medium rounded-lg"
              >
                {lang === 'bn' ? 'অন্য Google অ্যাকাউন্ট ব্যবহার করুন' : 'Switch Google Account'}
              </button>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-5 py-2.5 border border-slate-300 text-sm font-medium rounded-lg"
              >
                {t.admin.signOutBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ key: AdminTab; label: string }> = [
    { key: 'overview', label: t.admin.tabs.overview },
    { key: 'notices', label: t.admin.tabs.notices },
    { key: 'teachers', label: t.admin.tabs.teachers },
    { key: 'admissions', label: t.admin.tabs.admissions },
    { key: 'results', label: t.admin.tabs.results },
    { key: 'students', label: t.admin.tabs.students },
    { key: 'routines', label: t.admin.tabs.routines },
    { key: 'galleries', label: `${t.admin.tabs.galleries} & ${t.admin.tabs.documents}` },
    { key: 'settings', label: t.admin.tabs.settings },
    { key: 'messages', label: t.admin.tabs.messages },
    { key: 'admins', label: t.admin.tabs.admins },
  ];

  const stats = [
    { label: 'Notices', count: notices.length },
    { label: 'Teachers & Staff', count: teachers.length },
    { label: 'Admission Applications', count: admissions.length },
    { label: 'Exam Results', count: results.length },
    { label: 'Student Records', count: students.length },
    { label: 'Unread Messages', count: messages.filter((m) => m.status === 'unread').length },
  ];

  return (
    <div>
      <PageHeader eyebrow={t.institutionName} title={t.admin.title} subtitle={t.admin.subtitle} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm">
            <span className="font-semibold text-[#0B1F3A]">{user.displayName || user.email}</span>
            <span className="text-slate-400 mx-2">·</span>
            <span className="text-xs text-slate-500">{user.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'রিফ্রেশ' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.admin.signOutBtn}</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-4 ${
              feedback.isError
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="break-words">{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.key
                  ? 'bg-[#0B1F3A] text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingData ? (
          <LoadingState />
        ) : (
          <div>
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {stats.map((s) => (
                  <div key={s.label} className="bg-white border border-slate-200 rounded-xl p-6">
                    <p className="text-xs text-slate-500 mb-1">{s.label}</p>
                    <p className="text-3xl font-bold text-[#0B1F3A] tabular-nums">{s.count}</p>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'notices' && (
              <NoticesPanel items={notices} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'teachers' && (
              <TeachersPanel items={teachers} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'admissions' && (
              <AdmissionsPanel items={admissions} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'results' && (
              <ResultsPanel items={results} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'students' && (
              <StudentsPanel items={students} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'routines' && (
              <RoutinesPanel items={routines} onRefresh={loadAllAdminData} onFeedback={handleFeedback} />
            )}
            {activeTab === 'galleries' && (
              <GalleryAndDocsPanel
                galleries={galleries}
                documents={documents}
                onRefresh={loadAllAdminData}
                onFeedback={handleFeedback}
              />
            )}
            {(activeTab === 'settings' || activeTab === 'messages' || activeTab === 'admins') && (
              <SettingsMessagesAdminPanel
                mode={activeTab}
                settings={settings}
                messages={messages}
                admins={admins}
                onRefresh={loadAllAdminData}
                onFeedback={handleFeedback}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
