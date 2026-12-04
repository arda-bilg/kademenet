import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  NotebookPen,
  Plus,
  Send,
  ShieldAlert,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type {
  MsuSchool,
  NavTab,
  PersonalNote,
  SubjectKey,
  UserProfile,
} from '../types';
import {
  calcExamMsuScores,
  calcExamNets,
  calcFytScore,
  generateSmartAlerts,
  getSchoolCutoff,
  getSortedExams,
} from '../utils/scoring';
import { calcKpssP94 } from '../data/kpssData';
import { NetTrendChart } from './NetTrendChart';

interface DashboardViewProps {
  user: UserProfile;
  schools: MsuSchool[];
  onNavigate: (tab: NavTab) => void;
  onToggleTask: (taskId: string) => void;
  onQuickAddDailyLog: (subject: SubjectKey, count: number, minutes: number) => void;
  onAddNote: (text: string, tag: PersonalNote['tag']) => void;
}

const QUICK_SUBJECTS: SubjectKey[] = [
  'Türkçe',
  'Matematik',
  'Geometri',
  'Tarih',
  'Coğrafya',
  'Fizik',
  'Kimya',
  'Biyoloji',
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  schools,
  onNavigate,
  onToggleTask,
  onQuickAddDailyLog,
  onAddNote,
}) => {
  const [quickSubject, setQuickSubject] = useState<SubjectKey>('Matematik');
  const [quickCount, setQuickCount] = useState(25);
  const [quickMinutes, setQuickMinutes] = useState(40);
  const [noteInput, setNoteInput] = useState('');
  const [noteTag, setNoteTag] = useState<PersonalNote['tag']>('Analiz');
  const [logSavedFlash, setLogSavedFlash] = useState(false);

  const sortedExams = getSortedExams(user.exams);
  const latestExam = sortedExams[sortedExams.length - 1];
  const prevExam =
    sortedExams.length >= 2 ? sortedExams[sortedExams.length - 2] : null;

  const latestNets = latestExam ? calcExamNets(latestExam.scores) : null;
  const prevNets = prevExam ? calcExamNets(prevExam.scores) : null;
  const netDelta =
    latestNets && prevNets
      ? Math.round((latestNets.toplam - prevNets.toplam) * 100) / 100
      : null;

  const isKpss = user.examTrack === 'kpss-ortaogretim';
  const targetSchool =
    schools.find((s) => s.id === user.targetSchoolId) ?? schools[0];
  const targetCutoff = getSchoolCutoff(targetSchool, user.gender);
  const latestScores = latestExam ? calcExamMsuScores(latestExam.scores) : null;
  const kpssLatest = latestExam ? calcKpssP94(latestExam.scores) : null;
  const currentTargetScore = isKpss
    ? kpssLatest?.p94 ?? 0
    : latestScores
      ? latestScores[targetSchool.puanTuru]
      : 0;
  const scoreGap = Math.round((currentTargetScore - targetCutoff) * 100) / 100;

  const targetTotalNet =
    targetSchool.hedefNetler.turkce +
    targetSchool.hedefNetler.matematik +
    targetSchool.hedefNetler.sosyal +
    targetSchool.hedefNetler.fen;

  const weeklyQuestions = user.dailyLogs.reduce(
    (sum, l) =>
      sum +
      Object.values(l.questionsBySubject).reduce((acc, n) => acc + (n ?? 0), 0),
    0
  );
  const weeklyHours = (
    user.dailyLogs.reduce((sum, l) => sum + l.studyMinutes, 0) / 60
  ).toFixed(1);

  const completedTasksCount = user.tasks.filter((t) => t.completed).length;
  const taskPercent =
    user.tasks.length > 0
      ? Math.round((completedTasksCount / user.tasks.length) * 100)
      : 0;

  const latestFyt = user.fytRecords[user.fytRecords.length - 1] ?? null;
  const fytEval = latestFyt ? calcFytScore(latestFyt, user.gender) : null;

  const alerts = generateSmartAlerts(user, schools);

  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickCount <= 0 && quickMinutes <= 0) return;
    onQuickAddDailyLog(quickSubject, quickCount, quickMinutes);
    setLogSavedFlash(true);
    setTimeout(() => setLogSavedFlash(false), 1800);
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    onAddNote(trimmed, noteTag);
    setNoteInput('');
  };

  return (
    <div className="space-y-6">
      {/* 4 Özet KPI Kartı */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 */}
        <div className="animate-page-enter border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {isKpss ? 'Son KPSS GY-GK Neti' : 'Son MSÜ Deneme Neti'}
            </span>
            <span className="border border-slate-200 bg-slate-100 p-2 text-slate-900">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
              {latestNets ? latestNets.toplam.toFixed(2) : '0.00'}
            </span>
            <span className="text-xs text-slate-600">/ 120 soru</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            {netDelta !== null ? (
              <span
                className={`inline-flex items-center gap-1 border px-2 py-0.5 font-semibold ${
                  netDelta >= 0
                    ? 'border-emerald-600/30 bg-emerald-50 text-emerald-600'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {netDelta >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {netDelta >= 0 ? `+${netDelta}` : netDelta} net önceki denemeye göre
              </span>
            ) : (
              <span className="text-slate-600">
                {latestExam ? 'İlk deneme kaydı' : 'Henüz deneme girilmedi'}
              </span>
            )}
          </div>
        </div>

        {/* Card 2 */}
        <div
          className="animate-stagger-card border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          style={{ animationDelay: '70ms' }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              {isKpss ? 'Tahmini KPSS P94' : `Tahmini MSÜ-${targetSchool.puanTuru}`}
            </span>
            <span className="border border-slate-200 bg-slate-100 p-2 text-blue-600">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
              {latestScores ? currentTargetScore.toFixed(2) : '-'}
            </span>
            <span className="text-xs text-slate-600">
              Taban: {targetCutoff.toFixed(2)}
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            {latestScores ? (
              <span
                className={`font-semibold ${
                  scoreGap >= 0 ? 'text-emerald-600' : 'text-rose-700'
                }`}
              >
                {scoreGap >= 0
                  ? `${targetSchool.shortName} barajı +${scoreGap.toFixed(2)} geçildi`
                  : `Hedefe ${Math.abs(scoreGap).toFixed(2)} puan kaldı`}
              </span>
            ) : (
              <span className="text-slate-600">Deneme girince hesaplanır</span>
            )}
          </div>
        </div>

        {/* Card 3 */}
        <div
          className="animate-stagger-card border border-slate-200 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          style={{ animationDelay: '140ms' }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-slate-600">
              Haftalık Soru & Süre
            </span>
            <span className="border border-slate-200 bg-slate-100 p-2 text-emerald-600">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
              {weeklyQuestions}
            </span>
            <span className="text-xs text-slate-600">
              / {user.weeklyQuestionGoal} soru
            </span>
          </div>
          <div className="mt-2.5">
            <div className="h-1.5 w-full overflow-hidden bg-slate-100">
              <div
                className={`animate-bar-fill h-full transition-all ${isKpss ? 'bg-emerald-600' : 'bg-blue-600'}`}
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((weeklyQuestions / user.weeklyQuestionGoal) * 100)
                  )}%`,
                }}
              />
            </div>
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Toplam {weeklyHours} saat etüt</span>
              <span>
                %
                {Math.min(
                  100,
                  Math.round((weeklyQuestions / user.weeklyQuestionGoal) * 100)
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div
          className="animate-stagger-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
          style={{ animationDelay: '210ms' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {isKpss ? 'Etüt Uyumu & GY-GK' : 'Etüt Uyumu & FYT Spor'}
            </span>
            <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-mono text-3xl font-bold text-slate-900">
              %{taskPercent}
            </span>
            {isKpss ? (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                {kpssLatest ? `${kpssLatest.gyNet} GY / ${kpssLatest.gkNet} GK` : 'GY-GK: -'}
              </span>
            ) : (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                FYT: {fytEval ? `${fytEval.totalScore}/100` : '-'}
              </span>
            )}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
            <span>
              {completedTasksCount}/{user.tasks.length} haftalık etüt bitti
            </span>
            <button
              type="button"
              onClick={() => onNavigate(isKpss ? 'schedule' : 'fyt')}
              className="font-semibold text-slate-800 hover:underline"
            >
              {isKpss ? 'Program →' : 'FYT Detay →'}
            </button>
          </div>
        </div>
      </section>

      {/* Akıllı Trend Uyarıları */}
      <section className="border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h2 className="font-display font-extrabold text-xl text-slate-900">
              Akıllı Trend Uyarıları &amp; Öneriler
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {isKpss
              ? 'GY-GK deneme ve konu verilerinden otomatik analiz'
              : 'Deneme, konu ve FYT verilerinden otomatik analiz'}
          </span>
        </div>

        {alerts.length === 0 ? (
          <p className="text-sm text-slate-500">
            Şu an kritik bir düşüş uyarısı yok; mevcut tempon stabil ilerliyor.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {alerts.map((alert) => {
              const styles = {
                danger: 'border-rose-200 bg-rose-50/70 text-rose-950',
                warning: 'border-slate-200 bg-slate-100 text-slate-900',
                success: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
                info: 'border-blue-200 bg-blue-50/70 text-blue-950',
              }[alert.severity];

              const Icon =
                alert.severity === 'danger'
                  ? ShieldAlert
                  : alert.severity === 'warning'
                    ? AlertTriangle
                    : CheckCircle2;

              return (
                <div
                  key={alert.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 ${styles}`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <h3 className="text-sm font-bold">{alert.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed opacity-90">
                        {alert.description}
                      </p>
                    </div>
                  </div>
                  {alert.actionLabel && alert.targetTab && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate(alert.targetTab!)}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-white"
                      >
                        {alert.actionLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Grafik + Hızlı Günlük Soru Girişi */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                {isKpss ? 'KPSS Deneme Net Gelişimi' : 'MSÜ Deneme Net Gelişimi'}
              </h2>
              <p className="text-xs text-slate-500">
                {targetSchool.name} önerilen net çizgisi ile karşılaştırmalı takip
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              + Yeni Deneme Gir
            </button>
          </div>
          <NetTrendChart exams={user.exams} targetTotalNet={targetTotalNet} />
        </div>

        {/* Hızlı Günlük Soru & Süre Girişi */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Hızlı Günlük Soru Kaydı
            </h2>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Çözdüğün soru ve çalışma süresini tek tıkla bugünün hanesine işle.
          </p>

          <form onSubmit={handleQuickLogSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Ders
              </label>
              <select
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value as SubjectKey)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-slate-900"
              >
                {QUICK_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Soru Sayısı
                </label>
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={quickCount}
                  onChange={(e) => setQuickCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Süre (dk)
                </label>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={quickMinutes}
                  onChange={(e) => setQuickMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="flex gap-1.5">
              {[20, 40, 60].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setQuickCount(preset)}
                  className="flex-1 rounded-lg border border-slate-200 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  +{preset} Soru
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              {logSavedFlash ? 'Kaydedildi ✓' : 'Bugüne Ekle'}
            </button>
          </form>
        </div>
      </section>

      {/* Haftalık Etüt Listesi + Kişisel Çalışma Notları */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Etütler */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Haftalık Etüt Takibi
              </h2>
              <p className="text-xs text-slate-500">
                Tamamladığın çalışma bloklarını işaretle ve soru sayını takip et
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Tüm Program →
            </button>
          </div>

          {user.tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Henüz etüt planın yok.{' '}
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="font-semibold text-slate-900 underline"
              >
                Haftalık Program
              </button>{' '}
              sekmesinden kamp şablonu ekleyebilirsin.
            </div>
          ) : (
            <div className="space-y-2.5">
              {user.tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    task.completed
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {task.completed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">
                          {task.day}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          {task.subject}
                        </span>
                      </div>
                      <div
                        className={`mt-0.5 text-sm font-medium ${
                          task.completed
                            ? 'text-slate-500 line-through'
                            : 'text-slate-800'
                        }`}
                      >
                        {task.topic}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {task.durationMinutes} dk
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-xs font-bold text-slate-800">
                      {task.solvedQuestions}/{task.targetQuestions}
                    </div>
                    <div className="text-[10px] text-slate-400">soru</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kişisel Sınav & Çalışma Notları */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-5 w-5 text-slate-700" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Kişisel Çalışma & Sınav Notlarım
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {user.personalNotes.length} kayıt
              </span>
            </div>

            <div className="max-h-64 space-y-2.5 overflow-y-auto pr-1">
              {user.personalNotes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                      {note.tag}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {note.date}
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-700">{note.text}</p>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleNoteSubmit}
            className="mt-4 space-y-2 border-t border-slate-100 pt-3"
          >
            <div className="flex gap-2">
              <select
                value={noteTag}
                onChange={(e) =>
                  setNoteTag(e.target.value as PersonalNote['tag'])
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="Analiz">Analiz</option>
                <option value="Hedef">Hedef</option>
                <option value="Hatırlatma">Hatırlatma</option>
                <option value="Başarı">Başarı</option>
              </select>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Deneme çıkarımı veya haftalık hedef notu ekle..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-slate-900"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Send className="h-3.5 w-3.5" />
                Ekle
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
