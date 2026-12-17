import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { resolvePublicAsset, useRouter } from './RouterContext';
import { useSiteData } from '../context/SiteDataContext';

interface NavDropdownItem {
  label: string;
  href: string;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, t, pick } = useLanguage();
  const { path, navigate } = useRouter();
  const { settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const general = settings.general;
  const eiinText = general?.eiin?.trim() || t.eiinPlaceholder;
  const estText = general?.establishedYear?.trim() || t.establishedPlaceholder;
  const addressText = pick(
    general?.addressEn,
    general?.addressBn,
    'Campus Address: [To be updated in Admin Site Settings]',
    'ক্যাম্পাসের ঠিকানা: [অ্যাডমিন সাইট সেটিংস থেকে হালনাগাদযোগ্য]',
  );
  const phoneText =
    general?.phone?.trim() ||
    (lang === 'bn' ? '[অফিস ফোন সংযোজন বাকি]' : '[Office Phone Pending Admin Entry]');
  const emailText =
    general?.email?.trim() ||
    (lang === 'bn' ? '[অফিস ইমেইল সংযোজন বাকি]' : '[Office Email Pending Admin Entry]');

  const aboutItems: NavDropdownItem[] = [
    { label: t.nav.aboutInstitution, href: '/about' },
    { label: t.nav.historyMission, href: '/history-mission' },
    { label: t.nav.principalMessage, href: '/principal-message' },
    { label: t.nav.governingBody, href: '/governing-body' },
    { label: t.nav.teachersStaff, href: '/teachers' },
  ];

  const academicItems: NavDropdownItem[] = [
    { label: t.nav.academicInfo, href: '/academics' },
    { label: t.nav.classesDepartments, href: '/classes-departments' },
    { label: t.nav.admissionInfo, href: '/admission-info' },
    { label: t.nav.onlineAdmission, href: '/admission' },
    { label: t.nav.examResults, href: '/results' },
    { label: t.nav.classRoutine, href: '/routine' },
    { label: t.nav.academicCalendar, href: '/academic-calendar' },
    { label: t.nav.syllabusDownloads, href: '/syllabus' },
  ];

  const campusItems: NavDropdownItem[] = [
    { label: t.nav.photoGallery, href: '/gallery' },
    { label: t.nav.videoGallery, href: '/videos' },
    { label: t.nav.studentActivities, href: '/student-activities' },
    { label: t.nav.privacyPolicy, href: '/privacy-policy' },
  ];

  const handleNav = (href: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Slim Non-Sticky Institutional Utility Strip */}
      <div className="bg-[#0B1F3A] text-slate-200 border-b border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 truncate">
            <span className="truncate">
              {t.eiinLabel}: <strong className="font-medium text-white">{eiinText}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-500">
              ·
            </span>
            <span className="hidden sm:inline truncate">
              {t.establishedLabel}: <strong className="font-medium text-white">{estText}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="/results"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/results');
              }}
              className="hidden sm:inline hover:text-[#D9B44A] transition-colors whitespace-nowrap"
            >
              {t.nav.results}
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/admin');
              }}
              className="hover:text-[#D9B44A] transition-colors whitespace-nowrap"
            >
              {t.nav.adminPortal}
            </a>
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center border border-white/20 rounded overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#C59B27] text-[#0B1F3A]'
                    : 'bg-transparent text-slate-200 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  lang === 'bn'
                    ? 'bg-[#C59B27] text-[#0B1F3A]'
                    : 'bg-transparent text-slate-200 hover:text-white'
                }`}
              >
                বাং
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Header (3-Zone Contract: Brand — 5 Concise Links — 1 Primary Action) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="flex items-center gap-2.5 text-[#0B1F3A] font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0"
          >
            <img
              src={resolvePublicAsset(general?.heroImageUrl?.trim() || '/src/assets/images/institution_crest_1796621514724.jpg')}
              alt={t.institutionName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-[#C59B27]/50 shrink-0"
            />
            <span className="font-editorial">{t.institutionShort}</span>
          </a>

          {/* Zone 2: 5 Concise Single-Line Desktop Nav Items */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                path === '/'
                  ? 'border-[#C59B27] text-[#0B1F3A] font-semibold'
                  : 'border-transparent hover:text-[#0B1F3A]'
              }`}
            >
              {t.nav.home}
            </a>

            {/* About Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('about')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'about'}
                onClick={() => setOpenMenu(openMenu === 'about' ? null : 'about')}
                className="flex items-center gap-1 py-1 text-slate-700 hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
              >
                <span>{t.nav.about}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openMenu === 'about' && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-lg py-2">
                    {aboutItems.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(item.href);
                        }}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          path === item.href
                            ? 'bg-slate-50 text-[#0B1F3A] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Academics Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('academics')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'academics'}
                onClick={() => setOpenMenu(openMenu === 'academics' ? null : 'academics')}
                className="flex items-center gap-1 py-1 text-slate-700 hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
              >
                <span>{t.nav.academics}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openMenu === 'academics' && (
                <div className="absolute left-0 top-full pt-2 w-64 z-50">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-lg py-2">
                    {academicItems.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(item.href);
                        }}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          path === item.href
                            ? 'bg-slate-50 text-[#0B1F3A] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <a
              href="/notices"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/notices');
              }}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                path.startsWith('/notices')
                  ? 'border-[#C59B27] text-[#0B1F3A] font-semibold'
                  : 'border-transparent hover:text-[#0B1F3A]'
              }`}
            >
              {t.nav.notices}
            </a>

            {/* Campus & Contact Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('campus')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'campus'}
                onClick={() => setOpenMenu(openMenu === 'campus' ? null : 'campus')}
                className="flex items-center gap-1 py-1 text-slate-700 hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
              >
                <span>{t.nav.campus}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {openMenu === 'campus' && (
                <div className="absolute right-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-lg py-2">
                    {campusItems.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(item.href);
                        }}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          path === item.href
                            ? 'bg-slate-50 text-[#0B1F3A] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {item.label}
                      </a>
                    ))}
                    <a
                      href="/contact"
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav('/contact');
                      }}
                      className={`block px-4 py-2 text-sm transition-colors ${
                        path === '/contact'
                          ? 'bg-slate-50 text-[#0B1F3A] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                      }`}
                    >
                      {t.nav.contactUs}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/admission"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/admission');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#102A43] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.applyNow}
            </a>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer covering all 20 pages */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <a
                href="/admission"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/admission');
                }}
                className="flex-1 text-center py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                {t.nav.applyNow}
              </a>
              <a
                href="/results"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/results');
                }}
                className="flex-1 text-center py-2.5 border border-slate-300 text-slate-800 text-sm font-semibold rounded-lg"
              >
                {t.nav.results}
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  {t.footer.colInstitution}
                </p>
                <div className="space-y-1">
                  {[{ label: t.nav.home, href: '/' }, ...aboutItems].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.href);
                      }}
                      className="block py-1.5 text-slate-700 hover:text-[#0B1F3A]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  {t.footer.colAcademics}
                </p>
                <div className="space-y-1">
                  {[{ label: t.nav.noticeBoard, href: '/notices' }, ...academicItems].map(
                    (item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNav(item.href);
                        }}
                        className="block py-1.5 text-slate-700 hover:text-[#0B1F3A]"
                      >
                        {item.label}
                      </a>
                    ),
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  {t.footer.colResources}
                </p>
                <div className="space-y-1">
                  {[
                    ...campusItems,
                    { label: t.nav.contactUs, href: '/contact' },
                    { label: t.nav.adminPortal, href: '/admin' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.href);
                      }}
                      className="block py-1.5 text-slate-700 hover:text-[#0B1F3A]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Institutional Footer */}
      <footer className="bg-[#0B1F3A] text-slate-300 border-t-2 border-[#C59B27]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={resolvePublicAsset(general?.heroImageUrl?.trim() || '/src/assets/images/institution_crest_1796621514724.jpg')}
                  alt={t.institutionName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#C59B27]"
                />
                <span className="font-editorial text-white font-semibold text-base">
                  {t.institutionName}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">{t.motto}</p>
              <p className="text-xs text-slate-400">
                {t.eiinLabel}: {eiinText} · {t.establishedLabel}: {estText}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D9B44A] mb-4">
                {t.footer.colInstitution}
              </h3>
              <ul className="space-y-2 text-sm">
                {aboutItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.href);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D9B44A] mb-4">
                {t.footer.colAcademics}
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { label: t.nav.noticeBoard, href: '/notices' },
                  ...academicItems.slice(0, 6),
                  { label: t.nav.syllabusDownloads, href: '/syllabus' },
                ].map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.href);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D9B44A] mb-4">
                {t.footer.colContact}
              </h3>
              <div className="space-y-2 text-sm text-slate-300 mb-4">
                <p>{addressText}</p>
                <p>{phoneText}</p>
                <p>{emailText}</p>
              </div>
              <ul className="space-y-1.5 text-sm">
                <li>
                  <a
                    href="/gallery"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/gallery');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.photoGallery}
                  </a>
                </li>
                <li>
                  <a
                    href="/videos"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/videos');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.videoGallery}
                  </a>
                </li>
                <li>
                  <a
                    href="/student-activities"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/student-activities');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.studentActivities}
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('/contact');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {t.nav.contactUs}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {t.institutionName}. {t.footer.rights}
            </p>
            <div className="flex items-center gap-5">
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/privacy-policy');
                }}
                className="hover:text-white transition-colors"
              >
                {t.footer.privacy}
              </a>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/admin');
                }}
                className="hover:text-white transition-colors"
              >
                {t.nav.adminPortal}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
