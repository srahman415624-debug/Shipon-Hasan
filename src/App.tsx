import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageProvider } from './i18n/LanguageContext';
import { RouterProvider, useRouter } from './components/RouterContext';
import { SiteDataProvider } from './context/SiteDataContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import {
  AboutInstitutionPage,
  GoverningBodyPage,
  HistoryMissionPage,
  PrincipalMessagePage,
  TeachersStaffPage,
} from './pages/InstitutionalPages';
import {
  AcademicCalendarPage,
  AcademicInfoPage,
  AdmissionInfoPage,
  ClassesDepartmentsPage,
  ClassRoutinePage,
  SyllabusDownloadsPage,
} from './pages/AcademicPages';
import { NoticeBoardPage, NoticeDetailPage } from './pages/NoticeBoardPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { ResultsPage } from './pages/ResultsPage';
import {
  PhotoGalleryPage,
  StudentActivitiesPage,
  VideoGalleryPage,
} from './pages/CampusMediaPages';
import { ContactPage, PrivacyPolicyPage } from './pages/ContactAndPrivacyPages';
import { AdminDashboard } from './admin/AdminDashboard';

function RouteView() {
  const { path } = useRouter();
  const cleanPath = path.replace(/\/+$/, '') || '/';

  if (cleanPath === '/') return <HomePage />;
  if (cleanPath === '/about') return <AboutInstitutionPage />;
  if (cleanPath === '/history-mission') return <HistoryMissionPage />;
  if (cleanPath === '/principal-message') return <PrincipalMessagePage />;
  if (cleanPath === '/governing-body') return <GoverningBodyPage />;
  if (cleanPath === '/teachers') return <TeachersStaffPage />;
  if (cleanPath === '/academics') return <AcademicInfoPage />;
  if (cleanPath === '/classes-departments') return <ClassesDepartmentsPage />;
  if (cleanPath === '/admission-info') return <AdmissionInfoPage />;
  if (cleanPath === '/admission') return <AdmissionPage />;
  if (cleanPath === '/notices') return <NoticeBoardPage />;
  if (cleanPath.startsWith('/notices/')) {
    const noticeId = cleanPath.slice('/notices/'.length);
    return <NoticeDetailPage noticeId={noticeId} />;
  }
  if (cleanPath === '/results') return <ResultsPage />;
  if (cleanPath === '/routine') return <ClassRoutinePage />;
  if (cleanPath === '/academic-calendar') return <AcademicCalendarPage />;
  if (cleanPath === '/syllabus') return <SyllabusDownloadsPage />;
  if (cleanPath === '/gallery') return <PhotoGalleryPage />;
  if (cleanPath === '/videos') return <VideoGalleryPage />;
  if (cleanPath === '/student-activities') return <StudentActivitiesPage />;
  if (cleanPath === '/contact') return <ContactPage />;
  if (cleanPath === '/privacy-policy') return <PrivacyPolicyPage />;
  if (cleanPath === '/admin') return <AdminDashboard />;

  return <HomePage />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <SiteDataProvider>
          <RouterProvider>
            <Layout>
              <RouteView />
            </Layout>
          </RouterProvider>
        </SiteDataProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
