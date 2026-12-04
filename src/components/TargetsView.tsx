import React, { useState } from 'react';
import { CheckCircle2, Compass, Info, Shield, Target } from 'lucide-react';
import { calcKpssP94 } from '../data/kpssData';
import type { UserProfile, Gender, MsuSchool } from '../types';
import {
  calcExamMsuScores,
  calcExamNets,
  getSchoolCutoff,
  getSortedExams,
} from '../utils/scoring';

interface TargetsViewProps {
  user: UserProfile;
  schools: MsuSchool[];
  onSetTargetSchool: (schoolId: string) => void;
  onChangeGender: (gender: Gender) => void;
}

export const TargetsView: React.FC<TargetsViewProps> = ({
  user,
  schools,
  onSetTargetSchool,
  onChangeGender,
}) => {
  const isKpss = user.examTrack === 'kpss-ortaogretim';
  const [categoryFilter, setCategoryFilter] = useState<
    'Tümü' | 'Harp Okulu' | 'Astsubay MYO'
  >('Tümü');

  const ministries = Array.from(
    new Set(schools.map((s) => s.ministry).filter(Boolean) as string[])
  );
  const currentTargetItem =
    schools.find((s) => s.id === user.targetSchoolId) ?? schools[0];
  const [selectedMinistry, setSelectedMinistry] = useState<string>(
    currentTargetItem?.ministry ?? ministries[0] ?? ''
  );
  const ministryPositions = schools.filter(
    (s) => !selectedMinistry || s.ministry === selectedMinistry
  );
  const [selectedPositionId, setSelectedPositionId] = useState<string>(
    currentTargetItem?.id ?? ministryPositions[0]?.id ?? ''
  );

  const sortedExams = getSortedExams(user.exams);
  const latestExam = sortedExams[sortedExams.length - 1];
  const latestNets = latestExam ? calcExamNets(latestExam.scores) : null;
  const latestScores = latestExam ? calcExamMsuScores(latestExam.scores) : null;
  const kpssLatest = latestExam ? calcKpssP94(latestExam.scores) : null;

  const filteredSchools = isKpss
    ? schools.filter((s) => s.id === selectedPositionId)
    : schools.filter(
        (s) => categoryFilter === 'Tümü' || s.category === categoryFilter
      );

  return (
    <div className="space-y-6">
      {/* Header + Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {isKpss
                ? 'KPSS Ortaöğretim Hedef Kadro & P94 Taban Puanı Takibi'
                : 'MSÜ Hedef Okul & Çağrı Taban Puanı Takibi'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {isKpss
              ? 'KPSS Ortaöğretim (P94) son atama taban puanları baz alınarak mevcut P94 puanın ile hedef kadro arasındaki mesafeyi izle.'
              : 'ÖSYM / MSB son dönem çağrı taban puanları baz alınarak mevcut puanın ile hedef okul arasındaki mesafeyi izle.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Gender Toggle */}
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
            {(['Erkek', 'Kadin'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeGender(g)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  user.gender === g
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'Erkek' ? 'Erkek Aday Tabanı' : 'Kadın Aday Tabanı'}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          {!isKpss && (
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
              {(['Tümü', 'Harp Okulu', 'Astsubay MYO'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    categoryFilter === cat
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* YKS Important Reminder Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-950">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        {isKpss ? (
          <div>
            <strong className="font-semibold">
              KPSS Ortaöğretim (P94) Atama Notu:
            </strong>{' '}
            Merkezi atamalarda (VHKİ, Büro Personeli, Gümrük) doğrudan <strong>KPSS P94</strong> puanı kullanılır. Adalet Bakanlığı (Zabıt Katibi, İKM) kadrolarında ise 70+ P94 barajına ek olarak <strong>klavye / mülakat</strong> aşamaları uygulanır.
          </div>
        ) : (
          <div>
            <strong className="font-semibold">
              Kritik MSÜ + YKS Yerleştirme Kuralı:
            </strong>{' '}
            MSÜ sınav puanı yalnızca 2. seçim aşamalarına (FYT + Mülakat) çağrılmak için kullanılır. Nihai yerleştirmede <strong>Harp Okulları için TYT + AYT</strong>, <strong>Astsubay MYO’lar için TYT</strong> puanı zorunludur.
          </div>
        )}
      </div>

      {/* KPSS 2-Step Cascading Filter (Ministry -> Position) */}
      {isKpss && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Güncel İlanlardan Kadro Filtrele (Bakanlık → Pozisyon)
              </h3>
              <p className="text-xs text-slate-500">
                Önce bakanlık/kurum seçin, ardından pozisyonu belirleyin; yalnızca seçtiğiniz kadronun detay kartı açılır.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
              {ministries.length} Bakanlık • {schools.length} Güncel Pozisyon
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Bakanlık / Kurum Seçin
              </label>
              <select
                value={selectedMinistry}
                onChange={(e) => {
                  const nextMinistry = e.target.value;
                  setSelectedMinistry(nextMinistry);
                  const firstInMinistry = schools.find(
                    (s) => s.ministry === nextMinistry
                  );
                  if (firstInMinistry) {
                    setSelectedPositionId(firstInMinistry.id);
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
              >
                {ministries.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Pozisyon Seçin
              </label>
              <select
                value={selectedPositionId}
                onChange={(e) => setSelectedPositionId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
              >
                {ministryPositions.map((pos) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.name} (Taban: {getSchoolCutoff(pos, user.gender).toFixed(1)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Schools / Selected Position Grid */}
      <div className={isKpss ? 'mx-auto max-w-2xl' : 'grid gap-5 md:grid-cols-2'}>
        {filteredSchools.map((school) => {
          const isTarget = school.id === user.targetSchoolId;
          const cutoff = getSchoolCutoff(school, user.gender);
          const currentScore = isKpss
            ? kpssLatest?.p94 ?? 0
            : latestScores
              ? latestScores[school.puanTuru]
              : 0;
          const gap = Math.round((currentScore - cutoff) * 100) / 100;
          const progress = Math.min(
            100,
            Math.max(0, Math.round((currentScore / cutoff) * 100))
          );

          return (
            <div
              key={school.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition ${
                isTarget
                  ? 'border-amber-400 ring-2 ring-amber-400/30'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          school.category === 'Harp Okulu'
                            ? 'bg-blue-600 text-white'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {isKpss
                          ? 'KPSS Kadrosu'
                          : school.category}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                        {isKpss ? 'KPSS-P94' : `MSÜ-${school.puanTuru}`}
                      </span>
                      {isTarget && (
                        <span
                          key={user.targetSchoolId}
                          className="animate-target-pulse inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700"
                        >
                          <Target className="h-3 w-3" />
                          Aktif Hedefin
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-2 text-base font-bold text-slate-900">
                      {school.name}
                    </h3>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] font-semibold uppercase text-slate-400">
                      {isKpss ? 'Resmî Baraj / Ref.' : 'Referans Taban'}
                    </div>
                    <div className="font-mono text-lg font-bold text-slate-900">
                      {cutoff.toFixed(2)}
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {school.description}
                </p>

                {/* Progress Bar vs Current Score */}
                <div className="mt-4 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-600">
                      Güncel Tahmini Puanın:{' '}
                      <strong className="font-mono text-slate-900">
                        {latestScores ? currentScore.toFixed(2) : '-'}
                      </strong>
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        gap >= 0 ? 'text-emerald-700' : 'text-blue-600'
                      }`}
                    >
                      {gap >= 0
                        ? `+${gap.toFixed(2)} Puan Üstünde`
                        : `${Math.abs(gap).toFixed(2)} Puan Kaldı`}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`animate-bar-fill h-full rounded-full transition-all ${
                        gap >= 0 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Net Comparison */}
                <div className="mt-4">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Önerilen Net Dağılımı vs Son Denemen
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    {[
                      {
                        label: 'Türkçe',
                        need: school.hedefNetler.turkce,
                        have: latestNets?.turkce ?? 0,
                      },
                      {
                        label: 'Mat',
                        need: school.hedefNetler.matematik,
                        have: latestNets?.matematik ?? 0,
                      },
                      {
                        label: 'Sosyal',
                        need: school.hedefNetler.sosyal,
                        have: latestNets?.sosyal ?? 0,
                      },
                      {
                        label: 'Fen',
                        need: school.hedefNetler.fen,
                        have: latestNets?.fen ?? 0,
                      },
                    ].map((cell) => {
                      const ok = cell.have >= cell.need;
                      return (
                        <div
                          key={cell.label}
                          className={`rounded-lg border p-2 ${
                            ok
                              ? 'border-emerald-200 bg-emerald-50/60'
                              : 'border-slate-200 bg-white'
                          }`}
                        >
                          <div className="text-[10px] text-slate-500">
                            {cell.label}
                          </div>
                          <div className="font-mono mt-0.5 text-xs font-bold text-slate-900">
                            {cell.have.toFixed(0)} / {cell.need}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  {school.yksRequirement}
                </span>

                {isTarget ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Seçili Hedef
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetTargetSchool(school.id)}
                    className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Hedefim Yap
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
