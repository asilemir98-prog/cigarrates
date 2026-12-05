import { useLang } from '@/lib/i18n';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, trySelect, tryWrite } from './database';
import { targetForDate, recalibrateWeek, todayKey, dateKey, parseKey } from './taper';
import { generateReductionInsight, type GeneratedInsight } from './science';
import type { Profile, CigaretteLog, Insight, Milestone, Trigger } from './types';

export interface DayStatus {
  todayKey: string;
  target: number;
  smoked: number;
  remaining: number | null;
  baseline: number;
  totalAvoided: number;
  yesterdaySmoked: number;
  weekActual: number[];
  weekTargets: number[];
  weekDecline: boolean;
  moneySaved: number;
  tarAvoided: number;
  nicotineAvoided: number;
  minutesGained: number;
}

interface Store {
  loading: boolean;
  profile: Profile;
  logs: CigaretteLog[];
  insights: Insight[];
  milestones: Milestone[];
  lastInsight: (GeneratedInsight & { avoided: number }) | null;
  overrides: Record<string, number>;
  dayStatus: DayStatus;
  saveProfile: (patch: Partial<Profile>) => Promise<void>;
  logCigarette: (trigger: Trigger | null) => Promise<void>;
  dismissInsight: () => void;
}

const StoreContext = createContext<Store | null>(null);

const DEFAULT_PROFILE: Profile = {
  baseline_per_day: 10,
  pack_price: 8,
  currency: 'TRY',
  wake_hour: 7,
  weekly_reduction: 10,
  onboarding_complete: false,
  start_date: todayKey(),
};

