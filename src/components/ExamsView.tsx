import React, { useState } from 'react';
import {
  Calculator,
  PlusCircle,
  SlidersHorizontal,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { UserProfile, MockExam, MsuSchool } from '../types';
import { loadSystemSettings } from '../utils/adminStore';
import {
  calcExamMsuScores,
  calcExamNets,
  calcMsuScoresFromNets,
  calcNet,
  getSchoolCutoff,
  getSortedExams,
} from '../utils/scoring';
import { NetTrendChart } from './NetTrendChart';

interface ExamsViewProps {
  user: UserProfile;
  schools: MsuSchool[];
  onAddExam: (exam: Omit<MockExam, 'id'>) => void;
  onDeleteExam: (examId: string) => void;
}

const DEFAULT_FORM = {
  title: '',
  publisher: '',
  date: '2026-11-19',
  durationMinutes: 165,
  turkceD: 29,
  turkceY: 5,
  matD: 24,
  matY: 4,
  sosyalD: 13,
  sosyalY: 3,
  fenD: 12,
  fenY: 3,
  weakTopicsText: 'Optik, Problemler',
  note: '',
};

export const ExamsView: React.FC<ExamsViewProps> = ({
  user,
  schools,
  onAddExam,
  onDeleteExam,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [formError, setFormError] = useState('');

  const sysSettings = loadSystemSettings();
  const isTrialOnly =
    !user.isDemo && (!user.subscription || user.subscription.pricePaid === 0);
  const trialExamLimitReached =
    isTrialOnly && user.exams.length >= sysSettings.trialMaxExams;

  // What-If simulator sliders initialized from latest exam
  const sortedExams = getSortedExams(user.exams);
  const latestExam = sortedExams[sortedExams.length - 1];
  const latestNets = latestExam
    ? calcExamNets(latestExam.scores)
    : { turkce: 25, matematik: 20, sosyal: 11, fen: 10, toplam: 66 };

  const [simNets, setSimNets] = useState({
    turkce: Math.max(0, Math.round(latestNets.turkce)),
    matematik: Math.max(0, Math.round(latestNets.matematik)),
    sosyal: Math.max(0, Math.round(latestNets.sosyal)),
    fen: Math.max(0, Math.round(latestNets.fen)),
  });

  const simScores = calcMsuScoresFromNets(simNets);
  const simTotalNet =
    simNets.turkce + simNets.matematik + simNets.sosyal + simNets.fen;

  const previewScores = {
    turkce: { dogru: form.turkceD, yanlis: form.turkceY },
    matematik: { dogru: form.matD, yanlis: form.matY },
    sosyal: { dogru: form.sosyalD, yanlis: form.sosyalY },
    fen: { dogru: form.fenD, yanlis: form.fenY },
  };
  const previewNets = calcExamNets(previewScores);
  const previewMsu = calcExamMsuScores(previewScores);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trialExamLimitReached) {
      setFormError(
        'Ücretsiz deneme sürümünde en fazla 2 deneme kaydı eklenebilir. Sınırsız kayıt için pakete geçin.'
      );
      return;
    }
    if (!form.title.trim()) {
      setFormError('Lütfen deneme adını girin.');
      return;
    }
    if (form.turkceD + form.turkceY > 40) {
      setFormError('Türkçe Doğru + Yanlış toplamı 40 soruyu aşamaz.');
      return;
    }
    if (form.matD + form.matY > 40) {
      setFormError('Temel Matematik Doğru + Yanlış toplamı 40 soruyu aşamaz.');
      return;
    }
    if (form.sosyalD + form.sosyalY > 20) {
      setFormError('Sosyal Bilimler Doğru + Yanlış toplamı 20 soruyu aşamaz.');
      return;
    }
    if (form.fenD + form.fenY > 20) {
      setFormError('Fen Bilimleri Doğru + Yanlış toplamı 20 soruyu aşamaz.');
      return;
    }

    setFormError('');
    onAddExam({
      title: form.title.trim(),
      publisher: form.publisher.trim() || 'Genel Yayın',
      date: form.date,
      durationMinutes: Math.min(165, Math.max(30, form.durationMinutes)),
      scores: previewScores,
      weakTopics: form.weakTopicsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      note: form.note.trim() || undefined,
    });

    setForm(DEFAULT_FORM);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {user.examTrack === 'kpss-ortaogretim'
              ? 'KPSS Ortaöğretim Deneme Analizi & P94 Puan Motoru'
              : 'MSÜ Deneme Analizi & Puan Motoru'}
          </h2>
          <p className="text-xs text-slate-500">
            {user.examTrack === 'kpss-ortaogretim'
              ? '120 soruluk (130 dk) KPSS GY-GK oturumlarına göre otomatik net ve P94 puan analizi'
              : '120 soruluk (165 dk) MSÜ oturumlarına göre otomatik net, 4 puan türü (SAY/EA/SÖZ/GN) ve hata analizi'}
          </p>
        </div>
        <button
          type="button"
          disabled={trialExamLimitReached}
          onClick={() => setShowAddForm((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition ${
            trialExamLimitReached
              ? 'cursor-not-allowed bg-slate-400'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          <PlusCircle className="h-4 w-4 text-white" />
          {trialExamLimitReached
            ? 'Deneme Kaydı Limiti (2/2)'
            : showAddForm
              ? 'Formu Kapat'
              : user.examTrack === 'kpss-ortaogretim'
                ? 'Yeni KPSS Denemesi Ekle'
                : 'Yeni MSÜ Denemesi Ekle'}
        </button>
      </div>

      {/* Add New Exam Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-300 bg-white p-6 shadow-md"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Yeni Deneme Sonucu Gir
            </h3>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-blue-600">
              4 Yanlış 1 Doğruyu Götürür
            </span>
          </div>

          {formError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Deneme Adı *
              </label>
              <input
                type="text"
                placeholder="Örn: Özdebir MSÜ TG-3"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Yayın / Kurum
              </label>
              <input
                type="text"
                placeholder="Örn: 3D / Bilgi Sarmal"
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Tarih
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Süre (dk)
                </label>
                <input
                  type="number"
                  min={30}
                  max={165}
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm({ ...form, durationMinutes: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-semibold outline-none focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          {/* 4 Subjects D/Y */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'Türkçe (40)',
                dKey: 'turkceD' as const,
                yKey: 'turkceY' as const,
                max: 40,
                net: calcNet(form.turkceD, form.turkceY),
              },
              {
                label: 'Temel Mat (40)',
                dKey: 'matD' as const,
                yKey: 'matY' as const,
                max: 40,
                net: calcNet(form.matD, form.matY),
              },
              {
                label: 'Sosyal Bil. (20)',
                dKey: 'sosyalD' as const,
                yKey: 'sosyalY' as const,
                max: 20,
                net: calcNet(form.sosyalD, form.sosyalY),
              },
              {
                label: 'Fen Bil. (20)',
                dKey: 'fenD' as const,
                yKey: 'fenY' as const,
                max: 20,
                net: calcNet(form.fenD, form.fenY),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    {item.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-blue-700">
                    {item.net.toFixed(2)} net
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-medium text-slate-500">
                      Doğru
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={item.max}
                      value={form[item.dKey]}
                      onChange={(e) =>
                        setForm({ ...form, [item.dKey]: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-slate-500">
                      Yanlış
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={item.max}
                      value={form[item.yKey]}
                      onChange={(e) =>
                        setForm({ ...form, [item.yKey]: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-rose-700"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Yanlış / Boş Çıkan Konular (virgülle ayırın)
              </label>
              <input
                type="text"
                value={form.weakTopicsText}
                onChange={(e) =>
                  setForm({ ...form, weakTopicsText: e.target.value })
                }
                placeholder="Optik, Üçgende Alan, Yazım Kuralları"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sınav Notu / Süre Analizi
              </label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Örn: Türkçe 40 dk sürdü, Fen'e 15 dk kaldı"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {/* Live Preview Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-600 px-4 py-3 text-white">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span>
                Toplam Net:{' '}
                <strong className="font-mono text-sm text-white">
                  {previewNets.toplam.toFixed(2)}
                </strong>
              </span>
              <span>SAY: <strong className="font-mono">{previewMsu.SAY.toFixed(1)}</strong></span>
              <span>EA: <strong className="font-mono">{previewMsu.EA.toFixed(1)}</strong></span>
              <span>SÖZ: <strong className="font-mono">{previewMsu.SOZ.toFixed(1)}</strong></span>
              <span>GN: <strong className="font-mono">{previewMsu.GN.toFixed(1)}</strong></span>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-blue-700"
            >
              Denemeyi Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Chart + Simulator Grid */}
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3">
          <h3 className="font-display mb-3 text-base font-bold text-slate-900">
            Ders & Toplam Net Trendi
          </h3>
          <NetTrendChart exams={user.exams} />
        </div>

        {/* What-If Puan Simülatörü */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-blue-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {user.examTrack === 'kpss-ortaogretim'
                  ? 'KPSS P94 Puan Simülatörü'
                  : 'MSÜ Puan Simülatörü'}
              </h3>
            </div>
            <span className="font-mono rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
              {simTotalNet} Net
            </span>
          </div>
          <p className="mb-4 text-[11px] text-slate-500">
            {user.examTrack === 'kpss-ortaogretim'
              ? 'GY-GK netlerini kaydırarak tahmini KPSS P94 puanını anlık test et.'
              : `Netlerini kaydırarak hangi Harp Okulu / MYO çağrı puanına ulaştığını anlık test et (${user.gender} Aday).`}
          </p>

          <div className="space-y-3">
            {[
              { key: 'turkce' as const, label: 'Türkçe', max: 40 },
              { key: 'matematik' as const, label: 'Temel Matematik', max: 40 },
              { key: 'sosyal' as const, label: 'Sosyal Bilimler', max: 20 },
              { key: 'fen' as const, label: 'Fen Bilimleri', max: 20 },
            ].map((s) => (
              <div key={s.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{s.label}</span>
                  <span className="font-mono font-bold text-slate-900">
                    {simNets[s.key]} / {s.max}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={s.max}
                  value={simNets[s.key]}
                  onChange={(e) =>
                    setSimNets({ ...simNets, [s.key]: Number(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-slate-900"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {(user.examTrack === 'kpss-ortaogretim'
              ? ([
                  ['GN', 'KPSS P94 (Genel)'],
                  ['SOZ', 'Genel Kültür'],
                  ['EA', 'Genel Yetenek'],
                  ['SAY', 'Toplam Net Etkisi'],
                ] as const)
              : ([
                  ['SAY', 'MSÜ-Sayısal'],
                  ['EA', 'MSÜ-Eşit Ağırlık'],
                  ['SOZ', 'MSÜ-Sözel'],
                  ['GN', 'MSÜ-Genel'],
                ] as const)
            ).map(([code, label]) => (
              <div
                key={`${code}-${simScores[code].toFixed(2)}`}
                className="animate-score-flash rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <div className="text-[10px] font-semibold text-slate-500">
                  {label}
                </div>
                <div className="font-mono text-base font-bold text-slate-900">
                  {simScores[code].toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {schools.slice(0, 6).map((sch) => {
              const cutoff = getSchoolCutoff(sch, user.gender);
              const passed = simScores[sch.puanTuru] >= cutoff;
              return (
                <span
                  key={sch.id}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    passed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {passed ? '✓' : '•'} {sch.shortName}
                </span>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
            <SlidersHorizontal className="h-3 w-3" />
            Standart sapma hariç ÖSYM katsayı simülasyonudur.
          </div>
        </div>
      </div>

      {/* Exam History Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="font-display mb-4 text-base font-bold text-slate-900">
          Kayıtlı Deneme Sınavları ({sortedExams.length})
        </h3>
        {sortedExams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
            Henüz kayıtlı deneme sınavın bulunmuyor. Yukarıdaki <strong>“Yeni MSÜ Denemesi Ekle”</strong> butonunu kullanarak ilk denemeni girebilirsin.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Deneme & Tarih</th>
                <th className="px-2 py-3 text-center">Türkçe</th>
                <th className="px-2 py-3 text-center">Matematik</th>
                <th className="px-2 py-3 text-center">Sosyal</th>
                <th className="px-2 py-3 text-center">Fen</th>
                <th className="px-2 py-3 text-center">Toplam Net</th>
                <th className="px-2 py-3 text-center">
                  {user.examTrack === 'kpss-ortaogretim'
                    ? 'KPSS P94 / GY-GK'
                    : 'MSÜ-SAY / EA / GN'}
                </th>
                <th className="px-2 py-3">Eksik Konular</th>
                <th className="py-3 pl-2 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...sortedExams].reverse().map((exam, revIdx, arr) => {
                const nets = calcExamNets(exam.scores);
                const msu = calcExamMsuScores(exam.scores);
                const olderExam = arr[revIdx + 1];
                const olderNets = olderExam ? calcExamNets(olderExam.scores) : null;
                const diff = olderNets
                  ? Math.round((nets.toplam - olderNets.toplam) * 100) / 100
                  : null;

                return (
                  <tr key={exam.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <div className="font-semibold text-slate-900">
                        {exam.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {exam.publisher} • {exam.date} • {exam.durationMinutes} dk
                      </div>
                      {exam.note && (
                        <div className="mt-1 text-[11px] italic text-slate-500">
                          “{exam.note}”
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-3.5 text-center font-mono font-semibold text-slate-800">
                      {nets.turkce.toFixed(2)}
                    </td>
                    <td className="px-2 py-3.5 text-center font-mono font-semibold text-slate-800">
                      {nets.matematik.toFixed(2)}
                    </td>
                    <td className="px-2 py-3.5 text-center font-mono font-semibold text-slate-800">
                      {nets.sosyal.toFixed(2)}
                    </td>
                    <td className="px-2 py-3.5 text-center font-mono font-semibold text-slate-800">
                      {nets.fen.toFixed(2)}
                    </td>
                    <td className="px-2 py-3.5 text-center">
                      <div className="font-mono text-sm font-bold text-slate-900">
                        {nets.toplam.toFixed(2)}
                      </div>
                      {diff !== null && (
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-semibold ${
                            diff >= 0 ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {diff >= 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {diff >= 0 ? `+${diff}` : diff}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-3.5 text-center font-mono text-[11px] text-slate-700">
                      <span className="font-bold text-slate-900">
                        {msu.SAY.toFixed(1)}
                      </span>{' '}
                      / {msu.EA.toFixed(1)} / {msu.GN.toFixed(1)}
                    </td>
                    <td className="px-2 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {exam.weakTopics.length > 0 ? (
                          exam.weakTopics.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-700"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteExam(exam.id)}
                        title="Denemeyi Sil"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </section>
    </div>
  );
};
