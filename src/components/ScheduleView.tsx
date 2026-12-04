import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  CopyPlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { SCHEDULE_TEMPLATES } from '../data/msuData';
import { KPSS_SCHEDULE_TEMPLATES } from '../data/kpssData';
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
  onDeleteTask: (taskId: string) => void;
  onApplyTemplate: (templateName: string) => void;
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

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  user,
  onToggleTask,
  onUpdateTaskSolved,
  onAddTask,
  onDeleteTask,
  onApplyTemplate,
}) => {
  const isKpss = user.examTrack === 'kpss-ortaogretim';
  const activeTemplates = isKpss ? KPSS_SCHEDULE_TEMPLATES : SCHEDULE_TEMPLATES;
  const [selectedDay, setSelectedDay] = useState<'Tüm Hafta' | DayOfWeek>(
    'Tüm Hafta'
  );
  const [selectedTemplate, setSelectedTemplate] = useState<string>(
    Object.keys(activeTemplates)[0]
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                agendaMode === 'weekly'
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
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                agendaMode === 'monthly'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Aylık Takvim
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="bg-transparent px-2 py-1 text-xs font-medium text-slate-700 outline-none"
            >
              {Object.keys(activeTemplates).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onApplyTemplate(selectedTemplate)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-2xs hover:bg-slate-100"
            >
              <CopyPlus className="h-3.5 w-3.5 text-blue-600" />
              Şablon Ekle
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 text-white" />
            Yeni Etüt Ekle
          </button>
        </div>
      </div>

      {/* Add Etüt Form */}
      {showAdd && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h3 className="font-display mb-3 text-sm font-bold text-slate-900">
            Programına Yeni Etüt Ekle
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Gün
              </label>
              <select
                value={newTask.day}
                onChange={(e) =>
                  setNewTask({ ...newTask, day: e.target.value as DayOfWeek })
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
                value={newTask.timeSlot}
                onChange={(e) =>
                  setNewTask({ ...newTask, timeSlot: e.target.value })
                }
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
            <div className="sm:col-span-3">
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
            <div className="flex items-end justify-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Programa Ekle
              </button>
            </div>
          </div>
        </form>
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
                          className={`flex h-20 flex-col justify-between rounded-xl border p-2 text-left transition ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
                              : isToday
                                ? 'border-emerald-300 bg-emerald-50/40 hover:bg-slate-50'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`font-mono text-xs font-bold ${
                                isSelected ? 'text-blue-700' : 'text-slate-800'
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
                    className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                      item.done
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
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedDay === day
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Weekly Task Columns */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleDays.map((day) => {
              const dayTasks = user.tasks.filter((t) => t.day === day);
              return (
                <div
                  key={day}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      {day}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                        {dayTasks.filter((t) => t.completed).length}/{dayTasks.length} etüt
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNewTask((prev) => ({ ...prev, day }));
                          setShowAdd(true);
                        }}
                        className="rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                        title={`${day} gününe etüt ekle`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

              {dayTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-xs text-slate-400">
                  Bu gün için planlı etüt yok.
                </div>
              ) : (
                <div className="space-y-3">
                  {dayTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`rounded-xl border p-3 transition-all duration-300 ${
                        task.completed
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200 bg-slate-50/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          className="flex items-start gap-2.5 text-left"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="rounded bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                {task.subject}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {task.timeSlot}
                              </span>
                            </div>
                            <div
                              className={`mt-1 text-xs font-semibold transition-all duration-300 ${
                                task.completed
                                  ? 'text-slate-500 line-through'
                                  : 'text-slate-900'
                              }`}
                            >
                              {task.topic}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {task.durationMinutes} dk
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          className="rounded-md p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-600"
                          title="Etütü Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px]">
                        <span className="text-slate-500">
                          Çözülen:{' '}
                          <strong className="font-mono text-slate-800">
                            {task.solvedQuestions} / {task.targetQuestions}
                          </strong>
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTaskSolved(
                                task.id,
                                Math.min(
                                  task.targetQuestions,
                                  task.solvedQuestions + 10
                                )
                              )
                            }
                            className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTaskSolved(task.id, task.targetQuestions)
                            }
                            className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-emerald-700"
                          >
                            Bitir
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
          </div>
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
    </div>
  );
};
