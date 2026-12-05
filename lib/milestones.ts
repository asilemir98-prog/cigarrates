export interface MilestoneDef {
  code: string;
  title: string;
  detail: string;
}

export const MILESTONES: MilestoneDef[] = [
  { code: 'first_day', title: 'Day One', detail: 'You started tracking — the first real step.' },
  { code: 'first_10_avoided', title: 'First 10 Avoided', detail: '10 cigarettes never smoked.' },
  { code: 'first_50_avoided', title: 'First 50 Avoided', detail: '50 cigarettes never smoked.' },
  { code: 'first_200_avoided', title: 'First 200 Avoided', detail: '200 cigarettes never smoked.' },
  { code: 'seven_day_decline', title: '7-Day Steady Decline', detail: 'A full week of gently falling intake.' },
  { code: 'under_half', title: 'Halfway There', detail: 'Daily intake below half your baseline.' },
  { code: 'money_100', title: 'Century Saver', detail: 'First 100 in currency kept.' },
  { code: 'zero_day', title: 'Zero Day', detail: 'Your first smoke-free day.' },
];
