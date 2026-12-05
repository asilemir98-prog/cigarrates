export interface GeneratedInsight {
  category: string;
  title: string;
  body: string;
}

/**
 * Science-backed micro-feedback for each cigarette avoided versus the previous
 * day. Values reference published pharmacokinetics/harm-reduction figures:
 * CO uptake ~10-15 mg per cigarette, nicotine ~1-1.5 mg absorbed per cigarette,
 * half-life ~2 h, and immediate hemodynamic/oxidative effects.
 */
export function generateReductionInsight(
  avoided: number,
  trigger: string | null,
  lang: 'tr' | 'en' = 'en',
): GeneratedInsight {
  if (lang === 'tr') return turkishInsight(avoided, trigger);
  const variants: Array<() => GeneratedInsight> = [
    () => ({
      category: 'oxygen',
      title: 'More oxygen reaching your heart',
      body:
        `Cutting ${avoided === 1 ? '1 cigarette' : `${avoided} cigarettes`} today kept roughly ` +
        `${10 * avoided}–${15 * avoided} mg of carbon monoxide out of your blood. CO binds ` +
        'hemoglobin ~200× more tightly than oxygen, so every mg you avoid frees oxygen ' +
        'carriers. Your carboxyhemoglobin falls measurably within hours, easing the strain ' +
        'on your heart and improving oxygen delivery to your muscles.',
    }),
    () => ({
      category: 'heart',
      title: 'Your heart just caught a break',
      body:
        'Each cigarette delivers a nicotine pulse that raises heart rate by 10–20 beats per ' +
        'minute and constricts blood vessels for 30–60 minutes. Skipping it lets your ' +
        'pulse and blood pressure settle back toward baseline, cutting acute workload on ' +
        'your cardiovascular system right now.',
    }),
    () => ({
      category: 'oxidative',
      title: 'Less oxidative stress on your arteries',
      body:
        'Cigarette smoke floods your bloodstream with free radicals that injure the thin ' +
        'endothelial lining of your arteries within minutes. Every cigarette you skip is ' +
        'roughly 10–20 minutes of vessel-lining insult your body does not have to repair ' +
        'today.',
    }),
    () => ({
      category: 'nicotine',
      title: 'Nicotine clears out faster',
      body:
        `Avoiding ${avoided === 1 ? 'one cigarette' : `${avoided} cigarettes`} removes about ` +
        `${avoided}–${1.5 * avoided} mg of nicotine from your intake. With a half-life of ` +
        'about 2 hours, your blood nicotine level drops toward baseline sooner tonight — ' +
        'which is exactly what makes tomorrow’s craving easier to ride out.',
    }),
    () => ({
      category: 'lungs',
      title: 'Your cilia get time to work',
      body:
        'Smoke temporarily paralyzes the cilia — the tiny brushes that sweep mucus and ' +
        'trapped particles out of your airways. Fewer cigarettes today means longer cilia ' +
        'recovery windows, so your lungs can start overnight self-cleaning instead of ' +
        'fighting fresh smoke.',
    }),
  ];

  if (trigger === 'coffee') {
    variants.push(() => ({
      category: 'psychology',
      title: 'You broke a learned association',
      body:
        'Coffee-and-cigarette is one of the strongest conditioned pairings smokers form. ' +
        'Skipping it today actively weakens that cue-link in your brain — the next coffee ' +
        'will genuinely trigger a weaker urge. That is habit reconsolidation, not willpower.',
    }));
  }
  if (trigger === 'stress') {
    variants.push(() => ({
      category: 'psychology',
      title: 'You disproved the stress myth',
      body:
        'Nicotine relieves stress only by ending the withdrawal it caused. Skipping this ' +
        'cigarette keeps your stress hormones from riding the spike-crash cycle, and proves ' +
        'to your brain that tension passes without a cigarette. That learning compounds.',
    }));
  }

  const pick = variants[Math.floor(Math.random() * variants.length)];
  return pick();
}

export const TIMELINE = [
  {
    labelTr: 'Nabız ve tansiyon normale döner',
    atTr: '20 dakika',
    label: 'Heart rate & blood pressure normalize',
    hours: 20 / 60,
    at: '20 minutes',
    detail: 'Heart rate and blood pressure drop toward non-smoking baseline.',
  },
  {
    labelTr: 'Kan oksijeni iyileşir',
    atTr: '8 saat',
    label: 'Blood oxygen (CO) improves',
    hours: 8,
    at: '8 hours',
    detail: 'Nicotine and carbon monoxide levels in blood halve; oxygen delivery recovers.',
  },
  {
    labelTr: 'Nikotin vücuttan atılır',
    atTr: '48 saat',
    label: 'Nicotine fully cleared',
    hours: 48,
    at: '48 hours',
    detail: 'Nicotine by-products leave your system; taste and smell sharpen.',
  },
  {
    labelTr: 'Nefes rahatlar, siliyalar yenilenir',
    atTr: '2–12 hafta',
    label: 'Breathing eases, cilia regrow',
    hours: 72 * 24,
    at: '2–12 weeks',
    detail: 'Airway cilia regenerate; lung function climbs and coughing shortens.',
  },
  {
    labelTr: 'Kalp hastalığı riski yarıya iner',
    atTr: '1 yıl',
    label: 'Heart disease risk halves',
    hours: 365 * 24,
    at: '1 year',
    detail: 'Risk of coronary heart disease is about half that of a smoker.',
  },
];

function turkishInsight(avoided: number, trigger: string | null): GeneratedInsight {
  const variants: GeneratedInsight[] = [
    { category: 'oxygen', title: 'Kalbine daha fazla oksijen', body: `Dünden ${avoided} sigara az içtin. Kanına daha az karbonmonoksit karışıyor ve oksijen taşınması kolaylaşıyor.` },
    { category: 'heart', title: 'Kalbin biraz dinlendi', body: 'Her sigara nabzı yükseltir ve damarları daraltır. İçmediğin her sigara kalbinin yükünü azaltır.' },
    { category: 'oxidative', title: 'Damarlarına daha az yük', body: 'Sigara dumanı damarların iç yüzeyine zarar verir. Daha az sigara, daha az hasar demek.' },
    { category: 'nicotine', title: 'Nikotin daha çabuk azalıyor', body: 'Nikotinin yarı ömrü yaklaşık 2 saattir. Daha az içtiğinde kanındaki düzey daha erken düşer.' },
    { category: 'lungs', title: 'Akciğerlerine zaman tanıdın', body: 'Duman, hava yollarını temizleyen siliyaları yavaşlatır. Daha az sigara onlara toparlanma fırsatı verir.' },
  ];
  if (trigger === 'coffee') variants.push({ category: 'psychology', title: 'Bir eşleşmeyi zayıflattın', body: 'Kahve ve sigara güçlü bir alışkanlık bağıdır. Her atladığında bu bağ biraz zayıflar.' });
  if (trigger === 'stress') variants.push({ category: 'psychology', title: 'Stres sigarasız da geçer', body: 'Nikotin sadece kendi yarattığı yoksunluğu bitirir. Gerginliğin sigarasız da geçtiğini öğreniyorsun.' });
  return variants[Math.floor(Math.random() * variants.length)];
}