export type Gender = 'Erkek' | 'Kadin';
export type ExamTrack = 'msu' | 'kpss-ortaogretim';
export type PuanTuru = 'SAY' | 'EA' | 'SOZ' | 'GN';
export type PlanId = 'starter' | 'harp-plus' | 'pro-kombo';
export type BillingCycle = 'monthly' | 'seasonal';

export interface SubscriptionInfo {
  planId: PlanId;
  billingCycle: BillingCycle;
  activatedAt: string;
  pricePaid: number;
}

export interface PricingPlan {
  id: PlanId;
  name: string;
  badge?: string;
  tagline: string;
  monthlyPrice: number;
  seasonalPrice: number;
  seasonalMonthlyEquivalent: number;
  highlighted?: boolean;
  ctaLabel: string;
  features: Array<{ text: string; included: boolean }>;
}

export type DayOfWeek =
  | 'Pazartesi'
  | 'Salı'
  | 'Çarşamba'
  | 'Perşembe'
  | 'Cuma'
  | 'Cumartesi'
  | 'Pazar';

export type SubjectKey =
  | 'Türkçe'
  | 'Matematik'
  | 'Geometri'
  | 'Tarih'
  | 'Coğrafya'
  | 'Felsefe/Din'
  | 'Fizik'
  | 'Kimya'
  | 'Biyoloji'
  | 'Deneme'
  | 'FYT Spor';

export type CurriculumSubject = Exclude<SubjectKey, 'Deneme' | 'FYT Spor'>;

export type TopicStatus =
  | 'Baslanmadi'
  | 'Calisiliyor'
  | 'SoruCozuluyor'
  | 'Tamamlandi'
  | 'TekrarGerekli';

export interface MsuSchool {
  id: string;
  ministry?: string;
  name: string;
  shortName: string;
  category: 'Harp Okulu' | 'Astsubay MYO';
  puanTuru: PuanTuru;
  tabanErkek: number;
  tabanKadin: number | null;
  yksRequirement: string;
  hedefNetler: {
    turkce: number;
    matematik: number;
    sosyal: number;
    fen: number;
  };
  description: string;
}

export interface TestPair {
  dogru: number;
  yanlis: number;
}

export interface SubjectScores {
  turkce: TestPair; // max 40
  matematik: TestPair; // max 40
  sosyal: TestPair; // max 20
  fen: TestPair; // max 20
}

export interface MockExam {
  id: string;
  title: string;
  publisher: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  scores: SubjectScores;
  weakTopics: string[];
  note?: string;
}

export interface StudyTask {
  id: string;
  day: DayOfWeek;
  timeSlot: string;
  subject: SubjectKey;
  topic: string;
  resource: string;
  targetQuestions: number;
  solvedQuestions: number;
  durationMinutes: number;
  completed: boolean;
}

export interface TopicProgress {
  id: string;
  subject: CurriculumSubject;
  title: string;
  importance: 'Yüksek Önem' | 'Orta' | 'Temel';
  status: TopicStatus;
  solvedCount: number;
  confidence: 1 | 2 | 3 | 4 | 5;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  questionsBySubject: Partial<Record<SubjectKey, number>>;
  studyMinutes: number;
}

export interface FytRecord {
  id: string;
  date: string;
  mekik: number;
  sinav: number;
  kosuSeconds: number;
}

export interface PersonalNote {
  id: string;
  date: string;
  text: string;
  tag: 'Hedef' | 'Analiz' | 'Hatırlatma' | 'Başarı';
}

export interface UserProfile {
  id: string;
  examTrack?: ExamTrack;
  fullName: string;
  email: string;
  passwordHash: string;
  avatarInitials: string;
  city: string;
  gender: Gender;
  targetSchoolId: string;
  targetExamDate: string;
  weeklyQuestionGoal: number;
  createdAt: string;
  isDemo?: boolean;
  isAdmin?: boolean;
  subscription: SubscriptionInfo | null;
  exams: MockExam[];
  tasks: StudyTask[];
  topics: TopicProgress[];
  dailyLogs: DailyLog[];
  fytRecords: FytRecord[];
  interviewChecklist: Record<string, boolean>;
  personalNotes: PersonalNote[];
}

export interface SmartAlert {
  id: string;
  severity: 'danger' | 'warning' | 'success' | 'info';
  title: string;
  description: string;
  actionLabel?: string;
  targetTab?: NavTab;
}

export type NavTab =
  | 'dashboard'
  | 'exams'
  | 'targets'
  | 'schedule'
  | 'topics'
  | 'fyt'
  | 'practice'
  | 'pricing'
  | 'profile'
  | 'admin';

export interface PracticeQuestion {
  id: string;
  subject: 'Türkçe' | 'Matematik' | 'Sosyal' | 'Fen';
  topic: string;
  difficulty: 'Temel' | 'Orta' | 'MSÜ Provası';
  stem: string;
  figureSvg?: string;
  options: [string, string, string, string, string];
  correctIndex: number;
  explanation: string;
}
