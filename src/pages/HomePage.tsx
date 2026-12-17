import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  FileText,
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Award,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { resolvePublicAsset, useRouter } from '../components/RouterContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  fetchPublicGalleries,
  fetchPublicNotices,
  fetchPublicTeachers,
} from '../firebase/services';
import type { GalleryItem, Notice, Teacher } from '../types/models';
import { formatBilingualDate } from '../utils/validation';
import { SafeImage } from '../components/SharedUI';

export function HomePage() {
  const { lang, t, pick } = useLanguage();
  const { navigate } = useRouter();
  const { settings } = useSiteData();

  const [notices, setNotices] = useState<Notice[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [loadingDynamic, setLoadingDynamic] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      setLoadingDynamic(true);
      try {
        const [n, tr, g] = await Promise.all([
          fetchPublicNotices(5).catch(() => []),
          fetchPublicTeachers().catch(() => []),
          fetchPublicGalleries().catch(() => []),
        ]);
        if (!active) return;
        setNotices(n.slice(0, 5));
        setTeachers(tr.slice(0, 4));
        setPhotos(g.filter((item) => item.mediaType === 'photo').slice(0, 4));
      } finally {
        if (active) setLoadingDynamic(false);
      }
    }
    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const general = settings.general;
  const homepage = settings.homepage;
  const principal = settings.principal;

  const heroImage =
    homepage?.heroImageUrl?.trim() || '/src/assets/images/campus_hero_1796621513641.jpg';
  const heroTitle = pick(
    homepage?.titleEn,
    homepage?.titleBn,
    t.home.heroHeadline,
    t.home.heroHeadline,
  );
  const heroSubtitle = pick(
    homepage?.subtitleEn,
    homepage?.subtitleBn,
    t.home.heroSubheadline,
    t.home.heroSubheadline,
  );
  const welcomeBody = pick(
    homepage?.bodyEn,
    homepage?.bodyBn,
    t.home.welcomePlaceholder,
    t.home.welcomePlaceholder,
  );

  const principalName = pick(
    principal?.principalNameEn,
    principal?.principalNameBn,
    t.home.principalPlaceholderName,
    t.home.principalPlaceholderName,
  );
  const principalBody = pick(
    principal?.bodyEn,
    principal?.bodyBn,
    t.home.principalPlaceholderMsg,
    t.home.principalPlaceholderMsg,
  );

  const statsVerified = Boolean(general?.statsVerified);
  const statsItems = [
    {
      label: t.home.statStudents,
      value: statsVerified && general?.statStudents ? general.statStudents : t.home.statPendingValue,
    },
    {
      label: t.home.statTeachers,
      value: statsVerified && general?.statTeachers ? general.statTeachers : t.home.statPendingValue,
    },
    {
      label: t.home.statDepartments,
      value:
        statsVerified && general?.statDepartments
          ? general.statDepartments
          : t.home.statPendingValue,
    },
    {
      label: t.home.statPassRate,
      value: statsVerified && general?.statPassRate ? general.statPassRate : t.home.statPendingValue,
    },
  ];

  const quickLinks = [
    { label: t.home.quickAdmission, href: '/admission', icon: GraduationCap },
    { label: t.nav.examResults, href: '/results', icon: Award },
    { label: t.nav.classRoutine, href: '/routine', icon: Calendar },
    { label: t.home.quickSyllabus, href: '/syllabus', icon: BookOpen },
    { label: t.nav.academicCalendar, href: '/academic-calendar', icon: Calendar },
    { label: t.nav.teachersStaff, href: '/teachers', icon: Users },
  ];

  const defaultGalleryTiles = [
    {
      src: '/src/assets/images/campus_hero_1796621513641.jpg',
      title: lang === 'bn' ? 'প্রধান একাডেমিক ভবন ও প্রাঙ্গণ' : 'Main Academic Campus & Grounds',
    },
    {
      src: '/src/assets/images/library_academic_1796621513705.jpg',
      title: lang === 'bn' ? 'গ্রন্থাগার ও পাঠকক্ষ' : 'Institution Library & Reading Hall',
    },
    {
      src: '/src/assets/images/science_lab_1796621514783.jpg',
      title: lang === 'bn' ? 'বিজ্ঞান গবেষণাগার' : 'Science Laboratory',
    },
    {
      src: '/src/assets/images/campus_courtyard_1796621513633.jpg',
      title: lang === 'bn' ? 'ক্যাম্পাস চত্বর' : 'Campus Courtyard & Walkway',
    },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={heroImage}
            alt={t.institutionName}
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/80 to-[#0B1F3A]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-5">
              <img
                src={resolvePublicAsset(general?.heroImageUrl?.trim() || '/src/assets/images/institution_crest_1796621514724.jpg')}
                alt={t.institutionName}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#C59B27]"
              />
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D9B44A]">
                {t.home.heroEyebrow}
              </p>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12] mb-5">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed mb-8 max-w-xl">
              {heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/admission')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C59B27] hover:bg-[#D9B44A] text-[#0B1F3A] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <span>{t.home.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/notices')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                <span>{t.home.heroSecondaryCta}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigate(item.href)}
                  className="flex items-center gap-2.5 px-4 py-3 rounded-lg border border-slate-200 bg-slate-50/60 hover:bg-[#0B1F3A] hover:text-white hover:border-[#0B1F3A] text-slate-800 text-xs sm:text-sm font-medium transition-colors text-left"
                >
                  <Icon className="w-4 h-4 text-[#C59B27] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Welcome & Principal's Message + Latest Notices */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Welcome + Principal */}
          <div className="lg:col-span-7 space-y-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14] mb-2">
                {t.nav.aboutInstitution}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mb-4">
                {t.home.welcomeTitle}
              </h2>
              <p className="text-slate-700 leading-relaxed whitespace-pre-line">{welcomeBody}</p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="text-[#0B1F3A] font-semibold hover:text-[#A17A14] inline-flex items-center gap-1"
                >
                  <span>{t.nav.aboutInstitution}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/history-mission')}
                  className="text-slate-600 font-medium hover:text-[#0B1F3A] inline-flex items-center gap-1"
                >
                  <span>{t.nav.historyMission}</span>
                </button>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-10">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-28 h-32 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                  <SafeImage
                    src={principal?.principalPhotoUrl}
                    alt={principalName}
                    className="w-full h-full object-cover"
                    fallbackTitle={principalName}
                  />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14] mb-1">
                    {t.home.principalTitle}
                  </p>
                  <h3 className="text-xl font-bold text-[#0B1F3A] mb-3">{principalName}</h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed line-clamp-5">
                    {principalBody}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/principal-message')}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#A17A14]"
                  >
                    <span>{t.common.readFullMessage}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Latest Notices Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <h2 className="text-xl font-bold text-[#0B1F3A]">{t.home.latestNoticesTitle}</h2>
              <button
                type="button"
                onClick={() => navigate('/notices')}
                className="text-xs font-semibold text-[#0B1F3A] hover:text-[#A17A14] whitespace-nowrap"
              >
                {t.home.viewAllNotices}
              </button>
            </div>

            {loadingDynamic ? (
              <p className="py-8 text-sm text-slate-500">{t.common.loading}</p>
            ) : notices.length === 0 ? (
              <div className="py-8 text-center">
                <FileText className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">{t.common.emptyTitle}</p>
                <p className="text-xs text-slate-500 mt-1">{t.common.emptyDescription}</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {notices.map((notice) => (
                  <li key={notice.id} className="py-4 first:pt-3 last:pb-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-medium text-[#A17A14]">
                        {t.categories[notice.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatBilingualDate(notice.publishedDate, lang)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/notices/${notice.id}`)}
                      className="text-left text-sm font-semibold text-slate-900 hover:text-[#0B1F3A] hover:underline leading-snug"
                    >
                      {pick(notice.titleEn, notice.titleBn)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Admin-Verified Statistics Band */}
      <section className="bg-[#0B1F3A] text-white py-14 border-y border-[#C59B27]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#D9B44A] mb-2">
                {t.institutionName}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">{t.home.statsTitle}</h2>
            </div>
            {!statsVerified && (
              <p className="text-xs text-slate-300 max-w-md">{t.home.statsPendingNote}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {statsItems.map((stat) => (
              <div
                key={stat.label}
                className="border border-white/15 bg-white/5 rounded-xl p-6"
              >
                <p className="text-xs text-slate-300 mb-2">{stat.label}</p>
                <p className="text-xl sm:text-2xl font-bold text-[#D9B44A] tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Teacher Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14] mb-2">
              {t.nav.teachersStaff}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
              {t.home.teachersTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/teachers')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#A17A14]"
          >
            <span>{t.home.viewAllTeachers}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {teachers.length === 0 ? (
          <div className="border border-slate-200 bg-white rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-slate-800">{t.common.emptyTitle}</p>
            <p className="text-xs text-slate-500 mt-1">{t.common.emptyDescription}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {teachers.map((teacher) => (
              <div
                key={teacher.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <SafeImage
                    src={teacher.photoUrl}
                    alt={pick(teacher.nameEn, teacher.nameBn)}
                    className="w-full h-full object-cover"
                    fallbackTitle={pick(teacher.nameEn, teacher.nameBn)}
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-[#0B1F3A]">
                    {pick(teacher.nameEn, teacher.nameBn)}
                  </h3>
                  <p className="text-xs text-[#A17A14] font-medium mt-1">
                    {pick(teacher.designationEn, teacher.designationBn)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {pick(teacher.departmentEn, teacher.departmentBn)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Gallery Preview */}
      <section className="bg-white border-t border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14] mb-2">
                {t.nav.photoGallery}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                {t.home.galleryTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#A17A14]"
            >
              <span>{t.home.viewFullGallery}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(photos.length > 0
              ? photos.map((p) => ({
                  src: p.mediaUrl,
                  title: pick(p.titleEn, p.titleBn),
                }))
              : defaultGalleryTiles
            ).map((tile, idx) => (
              <div
                key={`${tile.title}-${idx}`}
                className="group border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={tile.src}
                    alt={tile.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    fallbackTitle={tile.title}
                  />
                </div>
                <p className="p-3.5 text-xs font-medium text-slate-700">{tile.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Information Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="border border-slate-200 bg-white rounded-xl p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-[#0B1F3A]">{t.home.contactTitle}</h2>
            <div className="flex flex-wrap gap-6 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A17A14]" />
                {pick(
                  general?.addressEn,
                  general?.addressBn,
                  'Campus Address: [Pending Admin Entry]',
                  'ক্যাম্পাসের ঠিকানা: [তথ্য সংযোজন বাকি]',
                )}
              </span>
              <span className="inline-flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#A17A14]" />
                {general?.phone?.trim() ||
                  (lang === 'bn' ? '[অফিস ফোন সংযোজন বাকি]' : '[Phone Pending Admin Entry]')}
              </span>
              <span className="inline-flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#A17A14]" />
                {general?.email?.trim() ||
                  (lang === 'bn' ? '[অফিস ইমেইল সংযোজন বাকি]' : '[Email Pending Admin Entry]')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="px-6 py-3 bg-[#0B1F3A] hover:bg-[#102A43] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {t.home.openContactPage}
          </button>
        </div>
      </section>
    </div>
  );
}
