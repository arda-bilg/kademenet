import React, { useState } from 'react';
import { Check, Copy, Printer, ShieldCheck, X } from 'lucide-react';
import type { MsuSchool, UserProfile } from '../types';
import {
  calcExamMsuScores,
  calcExamNets,
  calcFytScore,
  formatSecondsAsPace,
  getSchoolCutoff,
  getSortedExams,
} from '../utils/scoring';

interface ProgressReportModalProps {
  user: UserProfile;
  schools: MsuSchool[];
  onClose: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({
  user,
  schools,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const sortedExams = getSortedExams(user.exams);
  const latestExam = sortedExams[sortedExams.length - 1];
  const latestNets = latestExam ? calcExamNets(latestExam.scores) : null;
  const latestScores = latestExam ? calcExamMsuScores(latestExam.scores) : null;
  const targetSchool =
    schools.find((s) => s.id === user.targetSchoolId) ?? schools[0];
  const targetCutoff = getSchoolCutoff(targetSchool, user.gender);
  const targetScoreNow = latestScores
    ? latestScores[targetSchool.puanTuru]
    : 0;

  const weeklySolved = user.dailyLogs.reduce(
    (sum, log) =>
      sum +
      Object.values(log.questionsBySubject).reduce(
        (acc, v) => acc + (v ?? 0),
        0
      ),
    0
  );
  const weeklyHours = (
    user.dailyLogs.reduce((sum, l) => sum + l.studyMinutes, 0) / 60
  ).toFixed(1);

  const completedTasks = user.tasks.filter((t) => t.completed).length;
  const taskRatio =
    user.tasks.length > 0
      ? Math.round((completedTasks / user.tasks.length) * 100)
      : 0;

  const latestFyt = user.fytRecords[user.fytRecords.length - 1] ?? null;
  const fytEval = latestFyt ? calcFytScore(latestFyt, user.gender) : null;

  const latestNote = user.personalNotes[0];

  const summaryText = [
    `*kademeNET Kişisel Gelişim Raporu*`,
    `Aday: ${user.fullName} (${user.city})`,
    `Hedef Kurum: ${targetSchool.name} (${targetSchool.puanTuru})`,
    ``,
    latestExam && latestNets && latestScores
      ? `📊 *Son Deneme (${latestExam.title}):*\n• Toplam Net: ${latestNets.toplam.toFixed(2)} (TR ${latestNets.turkce} | MAT ${latestNets.matematik} | SOS ${latestNets.sosyal} | FEN ${latestNets.fen})\n• Tahmini ${targetSchool.puanTuru} Puanı: ${targetScoreNow.toFixed(2)} (Taban: ${targetCutoff.toFixed(2)})`
      : `📊 Henüz deneme kaydı yok.`,
    ``,
    `📝 *Haftalık Çalışma Özeti:*`,
    `• Çözülen Soru: ${weeklySolved} / ${user.weeklyQuestionGoal} hedef`,
    `• Toplam Çalışma Süresi: ${weeklyHours} saat`,
    `• Etüt Tamamlama: %${taskRatio} (${completedTasks}/${user.tasks.length})`,
    latestFyt && fytEval
      ? `\n🏃 *FYT Fiziki Hazırlık:* ${fytEval.totalScore}/100 (Mekik: ${latestFyt.mekik}, Şınav: ${latestFyt.sinav}, 400m: ${formatSecondsAsPace(latestFyt.kosuSeconds)})`
      : '',
    latestNote ? `\n📝 *Son Çalışma Notu:* ${latestNote.text}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked fallback
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
      <div className="animate-modal-pop max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Kişisel MSÜ Gelişim Raporum
              </h3>
              <p className="text-xs text-slate-500">
                Tek sayfalık çalışma özeti — kopyalanabilir veya PDF olarak yazdırılabilir
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Raporu kapat"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-blue-600 p-5 text-white">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-white">
                kademeNET Gelişim Özeti
              </span>
              <h4 className="font-display mt-1 text-xl font-bold">
                {user.fullName}
              </h4>
              <p className="text-xs text-slate-300">
                {user.city} • {user.gender === 'Erkek' ? 'Erkek' : 'Kadın'} Aday • Hedef:{' '}
                <strong className="text-white">{targetSchool.name}</strong>
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-right">
              <div className="text-[11px] text-slate-300">
                Hedef Taban ({targetSchool.puanTuru})
              </div>
              <div className="font-mono text-lg font-bold text-white">
                {targetCutoff.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="text-[11px] font-medium text-slate-500">
                Son Deneme Neti
              </div>
              <div className="font-mono mt-1 text-lg font-bold text-slate-900">
                {latestNets ? latestNets.toplam.toFixed(2) : '-'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="text-[11px] font-medium text-slate-500">
                Tahmini {targetSchool.puanTuru} Puan
              </div>
              <div className="font-mono mt-1 text-lg font-bold text-blue-700">
                {latestScores ? targetScoreNow.toFixed(2) : '-'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="text-[11px] font-medium text-slate-500">
                Haftalık Soru
              </div>
              <div className="font-mono mt-1 text-lg font-bold text-emerald-700">
                {weeklySolved}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <div className="text-[11px] font-medium text-slate-500">
                Program Uyumu
              </div>
              <div className="font-mono mt-1 text-lg font-bold text-blue-600">
                %{taskRatio}
              </div>
            </div>
          </div>

          {latestExam && latestNets && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Son Deneme Kırılımı: {latestExam.title}</span>
                <span className="font-mono text-slate-500">{latestExam.date}</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  <div className="text-slate-500">Türkçe</div>
                  <div className="font-mono font-bold text-slate-900">
                    {latestNets.turkce}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  <div className="text-slate-500">Matematik</div>
                  <div className="font-mono font-bold text-slate-900">
                    {latestNets.matematik}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  <div className="text-slate-500">Sosyal</div>
                  <div className="font-mono font-bold text-slate-900">
                    {latestNets.sosyal}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2">
                  <div className="text-slate-500">Fen</div>
                  <div className="font-mono font-bold text-slate-900">
                    {latestNets.fen}
                  </div>
                </div>
              </div>
            </div>
          )}

          {latestFyt && fytEval && (
            <div className="rounded-xl border border-slate-200 p-4 text-xs">
              <div className="flex items-center justify-between font-semibold text-slate-800">
                <span>2. Seçim Aşaması — FYT Fiziki Hazırlık</span>
                <span className="font-mono text-emerald-700">
                  {fytEval.totalScore} / 100 Puan
                </span>
              </div>
              <p className="mt-1.5 text-slate-600">
                1 Dk Mekik: <strong>{latestFyt.mekik}</strong> tekrar • 1 Dk Şınav:{' '}
                <strong>{latestFyt.sinav}</strong> tekrar • 400m Koşu:{' '}
                <strong>{formatSecondsAsPace(latestFyt.kosuSeconds)}</strong>
              </p>
            </div>
          )}

          {latestNote && (
            <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-xs">
              <div className="font-semibold text-slate-600">
                Son Çalışma Notum ({latestNote.date})
              </div>
              <p className="mt-1 leading-relaxed text-slate-900">
                {latestNote.text}
              </p>
            </div>
          )}

          <div className="no-print flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Özet Metin Kopyalandı
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Özeti Kopyala
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" />
              PDF / Yazdır
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
