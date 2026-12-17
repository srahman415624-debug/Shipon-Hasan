import React, { useEffect, useState } from 'react';
import { ExternalLink, PlayCircle, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { fetchPublicGalleries } from '../firebase/services';
import type { GalleryCategory, GalleryItem } from '../types/models';
import { EmptyState, LoadingState, PageHeader, SafeImage } from '../components/SharedUI';

export function PhotoGalleryPage() {
  const { lang, t, pick } = useLanguage();
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [category, setCategory] = useState<GalleryCategory | 'all'>('all');
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicGalleries()
      .then((list) => setPhotos(list.filter((i) => i.mediaType === 'photo')))
      .catch(() => setPhotos([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = photos.filter((p) => (category === 'all' ? true : p.category === category));

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.photoGallery}
        subtitle={
          lang === 'bn'
            ? 'ক্যাম্পাস, একাডেমিক কার্যক্রম ও অনুষ্ঠানের আলোকচিত্র সংগ্রহ'
            : 'Campus architecture, laboratories, academic milestones, and institutional events.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {(['all', 'campus', 'academic', 'cultural', 'sports', 'ceremony'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                category === cat
                  ? 'bg-white text-[#0B1F3A] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden group"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={item.mediaUrl}
                    alt={pick(item.titleEn, item.titleBn)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    fallbackTitle={pick(item.titleEn, item.titleBn)}
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500 capitalize mb-1">
                    {item.category}
                    {item.eventDate ? ` · ${item.eventDate}` : ''}
                  </p>
                  <h2 className="text-sm font-bold text-[#0B1F3A]">
                    {pick(item.titleEn, item.titleBn)}
                  </h2>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl max-w-3xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h3 className="font-bold text-[#0B1F3A] text-sm">
                {pick(selected.titleEn, selected.titleBn)}
              </h3>
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden bg-slate-950">
              <SafeImage
                src={selected.mediaUrl}
                alt={pick(selected.titleEn, selected.titleBn)}
                className="w-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
            {(selected.captionEn || selected.captionBn) && (
              <p className="p-5 text-sm text-slate-700">
                {pick(selected.captionEn, selected.captionBn)}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function VideoGalleryPage() {
  const { lang, t, pick } = useLanguage();
  const [videos, setVideos] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicGalleries()
      .then((list) => setVideos(list.filter((i) => i.mediaType === 'video')))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.videoGallery}
        subtitle={
          lang === 'bn'
            ? 'প্রতিষ্ঠানের অনুষ্ঠান, সেমিনার ও শিক্ষামূলক ভিডিও সংরক্ষণ'
            : 'Official recordings of campus ceremonies, academic seminars, and student programs.'
        }
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <LoadingState />
        ) : videos.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((vid) => (
              <article
                key={vid.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-[#0B1F3A] relative flex items-center justify-center">
                  {vid.thumbnailUrl ? (
                    <SafeImage
                      src={vid.thumbnailUrl}
                      alt={pick(vid.titleEn, vid.titleBn)}
                      className="w-full h-full object-cover opacity-80"
                    />
                  ) : null}
                  <PlayCircle className="w-12 h-12 text-[#D9B44A] absolute" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-500 capitalize mb-1">{vid.category}</p>
                  <h2 className="text-base font-bold text-[#0B1F3A] mb-2">
                    {pick(vid.titleEn, vid.titleBn)}
                  </h2>
                  {(vid.captionEn || vid.captionBn) && (
                    <p className="text-sm text-slate-600 mb-4">
                      {pick(vid.captionEn, vid.captionBn)}
                    </p>
                  )}
                  <a
                    href={vid.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#A17A14]"
                  >
                    <span>{lang === 'bn' ? 'ভিডিও দেখুন' : 'Watch Video'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StudentActivitiesPage() {
  const { lang, t, pick } = useLanguage();
  const { settings } = useSiteData();
  const activities = settings.activities;

  const clubs = [
    {
      title: lang === 'bn' ? 'বিজ্ঞান ও প্রযুক্তি ক্লাব' : 'Science & Robotics Club',
      desc:
        lang === 'bn'
          ? 'বিজ্ঞান মেলা, প্রজেক্ট প্রদর্শনী এবং অলিম্পিয়াড প্রস্তুতি।'
          : 'Science fairs, laboratory exhibitions, and Olympiad preparation.',
    },
    {
      title: lang === 'bn' ? 'বিতর্ক ও সাহিত্য সংসদ' : 'Debate & Literary Society',
      desc:
        lang === 'bn'
          ? 'বাংলা ও ইংরেজি বিতর্ক, রচনা প্রতিযোগিতা এবং দেয়ালিকা প্রকাশনা।'
          : 'Inter-class debate, public speaking, and bilingual literary publications.',
    },
    {
      title: lang === 'bn' ? 'ক্রীড়া ও স্কাউটিং কার্যক্রম' : 'Athletics & Scouting Unit',
      desc:
        lang === 'bn'
          ? 'বার্ষিক ক্রীড়া প্রতিযোগিতা, স্কাউট ও রেড ক্রিসেন্ট সেবা কার্যক্রম।'
          : 'Annual athletics meet, Scouting discipline, and community service.',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t.institutionName}
        title={t.nav.studentActivities}
        subtitle={
          lang === 'bn'
            ? 'শিক্ষার্থীদের সহশিক্ষা, সাংস্কৃতিক ও ক্রীড়া কার্যক্রম'
            : 'Co-curricular clubs, cultural programs, sports, and student leadership.'
        }
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h2 className="text-xl font-bold text-[#0B1F3A] mb-3">
            {pick(
              activities?.titleEn,
              activities?.titleBn,
              'Co-Curricular Life',
              'সহশিক্ষা কার্যক্রম',
            )}
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">
            {pick(
              activities?.bodyEn,
              activities?.bodyBn,
              'Alongside classroom instruction, students participate in academic clubs, cultural observances, annual sports, and community service initiatives supervised by faculty advisors.',
              'শ্রেণিকক্ষের পাঠদানের পাশাপাশি শিক্ষার্থীরা শিক্ষকমণ্ডলীর তত্ত্বাবধানে বিভিন্ন ক্লাব, জাতীয় দিবস উদ্‌যাপন, বার্ষিক ক্রীড়া ও স্কাউটিং কার্যক্রমে অংশগ্রহণ করে।',
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {clubs.map((club) => (
            <div key={club.title} className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-bold text-[#0B1F3A] mb-2">{club.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{club.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