async function localGet<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(`quitsmooth:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function localSet(key: string, value: unknown) {
  AsyncStorage.setItem(`quitsmooth:${key}`, JSON.stringify(value)).catch(() => {
    // kayit basarisiz olursa veri bu oturum boyunca bellekte kalir
  });
}

function countsByDay(logs: CigaretteLog[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const log of logs) {
    const k = dateKey(new Date(log.smoked_at));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}

function computeStatus(profile: Profile, overrides: Record<string, number>, logs: CigaretteLog[]): DayStatus {
  const counts = countsByDay(logs);
  const today = todayKey();
  const target = targetForDate(profile, overrides, today);
  const smoked = counts.get(today) ?? 0;

  const weekActual: number[] = [];
  const weekTargets: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    weekActual.push(counts.get(k) ?? 0);
    const t = targetForDate(profile, overrides, k);
    weekTargets.push(t);
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKeyStr = dateKey(yesterday);

  let totalAvoided = 0;
  const startIdx = Math.max(0, Math.round(
    (parseKey(today).getTime() - parseKey(profile.start_date).getTime()) / 86400000,
  ));
  for (let i = 0; i < startIdx; i++) {
    const d = parseKey(profile.start_date);
    d.setDate(d.getDate() + i);
    const k = dateKey(d);
    const t = targetForDate(profile, overrides, k);
    totalAvoided += Math.max(0, t - (counts.get(k) ?? 0));
  }

  // Son 7 tamamlanmis gunun hepsi hedef icinde olmali (bugun sayilmaz)
  let weekDecline = startIdx >= 7;
  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    if ((counts.get(k) ?? 0) > targetForDate(profile, overrides, k)) weekDecline = false;
  }

  const tarAvoided = totalAvoided * 10;
  const nicotineAvoided = totalAvoided * 1.2;
  const moneySaved = (totalAvoided / 20) * profile.pack_price;
  const minutesGained = totalAvoided * 11;

  return {
    todayKey: today,
    target,
    smoked,
    remaining: Math.max(0, target - smoked),
    baseline: profile.baseline_per_day,
    totalAvoided,
    yesterdaySmoked: counts.get(yesterdayKeyStr) ?? 0,
    weekActual,
    weekTargets,
    moneySaved,
    tarAvoided,
    nicotineAvoided,
    minutesGained,
    weekDecline,
  };
}

function evalMilestones(status: DayStatus, hadLogsToday: boolean, smokedNow: number): string[] {
  const codes: string[] = [];
  if (hadLogsToday) codes.push('first_day');
  if (status.totalAvoided >= 10) codes.push('first_10_avoided');
  if (status.totalAvoided >= 50) codes.push('first_50_avoided');
  if (status.totalAvoided >= 200) codes.push('first_200_avoided');
  if (status.weekDecline) codes.push('seven_day_decline');
  if (status.baseline > 0 && status.target < status.baseline / 2) codes.push('under_half');
  if (status.moneySaved >= 100) codes.push('money_100');
  if (smokedNow === 0 && hadLogsToday) codes.push('zero_day');
  return codes;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { lang } = useLang();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [logs, setLogs] = useState<CigaretteLog[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [overrides, setOverrides] = useState<Record<string, number>>({});
  const [lastInsight, setLastInsight] = useState<(GeneratedInsight & { avoided: number }) | null>(null);

  useEffect(() => {
    (async () => {
      const savedProfile = await localGet<Profile>('profile');
      const savedLogs = await localGet<CigaretteLog[]>('logs');
      const savedInsights = await localGet<Insight[]>('insights');
      const savedMilestones = await localGet<Milestone[]>('milestones');
      const savedOverrides = await localGet<Record<string, number>>('overrides');

      if (savedProfile) setProfile({ ...DEFAULT_PROFILE, ...savedProfile });
      if (savedLogs) setLogs(savedLogs);
      if (savedInsights) setInsights(savedInsights);
      if (savedMilestones) setMilestones(savedMilestones);
      if (savedOverrides) setOverrides(savedOverrides);

      if (supabase) {
        const p = await trySelect<Profile>((c) => c.from('profile').select('*').limit(1));
        if (p.data && p.data.length > 0) {
          setProfile({ ...DEFAULT_PROFILE, ...p.data[0] });
          localSet('profile', p.data[0]);
        }
        const l = await trySelect<CigaretteLog>((c) =>
          c.from('cigarette_logs').select('*').order('smoked_at', { ascending: true }),
        );
        if (!l.failed && l.data) {
          setLogs(l.data);
          localSet('logs', l.data);
        }
        const i = await trySelect<Insight>((c) =>
          c.from('insights').select('*').order('created_at', { ascending: false }).limit(50),
        );
        if (!i.failed && i.data) {
          setInsights(i.data);
          localSet('insights', i.data);
        }
        const m = await trySelect<Milestone>((c) => c.from('milestones').select('*'));
        if (!m.failed && m.data) {
          setMilestones(m.data);
          localSet('milestones', m.data);
        }
      }
      setLoading(false);
    })();
  }, []);

  const status = useMemo(
    () => computeStatus(profile, overrides, logs),
    [profile, overrides, logs],
  );

  const effectiveProfile = profile;

  async function saveProfile(patch: Partial<Profile>) {
    const next: Profile = { ...effectiveProfile, ...patch };
    setProfile(next);
    localSet('profile', next);
    if (supabase) {
      void tryWrite((c) => c.from('profile').upsert({ ...next, id: true }));
    }
  }

  async function logCigarette(trigger: Trigger | null) {
    const log: CigaretteLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      smoked_at: new Date().toISOString(),
      trigger,
    };
    const nextLogs = [...logs, log];
    setLogs(nextLogs);
    localSet('logs', nextLogs);
    if (supabase) {
      void tryWrite((c) => c.from('cigarette_logs').insert({ trigger }));
    }

    let nextStatus = computeStatus(effectiveProfile, overrides, nextLogs);
    // Hedef asildiysa plani guncel sayiyla yeniden hesapla
    if (nextStatus.smoked > nextStatus.target) {
      const nextOverrides = recalibrateWeek(effectiveProfile, overrides, todayKey(), nextStatus.smoked);
      setOverrides(nextOverrides);
      localSet('overrides', nextOverrides);
      nextStatus = computeStatus(effectiveProfile, nextOverrides, nextLogs);
    }
    const avoidedVsYesterday = nextStatus.yesterdaySmoked - nextStatus.smoked;
    if (nextStatus.yesterdaySmoked > 0 && avoidedVsYesterday > 0) {
      const gen = generateReductionInsight(avoidedVsYesterday, trigger, lang);
      const insight: Insight = {
        id: log.id,
        created_at: log.smoked_at,
        cigarettes_avoided: avoidedVsYesterday,
        category: gen.category,
        title: gen.title,
        body: gen.body,
      };
      setLastInsight({ ...gen, avoided: avoidedVsYesterday });
      const nextInsights = [insight, ...insights].slice(0, 50);
      setInsights(nextInsights);
      localSet('insights', nextInsights);
      if (supabase) {
        void tryWrite((c) => c.from('insights').insert({
          cigarettes_avoided: avoidedVsYesterday,
          category: gen.category,
          title: gen.title,
          body: gen.body,
        }));
      }
    }

    const codes = evalMilestones(nextStatus, true, nextStatus.smoked);
    const earned = new Set(milestones.map((m) => m.code));
    const newly = codes
      .filter((c) => !earned.has(c))
      .map((code) => ({ code, earned_at: new Date().toISOString() }));
    if (newly.length > 0) {
      const merged = [...milestones, ...newly];
      setMilestones(merged);
      localSet('milestones', merged);
      if (supabase) {
        void tryWrite((c) => c.from('milestones').upsert(newly.map((n) => ({ code: n.code }))));
      }
    }
  }

  function dismissInsight() {
    setLastInsight(null);
  }

  const value: Store = {
    loading,
    profile: effectiveProfile,
    logs,
    insights,
    milestones,
    lastInsight,
    overrides,
    dayStatus: status,
    saveProfile,
    logCigarette,
    dismissInsight,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}