import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Crown,
  HelpCircle,
  Lock,
  PenTool,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  getQuestionsForTest,
  getTestListForTopic,
  getTopicsForCategory,
  type PracticeCategory,
  type PracticeTopicMeta,
} from '../data/practiceBank';
import { fetchCloudQuestions, isSupabaseConfigured } from '../lib/supabase';
import { QuestionScratchpad } from './QuestionScratchpad';
import type { NavTab, PracticeQuestion, SubjectKey, UserProfile } from '../types';
import { loadSystemSettings } from '../utils/adminStore';
import { calcNet } from '../utils/scoring';

interface PracticeViewProps {
  user: UserProfile;
  onNavigate: (tab: NavTab) => void;
  onSyncSolvedQuestions: (
    breakdown: Partial<Record<SubjectKey, number>>,
    minutes: number
  ) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export const PracticeView: React.FC<PracticeViewProps> = ({
  user,
  onNavigate,
  onSyncSolvedQuestions,
}) => {
  const isKpss = user.examTrack === 'kpss-ortaogretim';
  const track = isKpss ? 'kpss-ortaogretim' : 'msu';

  const isPaidPro =
    user.isDemo ||
    (user.subscription?.planId === 'pro-kombo' &&
      user.subscription.pricePaid > 0);
  const isPaidStandard =
    !isPaidPro &&
    user.subscription?.planId === 'harp-plus' &&
    user.subscription.pricePaid > 0;
  const isPaidStarter =
    !isPaidPro &&
    !isPaidStandard &&
    user.subscription?.planId === 'starter' &&
    user.subscription.pricePaid > 0;
  const isTrialOnly = !isPaidPro && !isPaidStandard && !isPaidStarter;

  const sysSettings = loadSystemSettings();
  const dailyLimit = isPaidPro
    ? 500
    : isPaidStandard
      ? 240
      : isPaidStarter
        ? 120
        : sysSettings.trialDailyLimit;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLog = user.dailyLogs.find((l) => l.date === todayStr);
  const todaySolvedCount = todayLog
    ? Object.values(todayLog.questionsBySubject).reduce(
        (sum, v) => sum + (v ?? 0),
        0
      )
    : 0;
  const remainingDaily = Math.max(0, dailyLimit - todaySolvedCount);

  const [solveMode, setSolveMode] = useState<'deneme' | 'konu'>('deneme');
  const [category, setCategory] = useState<PracticeCategory>('Deneme');
  const [selectedTopic, setSelectedTopic] = useState<PracticeTopicMeta | null>(
    null
  );
  const [selectedTestNumber, setSelectedTestNumber] = useState<number | null>(
    null
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const TESTS_PER_PAGE = 10;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [syncedToDaily, setSyncedToDaily] = useState(false);
  const [timedMode, setTimedMode] = useState(false);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [overlayDrawings, setOverlayDrawings] = useState<Record<string, string>>({});
  const [padDrawings, setPadDrawings] = useState<Record<string, string>>({});
  const [showWrongBank, setShowWrongBank] = useState(false);
  const [wrongPage, setWrongPage] = useState(1);
  const WRONG_PER_PAGE = 10;
  const [wrongSubjectFilter, setWrongSubjectFilter] = useState<string>('Türkçe');
  const [selectedWrongTopic, setSelectedWrongTopic] = useState<string | null>(null);
  const [wrongReviewQuestions, setWrongReviewQuestions] = useState<PracticeQuestion[]>([]);
  const [reviewingWrongBank, setReviewingWrongBank] = useState(false);

  const wrongStorageKey = `kademenet_wrong_bank_${user.id}_${track}`;
  const [wrongBank, setWrongBank] = useState<PracticeQuestion[]>(() => {
    try {
      const raw = localStorage.getItem(wrongStorageKey);
      return raw ? (JSON.parse(raw) as PracticeQuestion[]) : [];
    } catch {
      return [];
    }
  });

  const solvedTestsStorageKey = `kademenet_solved_tests_${user.id}_${track}`;
  const [solvedTests, setSolvedTests] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(solvedTestsStorageKey);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(solvedTestsStorageKey, JSON.stringify(solvedTests));
    } catch {
      // ignore
    }
  }, [solvedTestsStorageKey, solvedTests]);

  const getSolvedTestKey = (testNum: number) =>
    `${category}-${selectedTopic?.id ?? 'deneme'}-${testNum}`;

  const toggleSolvedTest = (testNum: number) => {
    const key = getSolvedTestKey(testNum);
    setSolvedTests((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(wrongStorageKey, JSON.stringify(wrongBank));
    } catch {
      // ignore storage errors
    }
  }, [wrongStorageKey, wrongBank]);

  const subjectCategories: PracticeCategory[] = isKpss
    ? ['Türkçe', 'Matematik', 'Sosyal']
    : ['Türkçe', 'Matematik', 'Sosyal', 'Fen'];

  const topics = getTopicsForCategory(track, category);
  const showTopicsStep = category !== 'Deneme' && selectedTopic === null;

  const testList = showTopicsStep
    ? []
    : getTestListForTopic(
        category,
        selectedTopic?.title ?? 'Mini Deneme',
        isKpss
      );

  const isTestLocked = (
    minTier: 'trial' | 'standard' | 'pro',
    testNumber?: number
  ) => {
    if (isPaidPro) return false;
    if (isPaidStandard) return minTier === 'pro';
    if (isPaidStarter) {
      if (category === 'Deneme') return (testNumber ?? 999) > 20;
      return (testNumber ?? 999) > 10;
    }
    return minTier !== 'trial';
  };

  const isLimitReached = remainingDaily <= 0;

  const [cloudQuestions, setCloudQuestions] = useState<PracticeQuestion[] | null>(null);

  useEffect(() => {
    let active = true;
    if (selectedTestNumber === null || !isSupabaseConfigured) {
      setCloudQuestions(null);
      return;
    }
    fetchCloudQuestions(
      track,
      category,
      selectedTopic?.id ?? null,
      selectedTestNumber
    ).then((rows) => {
      if (active) setCloudQuestions(rows);
    });
    return () => {
      active = false;
    };
  }, [track, category, selectedTopic?.id, selectedTestNumber]);

  const localQuestions =
    selectedTestNumber === null
      ? []
      : getQuestionsForTest(
          track,
          category,
          selectedTopic?.id ?? null,
          selectedTopic?.title ?? 'Mini Deneme',
          selectedTestNumber
        );

  const subjectWrongItems = wrongBank.filter(
    (w) => w.subject === wrongSubjectFilter
  );
  const wrongTopicsForSubject = Array.from(
    new Set(subjectWrongItems.map((w) => w.topic))
  );
  const filteredWrongBank = subjectWrongItems.filter((w) =>
    selectedWrongTopic ? w.topic === selectedWrongTopic : true
  );

  const questions: PracticeQuestion[] = reviewingWrongBank
    ? wrongReviewQuestions
    : cloudQuestions && cloudQuestions.length > 0
      ? cloudQuestions
      : localQuestions;

  const isTestActive = reviewingWrongBank || selectedTestNumber !== null;
  const examTotalSeconds =
    category === 'Deneme' && !reviewingWrongBank
      ? (isKpss ? 130 : 165) * 60
      : Math.max(10, questions.length * 75);
  const remainingSeconds = Math.max(0, examTotalSeconds - secondsElapsed);

  useEffect(() => {
    if (!timerRunning || submitted || !isTestActive) return;
    const id = window.setInterval(() => {
      setSecondsElapsed((s) => {
        const next = s + 1;
        if (timedMode && next >= examTotalSeconds) {
          setSubmitted(true);
          setTimerRunning(false);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submitted, isTestActive, timedMode, examTotalSeconds]);

  const handleSelectCategory = (nextCat: PracticeCategory) => {
    setCategory(nextCat);
    setShowWrongBank(false);
    setReviewingWrongBank(false);
    setSelectedTopic(null);
    setSelectedTestNumber(null);
    setCurrentQuestionIndex(0);
    setCurrentPage(1);
    setAnswers({});
    setFlaggedIds({});
    setSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setSyncedToDaily(false);
  };

  const handleSelectTopic = (topic: PracticeTopicMeta) => {
    setSelectedTopic(topic);
    setReviewingWrongBank(false);
    setSelectedTestNumber(null);
    setCurrentQuestionIndex(0);
    setCurrentPage(1);
    setAnswers({});
    setFlaggedIds({});
    setSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(false);
    setSyncedToDaily(false);
  };

  const handleStartTest = (testNum: number) => {
    setShowWrongBank(false);
    setReviewingWrongBank(false);
    setSelectedTestNumber(testNum);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFlaggedIds({});
    setSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(true);
    setSyncedToDaily(false);
  };

  const handleStartWrongReview = (itemsToSolve: PracticeQuestion[] = filteredWrongBank) => {
    if (itemsToSolve.length === 0) return;
    setWrongReviewQuestions(itemsToSolve);
    setShowWrongBank(false);
    setReviewingWrongBank(true);
    setSelectedTestNumber(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFlaggedIds({});
    setSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(true);
    setSyncedToDaily(false);
  };

  const handleFinishTest = () => {
    setSubmitted(true);
    setTimerRunning(false);
    if (!reviewingWrongBank) {
      if (selectedTestNumber !== null) {
        const key = getSolvedTestKey(selectedTestNumber);
        setSolvedTests((prev) => ({ ...prev, [key]: true }));
      }
      const newWrongs = questions.filter(
        (item) => answers[item.id] === undefined || answers[item.id] !== item.correctIndex
      );
      if (newWrongs.length > 0) {
        setWrongBank((prev) => {
          const existingIds = new Set(prev.map((x) => x.id));
          const merged = [...prev];
          for (const w of newWrongs) {
            if (!existingIds.has(w.id)) merged.push(w);
          }
          return merged;
        });
      }
    } else {
      const solvedIds = new Set(
        questions
          .filter((item) => answers[item.id] !== undefined)
          .map((item) => item.id)
      );
      if (solvedIds.size > 0) {
        setWrongBank((prev) => prev.filter((item) => !solvedIds.has(item.id)));
      }
    }
    if (!syncedToDaily) {
      handleSync();
    }
  };

  const handleReset = () => {
    setCurrentQuestionIndex(0);
    setAnswers({});
    setFlaggedIds({});
    setSubmitted(false);
    setSecondsElapsed(0);
    setTimerRunning(isTestActive);
    setSyncedToDaily(false);
  };

  let correctCount = 0;
  let wrongCount = 0;
  for (const q of questions) {
    if (answers[q.id] === undefined) continue;
    if (answers[q.id] === q.correctIndex) correctCount++;
    else wrongCount++;
  }
  const blankCount = questions.length - correctCount - wrongCount;
  const net = calcNet(correctCount, wrongCount);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSync = () => {
    const breakdown: Partial<Record<SubjectKey, number>> = {};
    for (const q of questions) {
      if (answers[q.id] === undefined) continue;
      const mapped: SubjectKey =
        q.subject === 'Sosyal'
          ? 'Tarih'
          : q.subject === 'Fen'
            ? 'Fizik'
            : q.subject;
      breakdown[mapped] = (breakdown[mapped] ?? 0) + 1;
    }
    const mins = Math.max(5, Math.round(secondsElapsed / 60));
    onSyncSolvedQuestions(breakdown, mins);
    setSyncedToDaily(true);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <PenTool className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {isKpss
                ? 'KPSS Ortaöğretim Soru Çözüm Odası'
                : 'MSÜ Soru Çözüm Odası'}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {isTrialOnly
              ? 'Deneme üyeliğinde yalnızca 120 soruluk Tam Deneme 1 açıktır. Tüm denemeler (1–150), konu testleri (Test 1–40) ve yüksek günlük limit için paket yükselt.'
              : isPaidStarter
                ? 'Başlangıç paketinde Deneme 1–20, Konu Testleri (Test 1–10) ve günlük 120 soru limiti açıktır.'
                : 'Ders → Konu → Test seçimi yap veya 120 soruluk gerçek deneme çöz; 4 yanlış 1 doğru kuralıyla netini anında günlük hanene aktar.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (isTrialOnly || isPaidStarter) {
                onNavigate('pricing');
                return;
              }
              setTimedMode((v) => !v);
            }}
            title={
              isTrialOnly || isPaidStarter
                ? 'Süreli sınav modu Standart ve Pro paketlerde açıktır'
                : undefined
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              isTrialOnly || isPaidStarter
                ? 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                : timedMode
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {isTrialOnly || isPaidStarter ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Clock className="h-3.5 w-3.5" />
            )}
            {timedMode ? 'Süreli Sınav Modu: Açık' : 'Süreli Sınav Modu'}
          </button>
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm font-bold text-slate-900">
            <Clock className={`h-4 w-4 ${timedMode ? 'text-rose-600' : 'text-blue-600'}`} />
            {timedMode && isTestActive ? `Kalan ${formatTimer(remainingSeconds)}` : formatTimer(secondsElapsed)}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sıfırla
          </button>
        </div>
      </div>

      {/* Daily Solving Limit Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <span>Bugünkü Soru Çözme Hakkın:</span>
            <span className="font-mono rounded-lg bg-slate-100 px-2 py-0.5 font-bold text-slate-900">
              {todaySolvedCount} / {dailyLimit} soru
            </span>
            <span className="text-slate-500">
              (Kalan: <strong>{remainingDaily}</strong>)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {isPaidPro
                ? 'Pro Limit: 500 soru/gün'
                : isPaidStandard
                  ? 'Standart Limit: 240 soru/gün'
                  : isPaidStarter
                    ? 'Başlangıç Limiti: 120 soru/gün'
                    : 'Deneme Üyeliği: 60 soru/gün'}
            </span>
            {!isPaidPro && (
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
              >
                <Crown className="h-3 w-3" />
                Limiti Artır
              </button>
            )}
          </div>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              isLimitReached ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{
              width: `${Math.min(100, Math.round((todaySolvedCount / dailyLimit) * 100))}%`,
            }}
          />
        </div>
      </div>

      {/* Mod Seçimi: Deneme / Konu Testi / Yanlış Defteri */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div>
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
            Çözüm Türü Seç
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSolveMode('deneme');
                handleSelectCategory('Deneme');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                !showWrongBank && !reviewingWrongBank && solveMode === 'deneme'
                  ? 'bg-[#1C1B1A] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Deneme (120 Soru)
            </button>
            <button
              type="button"
              onClick={() => {
                if (isTrialOnly) {
                  onNavigate('pricing');
                  return;
                }
                setSolveMode('konu');
                handleSelectCategory('Türkçe');
              }}
              title={isTrialOnly ? 'Konu testleri ücretli paketlerde açıktır' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                isTrialOnly
                  ? 'border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                  : !showWrongBank && !reviewingWrongBank && solveMode === 'konu'
                    ? 'bg-[#1C1B1A] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isTrialOnly && <Lock className="h-3 w-3" />}
              Konu Testi
            </button>
            <button
              type="button"
              onClick={() => {
                if (isTrialOnly || isPaidStarter) {
                  onNavigate('pricing');
                  return;
                }
                setShowWrongBank((v) => !v);
                setReviewingWrongBank(false);
                setSelectedTestNumber(null);
                setTimerRunning(false);
              }}
              title={
                isTrialOnly || isPaidStarter
                  ? 'Yanlış & Boş Defteri Pro pakette açıktır'
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                isTrialOnly || isPaidStarter
                  ? 'border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                  : showWrongBank || reviewingWrongBank
                    ? 'bg-rose-600 text-white'
                    : 'border border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100'
              }`}
            >
              {isTrialOnly || isPaidStarter ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
              Yanlış &amp; Boş Defteri ({wrongBank.length})
            </button>
          </div>
        </div>

        {/* Konu Testi veya Yanlış & Boş Defteri modunda Ders Seçimi */}
        {((!showWrongBank && !reviewingWrongBank && solveMode === 'konu') ||
          (showWrongBank && !reviewingWrongBank)) && (
          <div className="border-t border-slate-100 pt-3">
            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Ders Seç
            </div>
            {showWrongBank ? (
              <div className="flex flex-wrap gap-1.5">
                {subjectCategories.map((cat) => {
                  const label =
                    isKpss && cat === 'Sosyal'
                      ? 'Genel Kültür (Tarih/Coğ/Vat)'
                      : cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setWrongSubjectFilter(cat);
                        setSelectedWrongTopic(null);
                        setWrongPage(1);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        wrongSubjectFilter === cat
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {subjectCategories.map((cat) => {
                  const label =
                    isKpss && cat === 'Sosyal'
                      ? 'Genel Kültür (Tarih/Coğ/Vat)'
                      : cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        category === cat
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Yanlış & Boş Defteri Görünümü (Konu Testi ile aynı Ders -> Konu akışı) */}
      {showWrongBank ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          {subjectWrongItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
              {wrongBank.length === 0
                ? 'Henüz yanlış veya boş bıraktığın bir soru yok. Bir test bitirdiğinde hatalı soruların burada toplanır.'
                : `${isKpss && wrongSubjectFilter === 'Sosyal' ? 'Genel Kültür' : wrongSubjectFilter} dersinde henüz yanlış veya boş bıraktığın bir soru yok.`}
            </div>
          ) : !selectedWrongTopic ? (
            <>
              <div className="mb-4">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Konu Seç
                </h3>
              </div>

              <div className="space-y-2.5">
                {wrongTopicsForSubject.map((topicName, idx) => {
                  const topicItems = subjectWrongItems.filter((w) => w.topic === topicName);
                  const subjLabel = topicItems[0]?.subject ?? '';
                  return (
                    <div
                      key={topicName}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition hover:border-slate-300 hover:shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 font-mono text-xs font-bold text-white">
                          {idx + 1}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {topicName}
                            </span>
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                              {topicItems.length} Soru
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {subjLabel} • Yanlış / Boş Bırakılan Sorular
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartWrongReview(topicItems)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Tek Test Çöz
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (() => {
            const totalWrongPages = Math.max(
              1,
              Math.ceil(filteredWrongBank.length / WRONG_PER_PAGE)
            );
            const safeWrongPage = Math.min(wrongPage, totalWrongPages);
            const pagedWrong = filteredWrongBank.slice(
              (safeWrongPage - 1) * WRONG_PER_PAGE,
              safeWrongPage * WRONG_PER_PAGE
            );
            return (
              <>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWrongTopic(null);
                        setWrongPage(1);
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      ← Konulara Dön
                    </button>
                    <div>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {selectedWrongTopic} ({filteredWrongBank.length} Soru)
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={filteredWrongBank.length === 0}
                    onClick={() => handleStartWrongReview(filteredWrongBank)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Bu Konuyu Tek Test Çöz ({filteredWrongBank.length})
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  {pagedWrong.map((item, idx) => (
                    <div key={item.id} className="flex items-start justify-between gap-4 py-3.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-mono font-bold text-rose-700">
                            #{(safeWrongPage - 1) * WRONG_PER_PAGE + idx + 1}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                            {item.subject}
                          </span>
                          <span className="text-slate-500">{item.topic}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-800">{item.stem}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setWrongBank((prev) => prev.filter((x) => x.id !== item.id))
                        }
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        title="Defterden çıkar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {filteredWrongBank.length > WRONG_PER_PAGE && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs font-medium text-slate-500">
                      Sayfa {safeWrongPage} / {totalWrongPages} (Toplam {filteredWrongBank.length} soru)
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safeWrongPage <= 1}
                        onClick={() => setWrongPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        ← Önceki
                      </button>
                      {Array.from({ length: totalWrongPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => setWrongPage(page)}
                          className={`h-7 min-w-7 rounded-lg px-2 text-xs font-bold transition ${
                            safeWrongPage === page
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={safeWrongPage >= totalWrongPages}
                        onClick={() => setWrongPage((p) => Math.min(totalWrongPages, p + 1))}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Sonraki →
                      </button>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      ) : showTopicsStep ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Konu Seç
              </h3>
            </div>
            {isTrialOnly && (
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Crown className="h-3.5 w-3.5" />
                Konu Testlerini Aç
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {topics.map((topic, idx) => {
              const solvedTopicTestsCount = Array.from(
                { length: topic.testCount },
                (_, i) => i + 1
              ).filter((n) => Boolean(solvedTests[`${category}-${topic.id}-${n}`])).length;
              const isTopicCompleted =
                topic.testCount > 0 && solvedTopicTestsCount >= topic.testCount;

              return (
                <div
                  key={topic.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                    isTopicCompleted
                      ? 'border-emerald-200 bg-emerald-50/35 hover:border-emerald-300'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-white ${
                        isTopicCompleted ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                    >
                      {isTopicCompleted ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {topic.title}
                        </span>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          {topic.testCount} Test • {topic.testCount * 10} Soru
                        </span>
                        {isTopicCompleted ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            <CheckCircle2 className="h-3 w-3" />
                            Çözüldü
                          </span>
                        ) : (
                          solvedTopicTestsCount > 0 && (
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-700">
                              {solvedTopicTestsCount}/{topic.testCount} Çözüldü
                            </span>
                          )
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {topic.description}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectTopic(topic)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Testleri Gör →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              {selectedTopic && (
                <button
                  type="button"
                  onClick={() => setSelectedTopic(null)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  ← Konulara Dön
                </button>
              )}
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {selectedTopic ? selectedTopic.title : 'Tam Denemeler'}
                </h3>
              </div>
            </div>
            {!isPaidPro && (
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Crown className="h-3.5 w-3.5" />
                Tüm Testleri Aç
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {testList
              .slice(
                (currentPage - 1) * TESTS_PER_PAGE,
                currentPage * TESTS_PER_PAGE
              )
              .map((item) => {
              const locked = isTestLocked(item.minTier, item.testNumber);
              const isSolved = Boolean(solvedTests[getSolvedTestKey(item.testNumber)]);
              const tierLabel =
                item.minTier === 'trial'
                  ? 'Ücretsiz Deneme'
                  : item.minTier === 'standard'
                    ? 'Standart / Pro'
                    : 'Tam Hazırlık Pro';

              return (
                <div
                  key={item.testNumber}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                    locked
                      ? 'border-slate-200 bg-slate-50/70'
                      : isSolved
                        ? 'border-emerald-200 bg-emerald-50/35 hover:border-emerald-300'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        locked
                          ? 'bg-slate-200 text-slate-500'
                          : isSolved
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 text-white'
                      }`}
                    >
                      {locked ? <Lock className="h-4 w-4" /> : `#${item.testNumber}`}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {item.title}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {item.questionCount} Soru
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            item.minTier === 'trial'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.minTier === 'standard'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {tierLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {locked ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('pricing')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      Paketi Yükselt
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSolvedTest(item.testNumber)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          isSolved
                            ? 'border-emerald-300 bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isSolved ? 'Çözdüm ✓' : 'Testi Çözdüm'}
                      </button>
                      <button
                        type="button"
                        disabled={isLimitReached}
                        onClick={() => handleStartTest(item.testNumber)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Play className="h-3.5 w-3.5 text-white" />
                        Testi Başlat
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {testList.length > TESTS_PER_PAGE && (() => {
            const totalPages = Math.ceil(testList.length / TESTS_PER_PAGE);
            return (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">
                  Sayfa {currentPage} / {totalPages} (Toplam {testList.length} test)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Önceki
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`h-7 min-w-7 rounded-lg px-2 text-xs font-bold transition ${
                          currentPage === page
                            ? 'bg-blue-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sonraki →
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Active Test Modal Overlay (Blurred Background) */}
      {!showWrongBank &&
        isTestActive &&
        questions.length > 0 &&
        (() => {
          const safeIdx = Math.min(currentQuestionIndex, questions.length - 1);
          const q = questions[safeIdx];
          const picked = answers[q.id];
          const answeredCount = questions.filter(
            (item) => answers[item.id] !== undefined
          ).length;
          const isLastQuestion = safeIdx >= questions.length - 1;
          const isFlagged = Boolean(flaggedIds[q.id]);

          const closeTestModal = () => {
            setSelectedTestNumber(null);
            setReviewingWrongBank(false);
            setTimerRunning(false);
          };

          return createPortal(
            <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 px-3 pb-4 pt-3 backdrop-blur-md sm:px-6 sm:pt-5">
              <div className="animate-page-enter flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#FAF9F7] shadow-2xl">
                {/* Modal Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={closeTestModal}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      ← {reviewingWrongBank ? 'Yanlış Defterine Dön' : 'Test Listesine Dön'}
                    </button>
                    <span className="text-sm font-bold text-slate-900">
                      {reviewingWrongBank
                        ? `Yanlış & Boş Tekrar Testi (${questions.length} Soru)`
                        : `${testList.find((t) => t.testNumber === selectedTestNumber)?.title ?? 'Test'} (${questions.length} Soru)`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold ${
                        timedMode && remainingSeconds <= 300 && remainingSeconds > 0
                          ? 'animate-pulse-soft border-rose-300 bg-rose-50 text-rose-700'
                          : 'border-slate-200 bg-slate-50 text-slate-900'
                      }`}
                    >
                      <Clock className={`h-3.5 w-3.5 ${timedMode ? 'text-rose-600' : 'text-blue-600'}`} />
                      {timedMode ? `Kalan ${formatTimer(remainingSeconds)}` : formatTimer(secondsElapsed)}
                    </div>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Sıfırla
                    </button>
                  </div>
                </div>

                {/* Modal Scrollable Body */}
                <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                  {isLimitReached && !submitted && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                      <div>
                        <strong>Günlük Soru Limitine Ulaştın ({dailyLimit}/{dailyLimit}).</strong>{' '}
                        {isPaidPro
                          ? 'Bugünkü maksimum 500 soru sınırına ulaşıldı; yarın sıfırlanır.'
                          : 'Daha fazla soru çözmek için bir üst pakete geçerek günlük limitini artırabilirsin.'}
                      </div>
                      {!isPaidPro && (
                        <button
                          type="button"
                          onClick={() => {
                            closeTestModal();
                            onNavigate('pricing');
                          }}
                          className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700"
                        >
                          Paketi Yükselt
                        </button>
                      )}
                    </div>
                  )}

                  {submitted && (
                    <div className="animate-subtle-pop space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-6">
                          <div>
                            <div className="text-xs font-semibold text-emerald-800">
                              {category === 'Deneme' ? 'Deneme Netin' : 'Test Netin'}
                            </div>
                            <div className="font-mono text-3xl font-bold text-emerald-950">
                              {net.toFixed(2)}
                            </div>
                          </div>
                          <div className="flex gap-4 text-xs font-semibold">
                            <span className="text-emerald-700">✓ {correctCount} Doğru</span>
                            <span className="text-rose-700">✕ {wrongCount} Yanlış</span>
                            <span className="text-slate-500">○ {blankCount} Boş</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={syncedToDaily || correctCount + wrongCount === 0}
                          onClick={handleSync}
                          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            syncedToDaily
                              ? 'bg-emerald-700 text-white'
                              : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40'
                          }`}
                        >
                          {syncedToDaily
                            ? 'Günlük Soru Sayacına İşlendi ✓'
                            : 'Çözülenleri Günlük Takibe Aktar'}
                        </button>
                      </div>
                      {questions.length > 0 && (
                        <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="animate-bar-fill h-full bg-emerald-500"
                            style={{ width: `${(correctCount / questions.length) * 100}%` }}
                          />
                          <div
                            className="animate-bar-fill h-full bg-rose-500"
                            style={{ width: `${(wrongCount / questions.length) * 100}%` }}
                          />
                          <div
                            className="animate-bar-fill h-full bg-slate-400"
                            style={{ width: `${(blankCount / questions.length) * 100}%` }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                {/* Progress Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      Soru {safeIdx + 1} / {questions.length}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setFlaggedIds((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                          isFlagged
                            ? 'border-amber-400 bg-amber-50 text-amber-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" />
                        {isFlagged ? 'İşaretlendi' : 'Emin Değilim'}
                      </button>
                      <span className="font-medium text-slate-500">
                        İşaretlenen: <strong>{answeredCount}</strong> / {questions.length}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{
                        width: `${Math.round(((safeIdx + 1) / questions.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

              {/* Single Question Card */}
              <div
                key={q.id}
                className="animate-question-slide rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <QuestionScratchpad
                  questionId={q.id}
                  questionLabel={`${safeIdx + 1}. Soru • ${q.subject}${
                    q.topic && q.topic !== q.subject ? ` — ${q.topic}` : ''
                  }`}
                  savedOverlayData={overlayDrawings[q.id]}
                  savedPadData={padDrawings[q.id]}
                  onSaveOverlay={(id, dataUrl) =>
                    setOverlayDrawings((prev) => ({ ...prev, [id]: dataUrl }))
                  }
                  onSavePad={(id, dataUrl) =>
                    setPadDrawings((prev) => ({ ...prev, [id]: dataUrl }))
                  }
                >

                {q.figureSvg &&
                  q.figureSvg.trim().startsWith('<svg') &&
                  !/<script|on\w+=/i.test(q.figureSvg) && (
                    <div
                      className="mb-4 flex justify-center overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/80 p-4"
                      dangerouslySetInnerHTML={{ __html: q.figureSvg }}
                    />
                  )}

                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
                  {q.stem.replace(/^\s*\[(?:MSÜ|KPSS)[^\]]*\]\s*/i, '')}
                </p>

                <div className="mt-5 grid gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isCorrect = q.correctIndex === oIdx;

                    let style =
                      'border-slate-200 bg-slate-50/50 text-slate-800 hover:bg-slate-100';
                    if (!submitted && isPicked) {
                      style =
                        'border-slate-900 bg-blue-600 text-white font-semibold';
                    } else if (submitted && isCorrect) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                    } else if (submitted && isPicked && !isCorrect) {
                      style = 'border-rose-400 bg-rose-50 text-rose-900';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted || isLimitReached}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                        }
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs transition active:scale-[0.985] sm:text-sm ${style}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-mono font-bold">
                            {OPTION_LETTERS[oIdx]})
                          </span>
                          <span>{opt}</span>
                        </div>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {submitted && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
                </QuestionScratchpad>

                {submitted && (
                  <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-blue-950">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <div>
                      <strong>Çözüm Açıklaması:</strong> {q.explanation}
                    </div>
                  </div>
                )}

                {/* Card Bottom Navigation */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    disabled={safeIdx <= 0}
                    onClick={() =>
                      setCurrentQuestionIndex((i) => Math.max(0, i - 1))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Önceki Soru
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isLastQuestion && (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentQuestionIndex((i) =>
                            Math.min(questions.length - 1, i + 1)
                          )
                        }
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
                      >
                        Sıradaki Soru →
                      </button>
                    )}

                    {!submitted && (
                      <button
                        type="button"
                        disabled={isLimitReached}
                        onClick={handleFinishTest}
                        className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold shadow-xs disabled:cursor-not-allowed disabled:opacity-50 ${
                          isLastQuestion
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'border border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5" />
                        Testi Bitir ve Netimi Hesapla
                      </button>
                    )}
                  </div>
                </div>
              </div>
              </div>

              {/* Right Column: Canlı Optik Form */}
              <aside className="lg:col-span-4">
                <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Canlı Optik Form
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {answeredCount} işaretli • {questions.length - answeredCount} boş
                      </div>
                    </div>
                    {timedMode && !submitted && (
                      <span className="rounded-lg bg-rose-50 px-2 py-1 font-mono text-xs font-bold text-rose-700">
                        {formatTimer(remainingSeconds)}
                      </span>
                    )}
                  </div>

                  {category === 'Deneme' && !reviewingWrongBank ? (
                    <div className="mt-3 max-h-96 space-y-4 overflow-y-auto pr-1">
                      {(['Türkçe', 'Matematik', 'Sosyal', 'Fen'] as const).map((subj) => {
                        const subjEntries = questions
                          .map((item, idx) => ({ item, idx }))
                          .filter(({ item }) => item.subject === subj);
                        if (subjEntries.length === 0) return null;
                        const sectionTitle =
                          isKpss && subj === 'Sosyal' ? 'Genel Kültür' : subj;
                        return (
                          <div key={subj}>
                            <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 pb-1 text-[11px] font-bold text-slate-700">
                              <span>{sectionTitle}</span>
                              <span className="font-mono text-[10px] text-slate-400">
                                {subjEntries.length} soru
                              </span>
                            </div>
                            <div className="grid grid-cols-5 gap-1.5">
                              {subjEntries.map(({ item, idx }) => {
                                const ans = answers[item.id];
                                const flagged = flaggedIds[item.id];
                                const isCurrent = idx === safeIdx;
                                let pillClass =
                                  'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100';
                                if (submitted) {
                                  if (ans === item.correctIndex) {
                                    pillClass = 'border-emerald-500 bg-emerald-50 text-emerald-800';
                                  } else if (ans !== undefined) {
                                    pillClass = 'border-rose-400 bg-rose-50 text-rose-800';
                                  }
                                } else if (ans !== undefined) {
                                  pillClass = 'border-blue-600 bg-blue-600 text-white';
                                } else if (flagged) {
                                  pillClass = 'border-amber-400 bg-amber-50 text-amber-800';
                                }

                                return (
                                  <button
                                    key={`${item.id}-${ans ?? 'empty'}`}
                                    type="button"
                                    onClick={() => setCurrentQuestionIndex(idx)}
                                    className={`flex items-center justify-between rounded-lg border px-2 py-1.5 font-mono text-[11px] font-bold transition ${pillClass} ${
                                      ans !== undefined ? 'animate-optic-pop' : ''
                                    } ${
                                      isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                                    }`}
                                  >
                                    <span>{idx + 1}</span>
                                    <span>{ans !== undefined ? OPTION_LETTERS[ans] : '–'}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 grid max-h-80 grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                      {questions.map((item, idx) => {
                        const ans = answers[item.id];
                        const flagged = flaggedIds[item.id];
                        const isCurrent = idx === safeIdx;
                        let pillClass =
                          'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100';
                        if (submitted) {
                          if (ans === item.correctIndex) {
                            pillClass = 'border-emerald-500 bg-emerald-50 text-emerald-800';
                          } else if (ans !== undefined) {
                            pillClass = 'border-rose-400 bg-rose-50 text-rose-800';
                          }
                        } else if (ans !== undefined) {
                          pillClass = 'border-blue-600 bg-blue-600 text-white';
                        } else if (flagged) {
                          pillClass = 'border-amber-400 bg-amber-50 text-amber-800';
                        }

                        return (
                          <button
                            key={`${item.id}-${ans ?? 'empty'}`}
                            type="button"
                            onClick={() => setCurrentQuestionIndex(idx)}
                            className={`flex items-center justify-between rounded-lg border px-2 py-1.5 font-mono text-[11px] font-bold transition ${pillClass} ${
                              ans !== undefined ? 'animate-optic-pop' : ''
                            } ${
                              isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                            }`}
                          >
                            <span>{idx + 1}</span>
                            <span>{ans !== undefined ? OPTION_LETTERS[ans] : '–'}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {!submitted && (
                      <button
                        type="button"
                        disabled={isLimitReached}
                        onClick={handleFinishTest}
                        className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Optiği Gönder ve Bitir
                      </button>
                    )}
                    {reviewingWrongBank && submitted && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewingWrongBank(false);
                          setShowWrongBank(true);
                        }}
                        className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Çözülenler Defterden Silindi — Deftere Dön
                      </button>
                    )}
                  </div>
                </div>
              </aside>
            </div>
                </div>
              </div>
            </div>,
            document.body
          );
        })()}
    </div>
  );
};
