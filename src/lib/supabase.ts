import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ExamTrack, PracticeQuestion, UserProfile } from '../types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const PROFILES_TABLE = 'msu_profiles';

export async function fetchCloudProfile(
  userId: string
): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from(PROFILES_TABLE)
    .select('profile')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data?.profile) {
    return null;
  }
  return data.profile as UserProfile;
}

export async function upsertCloudProfile(profile: UserProfile): Promise<void> {
  if (!supabase || profile.isDemo) return;
  const sanitizedProfile: UserProfile = {
    ...profile,
    passwordHash: '',
  };
  await supabase.from(PROFILES_TABLE).upsert(
    {
      id: profile.id,
      email: profile.email.toLowerCase(),
      profile: sanitizedProfile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
}

export async function deleteCloudProfile(userId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from(PROFILES_TABLE).delete().eq('id', userId);
}

export async function fetchCloudQuestions(
  track: ExamTrack,
  category: string,
  topicId: string | null,
  testNumber: number
): Promise<PracticeQuestion[] | null> {
  if (!supabase) return null;
  let query = supabase
    .from('questions')
    .select('id, subject, topic, difficulty, stem, figure_svg, options, correct_index, explanation')
    .eq('track', track)
    .eq('category', category)
    .eq('test_number', testNumber);

  if (topicId) {
    query = query.eq('topic_id', topicId);
  }

  const { data, error } = await query;
  if (error || !data || data.length === 0) {
    return null;
  }

  return data.map((row) => ({
    id: String(row.id),
    subject: row.subject as PracticeQuestion['subject'],
    topic: String(row.topic),
    difficulty: (row.difficulty as PracticeQuestion['difficulty']) || 'Orta',
    stem: String(row.stem),
    figureSvg: typeof row.figure_svg === 'string' && row.figure_svg.trim().startsWith('<svg')
      ? row.figure_svg
      : undefined,
    options: row.options as [string, string, string, string, string],
    correctIndex: Number(row.correct_index),
    explanation: String(row.explanation),
  }));
}

export async function fetchCloudAdminConfig<T>(key: string): Promise<T | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('admin_config')
    .select('value')
    .eq('key', key)
    .maybeSingle();
  if (error || !data?.value) return null;
  return data.value as T;
}

export async function upsertCloudAdminConfig(
  key: string,
  value: unknown
): Promise<void> {
  if (!supabase) return;
  await supabase.from('admin_config').upsert(
    { key, value, updated_at: new Date().toISOString() },
    { onConflict: 'key' }
  );
}

export async function insertCloudSupportRequest(req: {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('support_requests').insert({
    id: req.id,
    user_id: req.userId,
    user_name: req.userName,
    user_email: req.userEmail,
    subject: req.subject,
    message: req.message,
    status: req.status,
    created_at: req.createdAt,
  });
}

export async function fetchCloudSupportRequests(): Promise<
  Array<{
    id: string;
    userName: string;
    userEmail: string;
    subject: string;
    message: string;
    status: 'yeni' | 'inceleniyor' | 'cozuldu';
    createdAt: string;
  }> | null
> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('support_requests')
    .select('id, user_name, user_email, subject, message, status, created_at')
    .order('created_at', { ascending: false });
  if (error || !data) return null;
  return data.map((r) => ({
    id: String(r.id),
    userName: String(r.user_name),
    userEmail: String(r.user_email),
    subject: String(r.subject),
    message: String(r.message),
    status: r.status as 'yeni' | 'inceleniyor' | 'cozuldu',
    createdAt: String(r.created_at),
  }));
}

export async function syncCloudSupportRequestAction(
  action: 'update' | 'delete',
  id: string,
  status?: string
): Promise<void> {
  if (!supabase) return;
  if (action === 'delete') {
    await supabase.from('support_requests').delete().eq('id', id);
  } else if (status) {
    await supabase.from('support_requests').update({ status }).eq('id', id);
  }
}
