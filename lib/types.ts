export type Trigger =
  | 'stress'
  | 'coffee'
  | 'boredom'
  | 'social'
  | 'after_meal'
  | 'habit'
  | 'other';

export const TRIGGER_LABELS: Record<'en' | 'tr', Record<Trigger, string>> = {
  en: {
    stress: 'Stress',
    coffee: 'Coffee',
    boredom: 'Boredom',
    social: 'Social',
    after_meal: 'After a meal',
    habit: 'Habit / autopilot',
    other: 'Something else',
  },
  tr: {
    stress: 'Stres',
    coffee: 'Kahve',
    boredom: 'Can sıkıntısı',
    social: 'Sosyal ortam',
    after_meal: 'Yemek sonrası',
    habit: 'Alışkanlık',
    other: 'Başka bir şey',
  },
};

export interface Profile {
  baseline_per_day: number;
  pack_price: number;
  currency: string;
  wake_hour: number;
  weekly_reduction: number;
  onboarding_complete: boolean;
  start_date: string;
}

export interface CigaretteLog {
  id: string;
  smoked_at: string;
  trigger: Trigger | null;
}

export interface DailyTarget {
  date: string;
  target: number;
  actual: number;
}

export interface Insight {
  id: string;
  created_at: string;
  cigarettes_avoided: number;
  category: string;
  title: string;
  body: string;
}

export interface Milestone {
  code: string;
  earned_at: string;
}