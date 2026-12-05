import React, { useState } from 'react';
import { BookOpenCheck, Search, Star } from 'lucide-react';
import type {
  UserProfile,
  CurriculumSubject,
  TopicProgress,
  TopicStatus,
} from '../types';

interface TopicsViewProps {
  user: UserProfile;
  onUpdateTopic: (
    topicId: string,
    patch: Partial<Pick<TopicProgress, 'status' | 'solvedCount' | 'confidence'>>
  ) => void;
}

const SUBJECTS: CurriculumSubject[] = [
  'Türkçe',
  'Matematik',
  'Geometri',
  'Tarih',
  'Coğrafya',
  'Felsefe/Din',
  'Fizik',
  'Kimya',
  'Biyoloji',
];

const STATUS_META: Record<
  TopicStatus,
  { label: string; className: string }
> = {
  Baslanmadi: {
    label: 'Başlanmadı',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  Calisiliyor: {
    label: 'Çalışılıyor',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  SoruCozuluyor: {
    label: 'Soru Çözülüyor',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  Tamamlandi: {
    label: 'Tamamlandı',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  TekrarGerekli: {
    label: 'Tekrar Gerekli',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const TopicsView: React.FC<TopicsViewProps> = ({
  user,
  onUpdateTopic,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'Tümü' | CurriculumSubject>(
    'Tümü'
  );
  const [statusFilter, setStatusFilter] = useState<'Tümü' | TopicStatus>('Tümü');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const TOPICS_PER_PAGE = 10;

  const filteredTopics = user.topics.filter((t) => {
    if (subjectFilter !== 'Tümü' && t.subject !== subjectFilter) return false;
    if (statusFilter !== 'Tümü' && t.status !== statusFilter) return false;
    if (
      search.trim() &&
      !t.title.toLowerCase().includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredTopics.length / TOPICS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedTopics = filteredTopics.slice(
    (safePage - 1) * TOPICS_PER_PAGE,
    safePage * TOPICS_PER_PAGE
  );

  const totalCompleted = user.topics.filter(
    (t) => t.status === 'Tamamlandi'
  ).length;
  const repeatCount = user.topics.filter(
    (t) => t.status === 'TekrarGerekli'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {user.examTrack === 'kpss-ortaogretim'
                ? 'KPSS Ortaöğretim Müfredat & Konu Hakimiyet Takibi'
                : 'MSÜ Müfredat & Konu Hakimiyet Takibi'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {totalCompleted}/{user.topics.length} konu tamamlandı •{' '}
            <strong className="text-rose-600">{repeatCount} konu</strong> tekrar bekliyor
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Konu ara (ör. Optik, Paragraf)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-slate-900"
          />
        </div>
      </div>

      {/* Subject Progress Pills */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {SUBJECTS.map((subj) => {
          const items = user.topics.filter((t) => t.subject === subj);
          const done = items.filter((t) => t.status === 'Tamamlandi').length;
          const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
          const active = subjectFilter === subj;

          return (
            <button
              key={subj}
              type="button"
              onClick={() => {
                setSubjectFilter(active ? 'Tümü' : subj);
                setCurrentPage(1);
              }}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-slate-900 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{subj}</span>
                <span className="font-mono">%{pct}</span>
              </div>
              <div
                className={`mt-2 h-1.5 w-full overflow-hidden rounded-full ${
                  active ? 'bg-white/20' : 'bg-slate-100'
                }`}
              >
                <div
                  className={`animate-bar-fill h-full rounded-full ${
                    active ? 'bg-blue-600' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div
                className={`mt-1.5 text-[10px] ${
                  active ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {done}/{items.length} konu tamamlandı
              </div>
            </button>
          );
        })}
      </div>

      {/* Status Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setStatusFilter('Tümü');
            setCurrentPage(1);
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            statusFilter === 'Tümü'
              ? 'bg-blue-600 text-white'
              : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          Tüm Durumlar ({user.topics.length})
        </button>
        {(Object.keys(STATUS_META) as TopicStatus[]).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setCurrentPage(1);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              statusFilter === st
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {STATUS_META[st].label}
          </button>
        ))}
      </div>

      {/* Topic List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="divide-y divide-slate-100">
          {pagedTopics.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70"
            >
              <div className="min-w-[240px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {topic.subject}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                      topic.importance === 'Yüksek Önem'
                        ? 'bg-slate-100 text-slate-600'
                        : topic.importance === 'Orta'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {topic.importance}
                  </span>
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900">
                  {topic.title}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Solved Questions Counter */}
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs">
                  <span className="text-slate-500">Soru:</span>
                  <strong className="font-mono text-slate-900">
                    {topic.solvedCount}
                  </strong>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTopic(topic.id, {
                        solvedCount: topic.solvedCount + 20,
                      })
                    }
                    className="ml-1 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 border border-slate-200 hover:bg-slate-100"
                  >
                    +20
                  </button>
                </div>

                {/* Confidence Stars */}
                <div className="flex items-center gap-0.5" title="Hakimiyet Seviyesi">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        onUpdateTopic(topic.id, { confidence: star })
                      }
                      className="p-0.5"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= topic.confidence
                            ? 'fill-amber-400 text-white'
                            : 'text-slate-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Status Select */}
                <select
                  value={topic.status}
                  onChange={(e) =>
                    onUpdateTopic(topic.id, {
                      status: e.target.value as TopicStatus,
                    })
                  }
                  className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold outline-none ${
                    STATUS_META[topic.status].className
                  }`}
                >
                  {(Object.keys(STATUS_META) as TopicStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        {filteredTopics.length > TOPICS_PER_PAGE && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">
            <span className="text-xs font-medium text-slate-500">
              Sayfa {safePage} / {totalPages} (Toplam {filteredTopics.length} konu)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Önceki
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`h-7 min-w-7 rounded-lg px-2 text-xs font-bold transition ${
                    safePage === page
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sonraki →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
