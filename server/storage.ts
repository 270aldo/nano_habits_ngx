import { promises as fs } from 'fs';
import path from 'path';
import { LeadCapture, Result } from './schemas';
import { getSupabaseClient, isSupabaseEnabled } from './supabaseClient';

const dataDir = path.join(process.cwd(), 'server', 'data');
const leadsFile = path.join(dataDir, 'leads.json');
const resultsFile = path.join(dataDir, 'results.json');

async function ensureDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (e) {
    return fallback;
  }
}

async function writeJson<T>(file: string, data: T) {
  await ensureDir();
  await fs.writeFile(file, JSON.stringify(data, null, 2), 'utf-8');
}

// Leads
export async function storeLead(lead: LeadCapture & { id: string; createdAt: string }) {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { error } = await supabase!.from('leads').upsert({
      id: lead.id,
      email: lead.email,
      user_data: lead.userData ?? null,
      bio_analysis: lead.bioAnalysis ?? null,
      created_at: lead.createdAt
    });
    if (error) throw error;
    return;
  }

  const leads = await readJson<typeof lead[]>(leadsFile, []);
  leads.push(lead);
  await writeJson(leadsFile, leads);
}

export async function findLeadByEmail(email: string) {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase!.from('leads').select('*').eq('email', email).limit(1).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data || null;
  }

  const leads = await readJson<any[]>(leadsFile, []);
  return leads.find(l => l.email === email) || null;
}

export async function leadStats() {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { count: total } = await supabase!.from('leads').select('*', { count: 'exact', head: true });
    const today = new Date().toISOString().split('T')[0];
    const { count: todayCount } = await supabase!.from('leads').select('*', { count: 'exact', head: true }).gte('created_at', `${today}T00:00:00Z`).lte('created_at', `${today}T23:59:59Z`);
    return { total: total || 0, today: todayCount || 0 };
  }

  const leads = await readJson<any[]>(leadsFile, []);
  const today = new Date().toISOString().split('T')[0];
  return {
    total: leads.length,
    today: leads.filter(l => l.createdAt?.startsWith(today)).length
  };
}

// Results
export async function storeResult(result: Result) {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { error } = await supabase!.from('results').insert({
      id: result.id,
      email: result.email ?? null,
      user_data: result.userData,
      bio_analysis: result.bioAnalysis ?? null,
      bio_age_decay: result.bioAgeDecay,
      bio_age_optimized: result.bioAgeOptimized,
      image_decay: result.imageDecay ?? null,
      image_optimized: result.imageOptimized ?? null,
      share_count: result.shareCount ?? 0,
      created_at: result.createdAt
    });
    if (error) throw error;
    return;
  }

  const results = await readJson<Result[]>(resultsFile, []);
  results.push(result);
  await writeJson(resultsFile, results);
}

export async function getResultById(id: string): Promise<Result | null> {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase!.from('results').select('*').eq('id', id).limit(1).single();
    if (error && error.code !== 'PGRST116') throw error;
    if (!data) return null;
    return {
      id: data.id,
      email: data.email ?? undefined,
      userData: data.user_data,
      bioAnalysis: data.bio_analysis ?? undefined,
      bioAgeDecay: data.bio_age_decay,
      bioAgeOptimized: data.bio_age_optimized,
      imageDecay: data.image_decay ?? undefined,
      imageOptimized: data.image_optimized ?? undefined,
      shareCount: data.share_count ?? 0,
      createdAt: data.created_at
    } as Result;
  }

  const results = await readJson<Result[]>(resultsFile, []);
  return results.find(r => r.id === id) || null;
}

export async function incrementShareCount(id: string) {
  if (isSupabaseEnabled) {
    const supabase = getSupabaseClient();
    const { error } = await supabase!.rpc('increment_share_count', { rid: id });
    // If the rpc is not set, fall back to update
    if (error) {
      await supabase!.from('results').update({ share_count: (supabase as any).sql`share_count + 1` }).eq('id', id);
    }
    return;
  }

  const results = await readJson<Result[]>(resultsFile, []);
  const idx = results.findIndex(r => r.id === id);
  if (idx === -1) return;
  const current = results[idx];
  const next = { ...current, shareCount: (current.shareCount || 0) + 1 } as Result;
  results[idx] = next;
  await writeJson(resultsFile, results);
}
