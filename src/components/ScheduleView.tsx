import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  DayOfWeek,
  StudyTask,
  SubjectKey,
  UserProfile,
} from '../types';

interface ScheduleViewProps {
  user: UserProfile;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskSolved: (taskId: string, solved: number) => void;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onUpdateTask?: (taskId: string, patch: Partial<StudyTask>) => void;
  onDeleteTask: (taskId: string) => void;
}

const DAYS: DayOfWeek[] = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];

const SUBJECTS: SubjectKey[] = [
  'Türkçe',
  'Matematik',
  'Geometri',
  'Tarih',
  'Coğrafya',
  'Felsefe/Din',
  'Fizik',
  'Kimya',
  'Biyoloji',
  'Deneme',
  'FYT Spor',
];

function parseTimeRange(
  timeSlot: string,
  durationMinutes: number
): { startH: number; endH: number } {
  const matches = [...timeSlot.matchAll(/(\d{1,2}):(\d{2})/g)];
  if (matches.length === 0) {
    return { startH: 17, endH: 17 + Math.max(15, durationMinutes) / 60 };
  }
  const startH = Number(matches[0][1]) + Number(matches[0][2]) / 60;
  let endH =
    matches.length >= 2
      ? Number(matches[1][1]) + Number(matches[1][2]) / 60
      : startH + Math.max(15, durationMinutes) / 60;
  if (endH <= startH) {
    endH = startH + Math.max(15, durationMinutes) / 60;
  }
  return { startH, endH };
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  user,
  onToggleTask,
  onUpdateTaskSolved,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}) => {
  const [selectedDay, setSelectedDay] = useState<'Tüm Hafta' | DayOfWeek>(
    'Tüm Hafta'
  );
  const [showAdd, setShowAdd] = useState(false);
  const [agendaMode, setAgendaMode] = useState<'weekly' | 'monthly'>('weekly');

  interface AgendaNoteItem {
    id: string;
    title: string;
    subject: SubjectKey;
    done: boolean;
  }

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const [calMonthDate, setCalMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalDate, setSelectedCalDate] = useState(todayDateStr);
  const [agendaInput, setAgendaInput] = useState('');
  const [agendaSubject, setAgendaSubject] = useState<SubjectKey>('Matematik');

  const agendaStorageKey = `kademenet_monthly_agenda_${user.id}`;
  const [monthlyAgenda, setMonthlyAgenda] = useState<Record<string, AgendaNoteItem[]>>(() => {
    try {
      const raw = localStorage.getItem(agendaStorageKey);
      return raw ? (JSON.parse(raw) as Record<string, AgendaNoteItem[]>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(agendaStorageKey, JSON.stringify(monthlyAgenda));
    } catch {
      // ignore storage errors
    }
  }, [agendaStorageKey, monthlyAgenda]);

  const handleAddAgendaItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = agendaInput.trim();
    if (!trimmed) return;
    const item: AgendaNoteItem = {
      id: `ag-${Date.now()}`,
      title: trimmed,
      subject: agendaSubject,
      done: false,
    };
    setMonthlyAgenda((prev) => ({
      ...prev,
      [selectedCalDate]: [...(prev[selectedCalDate] ?? []), item],
    }));
    setAgendaInput('');
  };

  const toggleAgendaItem = (dateStr: string, id: string) => {
    setMonthlyAgenda((prev) => ({
      ...prev,
      [dateStr]: (prev[dateStr] ?? []).map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    }));
  };

  const deleteAgendaItem = (dateStr: string, id: string) => {
    setMonthlyAgenda((prev) => ({
      ...prev,
      [dateStr]: (prev[dateStr] ?? []).filter((it) => it.id !== id),
    }));
  };

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [modalEdit, setModalEdit] = useState({
    day: 'Pazartesi' as DayOfWeek,
    timeSlot: '18:00 - 19:15',
    subject: 'Matematik' as SubjectKey,
    topic: '',
    resource: '',
    targetQuestions: 40,
    durationMinutes: 75,
  });

  const activeModalTask = user.tasks.find((t) => t.id === activeTaskId) ?? null;

  const findTimeConflict = (
    day: DayOfWeek,
    timeSlot: string,
    durationMinutes: number,
    excludeId?: string | null
  ): StudyTask | undefined => {
    const { startH, endH } = parseTimeRange(timeSlot, durationMinutes);
    return user.tasks.find((t) => {
      if (t.day !== day || (excludeId && t.id === excludeId)) return false;
      const r = parseTimeRange(t.timeSlot, t.durationMinutes);
      return startH < r.endH && endH > r.startH;
    });
  };

  const openTaskModal = (task: StudyTask) => {
    setModalError(null);
    setActiveTaskId(task.id);
    setModalEdit({
      day: task.day,
      timeSlot: task.timeSlot,
      subject: task.subject,
      topic: task.topic,
      resource: task.resource,
      targetQuestions: task.targetQuestions,
      durationMinutes: task.durationMinutes,
    });
  };
  const [newTask, setNewTask] = useState({
    day: 'Pazartesi' as DayOfWeek,
    timeSlot: '18:00 - 19:15',
    subject: 'Matematik' as SubjectKey,
    topic: '',
    resource: '',
    targetQuestions: 40,
    durationMinutes: 75,
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.topic.trim()) return;
    const conflict = findTimeConflict(
      newTask.day,
      newTask.timeSlot,
      newTask.durationMinutes,
      editingTaskId
    );
    if (conflict) {
      setFormError(
        `${newTask.day} günü ${conflict.timeSlot} saatinde zaten "${conflict.subject}" etüdü var. Lütfen boş bir saat seçin.`
      );
      return;
    }
    setFormError(null);
    if (editingTaskId && onUpdateTask) {
      onUpdateTask(editingTaskId, {
        day: newTask.day,
        timeSlot: newTask.timeSlot,
        subject: newTask.subject,
        topic: newTask.topic.trim(),
        resource: newTask.resource.trim() || 'Soru Bankası',
        targetQuestions: Math.max(1, newTask.targetQuestions),
        durationMinutes: Math.max(15, newTask.durationMinutes),
      });
      setEditingTaskId(null);
    } else {
      onAddTask({
        day: newTask.day,
        timeSlot: newTask.timeSlot,
        subject: newTask.subject,
        topic: newTask.topic.trim(),
        resource: newTask.resource.trim() || 'Soru Bankası',
        targetQuestions: Math.max(1, newTask.targetQuestions),
        solvedQuestions: 0,
        durationMinutes: Math.max(15, newTask.durationMinutes),
        completed: false,
      });
    }
    setNewTask({ ...newTask, topic: '', resource: '' });
    setShowAdd(false);
  };

  const visibleDays = selectedDay === 'Tüm Hafta' ? DAYS : [selectedDay];

  const totalTargetQ = user.tasks.reduce((s, t) => s + t.targetQuestions, 0);
  const totalSolvedQ = user.tasks.reduce((s, t) => s + t.solvedQuestions, 0);
  const completedCount = user.tasks.filter((t) => t.completed).length;

  const dailyTotals = user.dailyLogs.slice(-7).map((log) => {
    const qTotal = Object.values(log.questionsBySubject).reduce(
      (sum, v) => sum + (v ?? 0),
      0
    );
    return {
      date: log.date.slice(5).split('-').reverse().join('.'),
      qTotal,
      hours: +(log.studyMinutes / 60).toFixed(1),
    };
  });
  const maxDailyQ = Math.max(100, ...dailyTotals.map((d) => d.qTotal));

  return (
    <div className="space-y-6">
      {/* Header + Template Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Haftalık Çalışma Programı & Etüt Takibi
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {completedCount}/{user.tasks.length} etüt tamamlandı • Program içi{' '}
            <strong className="font-mono text-slate-800">
              {totalSolvedQ}/{totalTargetQ}
            </strong>{' '}
            soru çözüldü
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setAgendaMode('weekly')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${agendaMode === 'weekly'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              Haftalık Ajanda
            </button>
            <button
              type="button"
              onClick={() => setAgendaMode('monthly')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${agendaMode === 'monthly'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Aylık Takvim
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingTaskId(null);
              setShowAdd((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 text-white" />
            Yeni Etüt Ekle
          </button>
        </div>
      </div>

      {/* Add Etüt Blurred-Backdrop Modal */}
      {showAdd &&
        createPortal(
          <div
            onClick={() => {
              setEditingTaskId(null);
              setShowAdd(false);
            }}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 px-3 pb-6 pt-10 backdrop-blur-md sm:px-6 sm:pt-14"
          >
            <form
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAddSubmit}
              className="animate-page-enter w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-[#FAF9F7] px-5 py-4">
                <div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
                    {newTask.day} • {newTask.timeSlot}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-extrabold text-slate-900">
                    {editingTaskId ? 'Etütü Düzenle / Başka Güne Taşı' : 'Programına Yeni Etüt Ekle'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTaskId(null);
                    setShowAdd(false);
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                  aria-label="Kapat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3.5 p-5 sm:grid-cols-2">
                {formError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 sm:col-span-2">
                    {formError}
                  </div>
                )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Gün
              </label>
              <select
                value={newTask.day}
                onChange={(e) => {
                  setFormError(null);
                  setNewTask({ ...newTask, day: e.target.value as DayOfWeek });
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Saat Aralığı
              </label>
              <input
                type="text"
                value={newTask.timeSlot}
                onChange={(e) => {
                  setFormError(null);
                  setNewTask({ ...newTask, timeSlot: e.target.value });
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Ders
              </label>
              <select
                value={newTask.subject}
                onChange={(e) =>
                  setNewTask({
                    ...newTask,
                    subject: e.target.value as SubjectKey,
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Hedef Soru
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={newTask.targetQuestions}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      targetQuestions: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Süre (dk)
                </label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  value={newTask.durationMinutes}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      durationMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-bold"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Konu / Kazanım *
              </label>
              <input
                type="text"
                required
                placeholder="Örn: Mutlak Değer + Eşitsizlik Karma Test"
                value={newTask.topic}
                onChange={(e) =>
                  setNewTask({ ...newTask, topic: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setEditingTaskId(null);
                  setShowAdd(false);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Vazgeç
              </button>
              {editingTaskId && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTask(editingTaskId);
                    setEditingTaskId(null);
                    setShowAdd(false);
                  }}
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  Kaldır
                </button>
              )}
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                {editingTaskId ? 'Değişiklikleri Kaydet' : 'Programa Ekle'}
              </button>
            </div>
              </div>
            </form>
          </div>,
          document.body
        )}

      {agendaMode === 'monthly' ? (
        <div key="monthly" className="animate-page-enter grid gap-6 lg:grid-cols-12">
          {/* Monthly Calendar Grid */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
            {(() => {
              const year = calMonthDate.getFullYear();
              const month = calMonthDate.getMonth();
              const monthLabel = calMonthDate.toLocaleDateString('tr-TR', {
                month: 'long',
                year: 'numeric',
              });
              const firstDayRaw = new Date(year, month, 1).getDay();
              const offset = firstDayRaw === 0 ? 6 : firstDayRaw - 1;
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const cells: (number | null)[] = [
                ...Array.from({ length: offset }, () => null),
                ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
              ];

              return (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-base font-bold capitalize text-slate-900">
                      {monthLabel}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCalMonthDate(new Date(year, month - 1, 1))}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          setCalMonthDate(new Date(now.getFullYear(), now.getMonth(), 1));
                          setSelectedCalDate(todayDateStr);
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Bugün
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalMonthDate(new Date(year, month + 1, 1))}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500">
                    {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((d) => (
                      <div key={d} className="py-1">
                        {d}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-1.5">
                    {cells.map((dayNum, i) => {
                      if (dayNum === null) {
                        return <div key={`empty-${i}`} className="h-20 rounded-xl bg-slate-50/40" />;
                      }
                      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                      const items = monthlyAgenda[dateStr] ?? [];
                      const doneItems = items.filter((x) => x.done).length;
                      const log = user.dailyLogs.find((l) => l.date === dateStr);
                      const logQ = log
                        ? Object.values(log.questionsBySubject).reduce((s, v) => s + (v ?? 0), 0)
                        : 0;
                      const isSelected = selectedCalDate === dateStr;
                      const isToday = dateStr === todayDateStr;

                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => setSelectedCalDate(dateStr)}
                          className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition ${isSelected
                            ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
                            : isToday
                              ? 'border-emerald-300 bg-emerald-50/40 hover:bg-slate-50'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`font-mono text-xs font-bold ${isSelected ? 'text-blue-700' : 'text-slate-800'
                                }`}
                            >
                              {dayNum}
                            </span>
                            {logQ > 0 && (
                              <span className="rounded bg-emerald-100 px-1 font-mono text-[9px] font-bold text-emerald-800">
                                {logQ}s
                              </span>
                            )}
                          </div>
                          {items.length > 0 && (
                            <div className="truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                              {doneItems}/{items.length} plan
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </div>

          {/* Selected Day Agenda Drawer */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
            <div className="border-b border-slate-100 pb-3">
              <div className="font-mono text-xs font-bold text-blue-600">
                {selectedCalDate.split('-').reverse().join('.')}
              </div>
              <h3 className="font-display mt-0.5 text-base font-bold text-slate-900">
                Günlük Ajanda &amp; Hedefler
              </h3>
            </div>

            <form onSubmit={handleAddAgendaItem} className="mt-4 space-y-2">
              <select
                value={agendaSubject}
                onChange={(e) => setAgendaSubject(e.target.value as SubjectKey)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={agendaInput}
                  onChange={(e) => setAgendaInput(e.target.value)}
                  placeholder="Örn: 40 Paragraf + 2 Deneme Analizi"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-blue-600"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Ekle
                </button>
              </div>
            </form>

            <div key={selectedCalDate} className="animate-page-enter mt-4 space-y-2">
              {(monthlyAgenda[selectedCalDate] ?? []).length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                  Bu gün için henüz ajanda maddesi eklenmedi.
                </p>
              ) : (
                (monthlyAgenda[selectedCalDate] ?? []).map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${item.done
                      ? 'border-emerald-200 bg-emerald-50/50 text-slate-500 line-through'
                      : 'border-slate-200 bg-slate-50/50 text-slate-800'
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleAgendaItem(selectedCalDate, item.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="truncate font-medium">
                        <strong className="mr-1 text-[11px] text-blue-700">[{item.subject}]</strong>
                        {item.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAgendaItem(selectedCalDate, item.id)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Day Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {(['Tüm Hafta', ...DAYS] as const).map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${selectedDay === day
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Weekly Side-by-Side Time-Grid Calendar (Pzt..Paz) */}
          {(() => {
            const START_HOUR = 8;
            const END_HOUR = 22;
            const HOUR_HEIGHT = 64;
            const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
            const SHORT_DAYS: Record<string, string> = {
              Pazartesi: 'Pzt',
              Salı: 'Sal',
              Çarşamba: 'Çar',
              Perşembe: 'Per',
              Cuma: 'Cum',
              Cumartesi: 'Cmt',
              Pazar: 'Paz',
            };

            const now = new Date();
            const mondayOffset = (now.getDay() + 6) % 7;
            const monday = new Date(now);
            monday.setDate(now.getDate() - mondayOffset);

            const parseStartHour = (slot: string): number => {
              const m = slot.match(/(\d{1,2}):(\d{2})/);
              if (!m) return 17;
              const h = Number(m[1]) + Number(m[2]) / 60;
              return Math.max(START_HOUR, Math.min(END_HOUR - 0.5, h));
            };

            const colCount = visibleDays.length;
            const gridColsClass =
              colCount === 1
                ? 'grid-cols-[56px_minmax(280px,1fr)]'
                : 'grid-cols-[56px_repeat(7,minmax(145px,1fr))]';

            return (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className={colCount === 1 ? 'min-w-[340px]' : 'min-w-[1070px]'}>
                  {/* Day Header Row */}
                  <div className={`grid ${gridColsClass} border-b border-slate-200 bg-slate-50/70`}>
                    <div className="flex items-center justify-center border-r border-slate-200/80 py-3 text-[11px] font-semibold text-slate-400">
                      Saat
                    </div>
                    {visibleDays.map((day) => {
                      const dayIdx = DAYS.indexOf(day);
                      const d = new Date(monday);
                      d.setDate(monday.getDate() + (dayIdx >= 0 ? dayIdx : 0));
                      const isToday =
                        d.getDate() === now.getDate() &&
                        d.getMonth() === now.getMonth() &&
                        d.getFullYear() === now.getFullYear();
                      const dayTasks = user.tasks.filter((t) => t.day === day);
                      const doneCount = dayTasks.filter((t) => t.completed).length;

                      return (
                        <div
                          key={day}
                          className={`flex items-center justify-between border-r border-slate-200/80 px-2.5 py-2.5 last:border-r-0 ${isToday ? 'bg-white' : ''
                            }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-slate-500">
                              {SHORT_DAYS[day] ?? day.slice(0, 3)}
                            </span>
                            <span
                              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${isToday
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-800'
                                }`}
                            >
                              {d.getDate()}
                            </span>
                            {dayTasks.length > 0 && (
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${doneCount === dayTasks.length
                                  ? 'bg-emerald-500'
                                  : 'bg-blue-500'
                                  }`}
                                title={`${doneCount}/${dayTasks.length} etüt`}
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setNewTask((prev) => ({ ...prev, day }));
                              setShowAdd(true);
                            }}
                            className="rounded-md p-1 text-slate-400 transition hover:bg-blue-50 hover:text-blue-700"
                            title={`${day} gününe etüt ekle`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Time Grid Body */}
                  <div className={`grid ${gridColsClass} relative`}>
                    {/* Left Time Gutter */}
                    <div className="border-r border-slate-200/80 bg-slate-50/30">
                      {HOURS.map((h) => (
                        <div
                          key={h}
                          style={{ height: `${HOUR_HEIGHT}px` }}
                          className="flex items-start justify-end border-b border-slate-100 pr-2 pt-1 font-mono text-[10px] font-medium text-slate-400 last:border-b-0"
                        >
                          {String(h).padStart(2, '0')}:00
                        </div>
                      ))}
                    </div>

                    {/* 7 Side-by-Side Day Columns */}
                    {visibleDays.map((day) => {
                      const dayTasks = user.tasks
                        .filter((t) => t.day === day)
                        .sort((a, b) => parseStartHour(a.timeSlot) - parseStartHour(b.timeSlot));

                      return (
                        <div
                          key={day}
                          className="relative border-r border-slate-200/70 last:border-r-0"
                          style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
                        >
                          {/* Clickable Hour Slots (disabled when occupied) */}
                          {HOURS.map((h) => {
                            const slotStart = `${String(h).padStart(2, '0')}:00`;
                            const slotEnd = `${String(Math.min(23, h + 1)).padStart(2, '0')}:00`;
                            const isOccupied = dayTasks.some((t) => {
                              const r = parseTimeRange(t.timeSlot, t.durationMinutes);
                              return r.startH < h + 1 && r.endH > h;
                            });
                            return (
                              <button
                                key={h}
                                type="button"
                                disabled={isOccupied}
                                onClick={() => {
                                  if (isOccupied) return;
                                  setFormError(null);
                                  setNewTask((prev) => ({
                                    ...prev,
                                    day,
                                    timeSlot: `${slotStart} - ${slotEnd}`,
                                  }));
                                  setShowAdd(true);
                                }}
                                style={{ height: `${HOUR_HEIGHT}px` }}
                                className={`group flex w-full items-start border-b border-slate-100 p-1 text-left transition last:border-b-0 ${
                                  isOccupied
                                    ? 'cursor-not-allowed bg-slate-50/40'
                                    : 'hover:bg-blue-50/30'
                                }`}
                                title={
                                  isOccupied
                                    ? `${day} ${slotStart} saati dolu`
                                    : `${day} ${slotStart} için etüt ekle`
                                }
                              >
                                {!isOccupied && (
                                  <span className="hidden w-full rounded-md border border-dashed border-slate-300 bg-slate-50/90 px-2 py-1 font-mono text-[10px] font-semibold text-slate-500 group-hover:block">
                                    + {slotStart}
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {/* Minimal Positioned Study Session Cards (Exact Start & Duration Height) */}
                          {dayTasks.map((task) => {
                            const { startH, endH } = parseTimeRange(
                              task.timeSlot,
                              task.durationMinutes
                            );
                            const clampedStart = Math.max(
                              START_HOUR,
                              Math.min(END_HOUR, startH)
                            );
                            const clampedEnd = Math.max(
                              clampedStart + 0.5,
                              Math.min(END_HOUR + 1, endH)
                            );
                            const topPx = (clampedStart - START_HOUR) * HOUR_HEIGHT + 1;
                            const heightPx = Math.max(
                              32,
                              Math.round((clampedEnd - clampedStart) * HOUR_HEIGHT) - 2
                            );

                            return (
                              <button
                                key={task.id}
                                type="button"
                                onClick={() => openTaskModal(task)}
                                style={{ top: `${topPx}px`, height: `${heightPx}px` }}
                                className={`absolute inset-x-1 z-10 flex flex-col justify-start overflow-hidden rounded-lg border border-l-4 px-2 py-1 text-left shadow-2xs transition hover:z-20 hover:shadow-md ${
                                  task.completed
                                    ? 'border-emerald-200 border-l-emerald-600 bg-emerald-50/95'
                                    : 'border-slate-200 border-l-blue-600 bg-white'
                                }`}
                                title="Detayları görmek, tamamlamak veya düzenlemek için tıklayın"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`truncate text-[11px] font-bold ${task.completed
                                      ? 'text-emerald-900 line-through'
                                      : 'text-slate-900'
                                      }`}
                                  >
                                    {task.subject}
                                  </span>
                                  {task.completed && (
                                    <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                                  )}
                                </div>
                                <div className="mt-0.5 truncate text-[10px] text-slate-500">
                                  <span className="font-mono font-semibold text-blue-700">
                                    {task.timeSlot.split('-')[0].trim()}
                                  </span>{' '}
                                  • {task.topic}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      )}

      {/* 7-Day Question Volume Bar Chart */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-slate-700" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Son 7 Günlük Soru & Çalışma Yoğunluğu
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Günlük soru hedefi: ~{Math.round(user.weeklyQuestionGoal / 7)} soru
          </span>
        </div>

        {dailyTotals.length === 0 ? (
          <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-xs text-slate-500">
            Henüz günlük soru kaydı girilmedi. Genel Bakış ekranından hızlı soru kaydı ekleyebilirsin.
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-6">
            {dailyTotals.map((day) => {
              const pct = Math.max(8, Math.round((day.qTotal / maxDailyQ) * 100));
              return (
                <div
                  key={day.date}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <span className="font-mono text-[11px] font-bold text-slate-800">
                    {day.qTotal}
                  </span>
                  <div className="flex w-full max-w-[44px] flex-1 items-end rounded-lg bg-slate-100 p-1">
                    <div
                      className="w-full rounded-md bg-gradient-to-t from-slate-900 to-blue-600 transition-all"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-[10px] font-semibold text-slate-600">
                      {day.date}
                    </div>
                    <div className="text-[10px] text-slate-400">{day.hours} sa</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Enlarged Blurred-Backdrop Modal for Study Session */}
      {activeModalTask &&
        createPortal(
          <div
            onClick={() => setActiveTaskId(null)}
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/45 px-3 pb-6 pt-10 backdrop-blur-md sm:px-6 sm:pt-14"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-page-enter w-full max-w-xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-[#FAF9F7] px-5 py-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      {activeModalTask.subject}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-600">
                      {activeModalTask.day} • {activeModalTask.timeSlot}
                    </span>
                    <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {activeModalTask.durationMinutes} dk
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-extrabold text-slate-900">
                    {activeModalTask.topic}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTaskId(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                  aria-label="Kapat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-5 p-5">
                {/* Completion & Question Progress */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        Çözülen Soru Durumu
                      </div>
                      <div className="mt-0.5 font-mono text-lg font-extrabold text-slate-900">
                        {activeModalTask.solvedQuestions} / {activeModalTask.targetQuestions} Soru
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleTask(activeModalTask.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${activeModalTask.completed
                        ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                        : 'bg-slate-900 text-white shadow-xs hover:bg-slate-800'
                        }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {activeModalTask.completed
                        ? 'Tamamlandı ✓ (Geri Al)'
                        : 'Tamamlandı Olarak İşaretle'}
                    </button>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all ${activeModalTask.completed ? 'bg-emerald-600' : 'bg-blue-600'
                        }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (activeModalTask.solvedQuestions /
                              Math.max(1, activeModalTask.targetQuestions)) *
                            100
                          )
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateTaskSolved(
                          activeModalTask.id,
                          Math.min(
                            activeModalTask.targetQuestions,
                            activeModalTask.solvedQuestions + 10
                          )
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      +10 Soru Ekle
                    </button>
                  </div>
                </div>

                {/* Edit / Move Session Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!modalEdit.topic.trim()) return;
                    const conflict = findTimeConflict(
                      modalEdit.day,
                      modalEdit.timeSlot,
                      modalEdit.durationMinutes,
                      activeModalTask.id
                    );
                    if (conflict) {
                      setModalError(
                        `${modalEdit.day} günü ${conflict.timeSlot} saatinde zaten "${conflict.subject}" etüdü var. Lütfen boş bir saat seçin.`
                      );
                      return;
                    }
                    setModalError(null);
                    onUpdateTask?.(activeModalTask.id, {
                      day: modalEdit.day,
                      timeSlot: modalEdit.timeSlot,
                      subject: modalEdit.subject,
                      topic: modalEdit.topic.trim(),
                      targetQuestions: Math.max(1, modalEdit.targetQuestions),
                      durationMinutes: Math.max(15, modalEdit.durationMinutes),
                    });
                    setActiveTaskId(null);
                  }}
                  className="space-y-3 border-t border-slate-100 pt-4"
                >
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Planı Düzenle veya Başka Güne Taşı
                  </div>
                  {modalError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                      {modalError}
                    </div>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Gün
                      </label>
                      <select
                        value={modalEdit.day}
                        onChange={(e) =>
                          setModalEdit({ ...modalEdit, day: e.target.value as DayOfWeek })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
                      >
                        {DAYS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Saat Aralığı
                      </label>
                      <input
                        type="text"
                        value={modalEdit.timeSlot}
                        onChange={(e) =>
                          setModalEdit({ ...modalEdit, timeSlot: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Ders
                      </label>
                      <select
                        value={modalEdit.subject}
                        onChange={(e) =>
                          setModalEdit({
                            ...modalEdit,
                            subject: e.target.value as SubjectKey,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold"
                      >
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                          Hedef Soru
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={modalEdit.targetQuestions}
                          onChange={(e) =>
                            setModalEdit({
                              ...modalEdit,
                              targetQuestions: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                          Süre (dk)
                        </label>
                        <input
                          type="number"
                          min={15}
                          max={240}
                          value={modalEdit.durationMinutes}
                          onChange={(e) =>
                            setModalEdit({
                              ...modalEdit,
                              durationMinutes: Number(e.target.value),
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 font-mono text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Konu / Kazanım
                    </label>
                    <input
                      type="text"
                      required
                      value={modalEdit.topic}
                      onChange={(e) =>
                        setModalEdit({ ...modalEdit, topic: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTask(activeModalTask.id);
                        setActiveTaskId(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Programdan Kaldır
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      Değişiklikleri Kaydet
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
