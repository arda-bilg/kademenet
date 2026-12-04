import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Circle,
  Dumbbell,
  Eye,
  EyeOff,
  FileCheck2,
  Plus,
  Ruler,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  INTERVIEW_CHECKLIST_ITEMS,
  INTERVIEW_FLASHCARDS,
} from '../data/msuData';
import type { FytRecord, UserProfile } from '../types';
import { calcFytScore, formatSecondsAsPace } from '../utils/scoring';

interface FytInterviewViewProps {
  user: UserProfile;
  onAddFytRecord: (record: Omit<FytRecord, 'id'>) => void;
  onToggleChecklist: (itemId: string) => void;
}

export const FytInterviewView: React.FC<FytInterviewViewProps> = ({
  user,
  onAddFytRecord,
  onToggleChecklist,
}) => {
  const latest =
    user.fytRecords[user.fytRecords.length - 1] ?? {
      mekik: 35,
      sinav: 25,
      kosuSeconds: 74,
    };

  const [mekik, setMekik] = useState(latest.mekik);
  const [sinav, setSinav] = useState(latest.sinav);
  const [kosuSeconds, setKosuSeconds] = useState(latest.kosuSeconds);
  const [savedNotice, setSavedNotice] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Record<string, boolean>>({});

  const [heightCm, setHeightCm] = useState(user.gender === 'Erkek' ? 176 : 166);
  const [weightKg, setWeightKg] = useState(user.gender === 'Erkek' ? 72 : 58);

  const heightM = heightCm / 100;
  const bmi = heightM > 0 ? weightKg / (heightM * heightM) : 0;
  const minHeightCm = user.gender === 'Erkek' ? 165 : 160;
  const heightOk = heightCm >= minHeightCm;
  const minIdealKg = Math.round(19 * heightM * heightM);
  const maxIdealKg = Math.round(26 * heightM * heightM);
  const bmiStatus: 'uygun' | 'sinirda' | 'disi' = !heightOk
    ? 'disi'
    : bmi >= 19 && bmi <= 26
      ? 'uygun'
      : (bmi >= 18 && bmi < 19) || (bmi > 26 && bmi <= 27.5)
        ? 'sinirda'
        : 'disi';
  const bmiMarkerPct = Math.max(2, Math.min(98, ((bmi - 15) / 20) * 100));

  const evalNow = calcFytScore({ mekik, sinav, kosuSeconds }, user.gender);

  const handleSaveFyt = (e: React.FormEvent) => {
    e.preventDefault();
    onAddFytRecord({
      date: new Date().toISOString().slice(0, 10),
      mekik,
      sinav,
      kosuSeconds,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const completedChecklist = INTERVIEW_CHECKLIST_ITEMS.filter(
    (item) => user.interviewChecklist[item.id]
  ).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-blue-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                2. Seçim Aşamaları: FYT Fiziki Yeterlilik, Sağlık & Sözlü Mülakat
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Güncel MSB 3 branşlı FYT sistemi (1 dk Mekik, 1 dk Şınav, 400m Koşu — Barfiks kaldırılmıştır) ve mülakat hazırlık merkezi.
            </p>
          </div>
          <div className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white">
            Aktif Kriter: {user.gender === 'Erkek' ? 'Erkek Aday' : 'Kadın Aday'}
          </div>
        </div>
      </div>

      {/* FYT Simulator + Recorded History */}
      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSaveFyt}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-3"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900">
              FYT Puan Hesaplayıcı & Antrenman Kaydı
            </h3>
            <span
              className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                evalNow.eliminated
                  ? 'bg-rose-100 text-rose-700'
                  : evalNow.totalScore >= 70
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-100 text-blue-600'
              }`}
            >
              {evalNow.totalScore} / 100 Puan
            </span>
          </div>

          {evalNow.eliminated && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <strong>Doğrudan Elenme Riski:</strong> 3 branştan en az 2’sinde baraj puanı alınmalıdır ({evalNow.zeroBranches.join(', ')} 0 puan).
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">1 Dakika Mekik</span>
                  <span className="ml-2 text-slate-500">
                    (Alt baraj: {user.gender === 'Erkek' ? '20' : '15'} tekrar)
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {mekik} tekrar → {evalNow.mekikScore}/30 puan
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={65}
                value={mekik}
                onChange={(e) => setMekik(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-slate-900"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">
                    1 Dakika Şınav {user.gender === 'Kadin' ? '(Dizler Yerde)' : '(Nizami)'}
                  </span>
                  <span className="ml-2 text-slate-500">
                    (Alt baraj: {user.gender === 'Erkek' ? '12' : '4'} tekrar)
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {sinav} tekrar → {evalNow.sinavScore}/30 puan
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={55}
                value={sinav}
                onChange={(e) => setSinav(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-slate-900"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900">400 Metre Koşu</span>
                  <span className="ml-2 text-slate-500">
                    (Alt baraj: {user.gender === 'Erkek' ? '01:24' : '01:44'} ve altı)
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-900">
                  {formatSecondsAsPace(kosuSeconds)} → {evalNow.kosuScore}/40 puan
                </span>
              </div>
              <input
                type="range"
                min={54}
                max={120}
                value={kosuSeconds}
                onChange={(e) => setKosuSeconds(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-slate-900"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              FYT puanı, MSÜ puanı ve mülakat ile birlikte aday yerleştirme puanını (ADP) oluşturur.
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 text-white" />
              {savedNotice ? 'Ölçüm Kaydedildi ✓' : 'FYT Ölçümünü Kaydet'}
            </button>
          </div>
        </form>

        {/* FYT History & Checklist */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-display mb-3 text-sm font-bold text-slate-900">
              Geçmiş FYT Ölçümleri
            </h3>
            {user.fytRecords.length === 0 ? (
              <p className="text-xs text-slate-400">Henüz kayıtlı FYT testi yok.</p>
            ) : (
              <div className="space-y-2.5">
                {[...user.fytRecords].reverse().map((rec) => {
                  const res = calcFytScore(rec, user.gender);
                  return (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {rec.date}
                        </div>
                        <div className="mt-0.5 font-medium text-slate-800">
                          Mekik: <strong>{rec.mekik}</strong> • Şınav:{' '}
                          <strong>{rec.sinav}</strong> • 400m:{' '}
                          <strong>{formatSecondsAsPace(rec.kosuSeconds)}</strong>
                        </div>
                      </div>
                      <span
                        className={`font-mono rounded-lg px-2.5 py-1 font-bold ${
                          res.eliminated
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {res.totalScore}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-blue-600" />
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Evrak, Sağlık & Mülakat Kontrolü
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-slate-600">
                {completedChecklist}/{INTERVIEW_CHECKLIST_ITEMS.length}
              </span>
            </div>
            <div className="space-y-2">
              {INTERVIEW_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(user.interviewChecklist[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleChecklist(item.id)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                      checked
                        ? 'border-emerald-200 bg-emerald-50/40 text-slate-500'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-slate-400">
                        {item.category}
                      </span>
                      <span className={checked ? 'line-through' : 'font-medium'}>
                        {item.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Boy–Kilo & VKİ Ön Sağlık Uygunluk Hesaplayıcı */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-blue-600" />
              <h3 className="font-display text-base font-bold text-slate-900">
                MSB Boy–Kilo &amp; Vücut Kitle İndeksi (VKİ) Ön Kontrolü
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Boy ve kilonu girerek ön sağlık boy alt sınırını ({minHeightCm} cm) ve ideal askerî VKİ bandını (19.0–26.0) kontrol et.
            </p>
          </div>
          <span
            key={bmiStatus}
            className={`animate-subtle-pop rounded-full px-3 py-1 text-xs font-bold ${
              bmiStatus === 'uygun'
                ? 'bg-emerald-100 text-emerald-700'
                : bmiStatus === 'sinirda'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-700'
            }`}
          >
            {bmiStatus === 'uygun'
              ? 'Ön Sağlık Bandına Uygun'
              : bmiStatus === 'sinirda'
                ? 'Sınırda — Dikkat'
                : 'Sınır Dışı'}
          </span>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5 text-blue-600" />
                Boy (cm)
              </span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {heightCm} cm
              </span>
            </div>
            <input
              type="range"
              min={145}
              max={210}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
              <span>Alt sınır: {minHeightCm} cm</span>
              <span className={heightOk ? 'font-bold text-emerald-700' : 'font-bold text-rose-600'}>
                {heightOk ? 'Boy Uygun ✓' : 'Alt Sınırın Altında'}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5 text-blue-600" />
                Kilo (kg)
              </span>
              <span className="font-mono text-sm font-bold text-slate-900">
                {weightKg} kg
              </span>
            </div>
            <input
              type="range"
              min={42}
              max={125}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
              <span>Boyuna göre ideal:</span>
              <span className="font-mono font-bold text-slate-800">
                {minIdealKg}–{maxIdealKg} kg
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Vücut Kitle İndeksi (VKİ)
              </span>
              <span className="font-mono text-2xl font-extrabold text-slate-900">
                {bmi.toFixed(1)}
              </span>
            </div>
            <div className="mt-3">
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="absolute top-0 bottom-0 bg-emerald-400/80"
                  style={{ left: '20%', width: '35%' }}
                />
                <div
                  className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full bg-slate-900 transition-all duration-200"
                  style={{ left: `${bmiMarkerPct}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                <span>15</span>
                <span>19 (Alt)</span>
                <span>26 (Üst)</span>
                <span>35</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sözlü Mülakat Flashcards */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-slate-800" />
          <h3 className="font-display text-base font-bold text-slate-900">
            Sözlü Mülakat Komisyon Kartları (Kendini Test Et)
          </h3>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {INTERVIEW_FLASHCARDS.map((card) => {
            const open = Boolean(revealedCards[card.id]);
            return (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div>
                  <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    {card.category}
                  </span>
                  <p className="mt-2.5 text-sm font-bold text-slate-900">
                    “{card.question}”
                  </p>
                  {open && (
                    <div className="animate-subtle-pop mt-3 rounded-lg border border-slate-200 bg-slate-100 p-3 text-xs leading-relaxed text-slate-900">
                      <strong>Mülakat İpucu:</strong> {card.tip}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedCards((prev) => ({
                        ...prev,
                        [card.id]: !open,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {open ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> İpucunu Gizle
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Mülakat İpucunu Gör
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
