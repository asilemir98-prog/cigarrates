export interface MilestoneDef {
  code: string;
  title: string;
  detail: string;
  titleTr: string;
  detailTr: string;
}

export const MILESTONES: MilestoneDef[] = [
  { code: 'first_day', title: 'Day One', detail: 'You started tracking — the first real step.', titleTr: 'İlk Gün', detailTr: 'Takibe başladın, ilk gerçek adım.' },
  { code: 'first_10_avoided', title: 'First 10 Avoided', detail: '10 cigarettes never smoked.', titleTr: 'İlk 10', detailTr: '10 sigara içilmedi.' },
  { code: 'first_50_avoided', title: 'First 50 Avoided', detail: '50 cigarettes never smoked.', titleTr: 'İlk 50', detailTr: '50 sigara içilmedi.' },
  { code: 'first_200_avoided', title: 'First 200 Avoided', detail: '200 cigarettes never smoked.', titleTr: 'İlk 200', detailTr: '200 sigara içilmedi.' },
  { code: 'seven_day_decline', title: '7-Day Steady Decline', detail: 'A full week of gently falling intake.', titleTr: '7 Gün İstikrar', detailTr: 'Bir hafta boyunca hedefin içinde kaldın.' },
  { code: 'under_half', title: 'Halfway There', detail: 'Daily intake below half your baseline.', titleTr: 'Yarı Yol', detailTr: 'Günlük hedefin başlangıcın yarısının altında.' },
  { code: 'money_100', title: 'Century Saver', detail: 'First 100 in currency kept.', titleTr: 'Yüzlük Birikim', detailTr: 'İlk 100 birimlik para cebinde kaldı.' },
  { code: 'zero_day', title: 'Zero Day', detail: 'Your first smoke-free day.', titleTr: 'Sıfır Gün', detailTr: 'Dumansız ilk günün.' },
];
