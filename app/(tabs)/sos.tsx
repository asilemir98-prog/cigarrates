import { useLang } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, RotateCcw, Sparkles, Check } from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';
import { TRIGGER_LABELS, type Trigger } from '@/lib/types';

const PHASES = [
  { name: 'Breathe in', seconds: 4, scale: 1.5, hint: 'through your nose', nameTr: 'Nefes al', hintTr: 'burnundan' },
  { name: 'Hold', seconds: 4, scale: 1.5, hint: 'gently', nameTr: 'Tut', hintTr: 'nazikçe' },
  { name: 'Breathe out', seconds: 6, scale: 0.9, hint: 'slow, through your mouth', nameTr: 'Nefes ver', hintTr: 'yavaşça, ağzından' },
  { name: 'Hold', seconds: 2, scale: 0.9, hint: 'stay soft', nameTr: 'Tut', hintTr: 'rahat kal' },
];

const REFAMES_BY_TRIGGER: Record<string, [string, string][]> = {
  stress: [
    ['Nicotine never removed stress — it only ended the withdrawal it created. This urge is your body recalibrating, and it peaks within minutes.', 'Nikotin stresi gidermez, sadece kendi yarattığı yoksunluğu bitirir. Bu istek vücudunun yeniden dengelenmesi ve dakikalar içinde zirve yapıp geçer.'],
    ['Name the feeling. "I am tense" beats "I need a cigarette." The tension passes either way; only one of those builds proof.', 'Duygunun adını koy. "Gerginim" demek "Sigara lazım" demekten iyidir. Gerginlik iki durumda da geçer.'],
  ],
  coffee: [
    ['You are unlearning a pairing, not losing a pleasure. The coffee is still there — the urge attached to it fades a little more each time.', 'Bir keyfi kaybetmiyorsun, bir eşleşmeyi unutuyorsun. Kahve hâlâ burada, ona bağlı istek her seferinde biraz azalır.'],
  ],
  boredom: [
    ['Boredom asks for stimulation, not smoke. Sixty seconds of anything — a walk, a song, this breath — is enough for the wave to pass.', 'Can sıkıntısı duman değil hareket ister. Bir yürüyüş, bir şarkı ya da bu nefes dalganın geçmesine yeter.'],
  ],
  after_meal: [
    ['The after-dinner cigarette is a habit loop, not hunger. Brush your teeth early tonight — it blanks the cue completely.', 'Yemek sonrası sigarası açlık değil alışkanlık döngüsüdür. Bu akşam dişlerini erken fırçala.'],
  ],
  social: [
    ['You can stand in the conversation without stepping outside. Nobody is counting your cigarettes; the craving is the only one watching.', 'Dışarı çıkmadan da sohbetin içinde kalabilirsin.'],
  ],
  habit: [
    ['Autopilot cravings are the weakest ones. They arrive on schedule and leave on schedule — usually within three minutes.', 'Otomatik istekler en zayıf olanlardır. Genelde birkaç dakikada geçer.'],
  ],
  other: [
    ['Cravings rise like a wave and break on their own, usually inside three minutes. You only have to surf it, not fight it.', 'İstek bir dalga gibi yükselir ve kendiliğinden kırılır. Onunla savaşman gerekmez, üstünde kalman yeter.'],
  ],
};

