import React, { useEffect, useState } from 'react';
import { Mail, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { fetchPublicTeachers } from '../firebase/services';
import type { Teacher } from '../types/models';
import { resolvePublicAsset } from '../components/RouterContext';
import { EmptyState, ErrorBanner, LoadingState, PageHeader, SafeImage } from '../components/SharedUI';

export function AboutInstitutionPage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const about = settings.about;
  const general = settings.general;

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.aboutInstitution}
        subtitle={
          lang === 'bn'
            ? 'কাশিনাথ আলাউদ্দিন স্কুল অ্যান্ড কলেজের প্রাতিষ্ঠানিক পরিচিতি ও প্রশাসনিক কাঠামো'
            : 'Institutional profile, official identity, and educational overview of Kashinath Alauddin School and College.'
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14]">
              {t.common.placeholderNotice}
            </p>
            <h2 className="text-2xl font-bold text-[#0B1F3A]">
              {pick(
                about?.titleEn,
                about?.titleBn,
                'About Kashinath Alauddin School and College',
                'কাশিনাথ আলাউদ্দিন স্কুল অ্যান্ড কলেজ পরিচিতি',
              )}
            </h2>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {pick(
                about?.bodyEn,
                about?.bodyBn,
                'Official institutional profile details—including founding year, campus area, EIIN code, and educational board affiliation—will appear here once published by the institution administrator.',
                'প্রতিষ্ঠানের স্থাপনের বছর, ক্যাম্পাসের বিবরণ, ইআইআইএন (EIIN) নম্বর এবং শিক্ষা বোর্ডের অনুমোদন সংক্রান্ত বিস্তারিত তথ্য অ্যাডমিন ড্যাশবোর্ড থেকে যুক্ত করার পর এখানে প্রদর্শিত হবে।',
              )}
            </p>
          </div>
          <div className="lg:col-span-5 border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="aspect-[4/3]">
              <SafeImage
                src={resolvePublicAsset(about?.heroImageUrl?.trim() || '/src/assets/images/campus_courtyard_1796621513633.jpg')}
                alt={t.institutionName}
                className="w-full h-full object-cover"
              />
            </div>
            <dl className="divide-y divide-slate-100 p-5 text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t.eiinLabel}</dt>
                <dd className="font-semibold text-[#0B1F3A]">
                  {general?.eiin?.trim() || t.eiinPlaceholder}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{t.establishedLabel}</dt>
                <dd className="font-semibold text-[#0B1F3A]">
                  {general?.establishedYear?.trim() || t.establishedPlaceholder}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500">{lang === 'bn' ? 'অবস্থান' : 'Campus'}</dt>
                <dd className="font-medium text-slate-800 text-right">
                  {pick(
                    general?.addressEn,
                    general?.addressBn,
                    '[Pending Admin Entry]',
                    '[সংযোজন বাকি]',
                  )}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HistoryMissionPage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const history = settings.history;

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.historyMission}
        subtitle={
          lang === 'bn'
            ? 'প্রতিষ্ঠানের ঐতিহ্য, লক্ষ্য ও শিক্ষাদর্শন'
            : 'Institutional heritage, educational mission, and guiding principles.'
        }
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h2 className="text-2xl font-bold text-[#0B1F3A] mb-4">
            {lang === 'bn' ? 'প্রতিষ্ঠানের ইতিহাস' : 'Institutional History'}
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {pick(
              history?.bodyEn,
              history?.bodyBn,
              '[Official Institution History Placeholder] — Verified historical records, founding milestones, and benefactor tributes for Kashinath Alauddin School and College can be entered in Admin Dashboard > Site Content.',
              '[অফিশিয়াল ইতিহাস প্লেসহোল্ডার] — কাশিনাথ আলাউদ্দিন স্কুল অ্যান্ড কলেজের প্রতিষ্ঠার ইতিহাস, প্রতিষ্ঠাতাগণের অবদান এবং গুরুত্বপূর্ণ মাইলফলক অ্যাডমিন ড্যাশবোর্ডের সাইট কন্টেন্ট থেকে যুক্ত করা যাবে।',
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <h3 className="text-lg font-bold text-[#0B1F3A] mb-3">
              {lang === 'bn' ? 'আমাদের লক্ষ্য (Mission)' : 'Our Mission'}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {pick(
                history?.subtitleEn,
                history?.subtitleBn,
                'To foster intellectual discipline, ethical responsibility, scientific curiosity, and civic leadership among students across school and college divisions.',
                'স্কুল ও কলেজ পর্যায়ের শিক্ষার্থীদের মাঝে নৈতিক মূল্যবোধ, বিজ্ঞানমনস্কতা, সুশৃঙ্খল জ্ঞানার্জন এবং সামাজিক নেতৃত্বগুণ বিকশিত করা।',
              )}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-7">
            <h3 className="text-lg font-bold text-[#0B1F3A] mb-3">
              {lang === 'bn' ? 'আমাদের রূপকল্প (Vision)' : 'Our Vision'}
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {lang === 'bn'
                ? 'আধুনিক ও মানবিক শিক্ষার সমন্বয়ে একটি আদর্শ ও আস্থাভাজন শিক্ষাপ্রতিষ্ঠান হিসেবে জাতি গঠনে ভূমিকা রাখা।'
                : 'To serve as a trusted center of secondary and higher secondary learning grounded in integrity, clarity, and inclusive student growth.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PrincipalMessagePage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const principal = settings.principal;

  const principalName = pick(
    principal?.principalNameEn,
    principal?.principalNameBn,
    t.home.principalPlaceholderName,
    t.home.principalPlaceholderName,
  );

  return (
    <div>
      <PageHeader eyebrow={t.institutionName} title={t.nav.principalMessage} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row gap-8 items-start mb-8 pb-8 border-b border-slate-200">
            <div className="w-36 h-44 rounded-xl overflow-hidden border border-slate-200 shrink-0">
              <SafeImage
                src={principal?.principalPhotoUrl}
                alt={principalName}
                className="w-full h-full object-cover"
                fallbackTitle={principalName}
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#A17A14] mb-2">
                {lang === 'bn' ? 'অধ্যক্ষ মহোদয়' : 'Office of the Principal'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B1F3A] mb-2">{principalName}</h2>
              <p className="text-sm text-slate-600">{t.institutionName}</p>
            </div>
          </div>

          <div className="prose prose-slate max-w-none">
            <p className="text-slate-700 leading-loose whitespace-pre-line">
              {pick(
                principal?.bodyEn,
                principal?.bodyBn,
                t.home.principalPlaceholderMsg,
                t.home.principalPlaceholderMsg,
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GoverningBodyPage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const governing = settings.governingBody;
  const [leaders, setLeaders] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicTeachers()
      .then((list) => setLeaders(list.filter((item) => item.isLeadership)))
      .catch(() => setLeaders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.governingBody}
        subtitle={
          lang === 'bn'
            ? 'প্রতিষ্ঠানের গভর্নিং বডি ও প্রশাসনিক পর্ষদের বিবরণ'
            : 'Official governing body roster and institutional oversight committee.'
        }
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h2 className="text-xl font-bold text-[#0B1F3A] mb-3">
            {pick(
              governing?.titleEn,
              governing?.titleBn,
              'Governing Body Overview',
              'গভর্নিং বডি পরিচিতি',
            )}
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {pick(
              governing?.bodyEn,
              governing?.bodyBn,
              '[Official Governing Body Roster Pending Admin Entry] — Verified names, roles, and term dates of the Governing Body Chairperson and members can be updated in the Admin Dashboard.',
              '[গভর্নিং বডির তালিকা অ্যাডমিন দ্বারা সংযোজনের অপেক্ষায়] — সভাপতি ও সম্মানিত সদস্যবৃন্দের যাচাইকৃত নাম ও পদবি অ্যাডমিন ড্যাশবোর্ড থেকে যুক্ত করা যাবে।',
            )}
          </p>
        </div>

        {loading ? (
          <LoadingState />
        ) : leaders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {leaders.map((leader) => (
              <div
                key={leader.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3]">
                  <SafeImage
                    src={leader.photoUrl}
                    alt={pick(leader.nameEn, leader.nameBn)}
                    className="w-full h-full object-cover"
                    fallbackTitle={pick(leader.nameEn, leader.nameBn)}
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-[#0B1F3A]">
                    {pick(leader.nameEn, leader.nameBn)}
                  </h3>
                  <p className="text-xs font-semibold text-[#A17A14] mt-1">
                    {pick(leader.designationEn, leader.designationBn)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {pick(leader.departmentEn, leader.departmentBn)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function TeachersStaffPage() {
  const { lang, t, pick } = useLanguage();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTeachers = () => {
    setLoading(true);
    setError('');
    fetchPublicTeachers()
      .then((list) => setTeachers(list))
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load directory.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const departments = Array.from(
    new Set(teachers.map((item) => item.departmentEn).filter(Boolean)),
  );

  const filtered = teachers.filter((item) => {
    if (deptFilter !== 'all' && item.departmentEn !== deptFilter) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      item.nameEn.toLowerCase().includes(q) ||
      item.nameBn.toLowerCase().includes(q) ||
      item.designationEn.toLowerCase().includes(q) ||
      item.departmentEn.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.teachersStaff}
        subtitle={
          lang === 'bn'
            ? 'অভিজ্ঞ শিক্ষকমণ্ডলী ও প্রশাসনিক কর্মকর্তা-কর্মচারীবৃন্দের তালিকা'
            : 'Verified directory of faculty members and institutional staff.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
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
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter by department"
            className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm"
          >
            <option value="all">{t.common.allCategories}</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorBanner message={error} onRetry={loadTeachers} />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((teacher) => (
              <article
                key={teacher.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3]">
                  <SafeImage
                    src={teacher.photoUrl}
                    alt={pick(teacher.nameEn, teacher.nameBn)}
                    className="w-full h-full object-cover"
                    fallbackTitle={pick(teacher.nameEn, teacher.nameBn)}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    {pick(teacher.nameEn, teacher.nameBn)}
                  </h2>
                  <p className="text-xs font-semibold text-[#A17A14] mt-1">
                    {pick(teacher.designationEn, teacher.designationBn)}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {pick(teacher.departmentEn, teacher.departmentBn)}
                  </p>
                  {(teacher.qualificationEn || teacher.qualificationBn) && (
                    <p className="text-xs text-slate-500 mt-2">
                      {pick(teacher.qualificationEn, teacher.qualificationBn)}
                    </p>
                  )}
                  {teacher.officeEmail && (
                    <p className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs text-slate-600">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{teacher.officeEmail}</span>
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