export default function SosScreen() {
  const { L, lang } = useLang();
  const { logs, logCigarette } = useStore();
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [done, setDone] = useState(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    tick.current = setInterval(() => setElapsed((e) => e + 0.1), 100);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [running]);

  const phase = PHASES[phaseIdx];
  const phaseFrac = elapsed / phase.seconds;

  useEffect(() => {
    if (!running) return;
    if (phaseFrac >= 1) {
      const next = (phaseIdx + 1) % PHASES.length;
      setElapsed(0);
      setPhaseIdx(next);
      if (next === 0) {
        const c = cycles + 1;
        setCycles(c);
        if (c >= 6) {
          setRunning(false);
          setDone(true);
        }
      }
    }
  }, [phaseFrac, phaseIdx, cycles, running]);

  function start() {
    setRunning(true);
    setDone(false);
    setPhaseIdx(0);
    setElapsed(0);
    setCycles(0);
  }

  function stop() {
    setRunning(false);
  }

  // Son secilen tetikleyiciye ait tavsiyeler
  const lastTrigger = [...logs].reverse().find((l) => l.trigger)?.trigger ?? 'other';
  const reframes = [
    ...REFAMES_BY_TRIGGER[lastTrigger],
    ...(lastTrigger === 'other' ? REFAMES_BY_TRIGGER.stress : REFAMES_BY_TRIGGER.other),
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{L('Craving SOS', 'İstek SOS')}</Text>
      <Text style={styles.subtitle}>{L('A craving peaks and fades in about three minutes. Breathe through it — this guides you.', 'İstek yaklaşık üç dakikada yükselip söner. Nefes al, sana eşlik edeceğiz.')}</Text>

      <View style={styles.breathCard}>
        <LinearGradient
          colors={[colors.surface, colors.bgAlt]}
          style={styles.breathCardInner}
        >
          <View style={styles.circleStage}>
            <View
              style={[
                styles.circle,
                {
                  transform: [{ scale: running ? phase.scale : 1 }],
                  opacity: running ? 0.9 : 0.4,
                },
              ]}
            />
            <View style={styles.circleCenter}>
              {done ? (
                <Check size={40} color={colors.success} />
              ) : running ? (
                <>
                  <Text style={styles.phaseName}>{L(phase.name, phase.nameTr)}</Text>
                  <Text style={styles.phaseHint}>{L(phase.hint, phase.hintTr)}</Text>
                </>
              ) : (
                <Play size={32} color={colors.primary} />
              )}
            </View>
          </View>
          <Text style={styles.cycleText}>
            {done ? L('Three minutes complete. The wave has passed.', 'Üç dakika tamam. Dalga geçti.') : running ? L(`Breath cycle ${cycles + 1} of 6`, `Nefes turu ${cycles + 1} / 6`) : L('Box breathing, 6 cycles, about 3 minutes', 'Kutu nefesi, 6 tur')}
          </Text>
          <Pressable
            style={[styles.actionButton, done && { backgroundColor: colors.success }]}
            onPress={done ? start : running ? stop : start}
          >
            <Text style={styles.actionText}>
              {done ? L('Again', 'Tekrar') : running ? L('Pause', 'Durdur') : L('Start breathing', 'Nefese başla')}
            </Text>
            {done ? null : running ? (
              <RotateCcw size={16} color={colors.bg} />
            ) : (
              <Play size={16} color={colors.bg} />
            )}
          </Pressable>
        </LinearGradient>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Sparkles size={18} color={colors.warm} />
          <Text style={styles.sectionTitle}>{L('Reframe for right now', 'Şu an için farklı bir bakış')}</Text>
        </View>
        {reframes.slice(0, 2).map((r, i) => (
          <Text key={i} style={styles.reframeText}>
            {L(r[0], r[1])}
          </Text>
        ))}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>{L('Slipped anyway?', 'Yine de içtin mi?')}</Text>
        <Text style={styles.reframeText}>{L('Logging it is data, not failure. The plan adapts — that is what it is for.', 'Kaydetmek başarısızlık değil, bilgidir. Plan buna uyum sağlar.')}</Text>
        <View style={styles.triggerRow}>
          {(['stress', 'boredom', 'social'] as Trigger[]).map((t) => (
            <Pressable key={t} style={styles.chip} onPress={() => void logCigarette(t)}>
              <Text style={styles.chipText}>{TRIGGER_LABELS[lang][t]}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  title: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 20, marginTop: -spacing.sm },
  breathCard: { borderRadius: radius.lg, overflow: 'hidden' },
  breathCardInner: { padding: spacing.xl, alignItems: 'center' },
  circleStage: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  circle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.ring,
  },
  circleCenter: { alignItems: 'center' },
  phaseName: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '700' },
  phaseHint: { color: colors.muted, fontSize: fontSizes.xs, marginTop: 2 },
  cycleText: { color: colors.muted, fontSize: fontSizes.sm, marginTop: spacing.lg },
  actionButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: { color: colors.bg, fontWeight: '700' },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: fontSizes.md, fontWeight: '600' },
  reframeText: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 21 },
  triggerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  chip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { color: colors.text, fontSize: fontSizes.sm },
});