import { useLang, formatMoney } from '@/lib/i18n';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useEffect, useState } from 'react';
import {
  Cigarette,
  Check,
  Zap,
  Clock,
  Banknote,
  Droplets,
  Activity,
  ChevronRight,
} from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';
import { TRIGGER_LABELS, type Trigger } from '@/lib/types';
import { TIMELINE } from '@/lib/science';
import ImpactModal from '@/components/ImpactModal';

const QUICK_TRIGGERS: Trigger[] = ['stress', 'coffee', 'boredom', 'after_meal', 'social', 'habit'];

export default function HomeScreen() {
  const { L, lang } = useLang();
  const router = useRouter();
  const { dayStatus, profile, logCigarette, logs, loading, smokeFreeToday, confirmSmokeFreeDay } = useStore();
  const [triggerPickerOpen, setTriggerPickerOpen] = useState(false);

  useEffect(() => {
    if (!loading && profile && !profile.onboarding_complete) {
      router.replace('/onboarding');
    }
  }, [loading, profile, router]);

  const status = dayStatus;
  const overLimit = status.smoked >= status.target;
  const progress = Math.min(1, status.smoked / Math.max(1, status.baseline));

  const timeline = useMemo(() => TIMELINE, []);
  const lastLog = logs[logs.length - 1];
  // Son sigaradan bu yana gecen saat
  const hoursIn = lastLog ? (Date.now() - new Date(lastLog.smoked_at).getTime()) / 3600000 : 0;

  async function handleLog(trigger: Trigger | null) {
    setTriggerPickerOpen(false);
    await logCigarette(trigger);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>{L('Today', 'Bugün')}</Text>

      <View style={styles.ringCard}>
        <LinearGradient
          colors={[colors.surface, colors.bgAlt]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.ringCardInner}
        >
          <View style={styles.ringRow}>
            <View style={styles.ringWrap}>
              <RingProgress fraction={progress} over={overLimit} />
            </View>
            <View style={styles.ringMeta}>
              <Text style={styles.ringBig}>
                {status.smoked}
                <Text style={styles.ringOf}> / {status.target}</Text>
              </Text>
              <Text style={styles.ringLabel}>{L('cigarettes today', 'bugün içilen sigara')}</Text>
              <Text style={styles.ringSub}>
                {overLimit
                  ? L('Gentle re-pacing applied — tomorrow eases back down', 'Plan yumuşatıldı, yarından itibaren yeniden azalacak')
                  : status.remaining === 0
                    ? L('Right on target. That is a win.', 'Tam hedefte. Bu bir başarı.')
                    : L(`${status.remaining} left before your target`, `Hedefe kadar ${status.remaining} hakkın var`)}
              </Text>
            </View>
          </View>

          <Text style={styles.baselineNote}>
            {L(
              `Baseline was ${status.baseline}/day — you are down ${Math.max(0, status.baseline - status.target)} from where you started.`,
              `Başlangıçta günde ${status.baseline} idi, hedefin ${Math.max(0, status.baseline - status.target)} azaldı.`,
            )}
          </Text>

          <Pressable
            style={({ pressed }) => [styles.logButton, pressed && { opacity: 0.85 }]}
            onPress={() => setTriggerPickerOpen(true)}
          >
            <Cigarette size={20} color={colors.bg} />
            <Text style={styles.logButtonText}>{L('I smoked one', 'Bir tane içtim')}</Text>
          </Pressable>
          {status.smoked === 0 && (
            <Pressable style={styles.freeButton} onPress={confirmSmokeFreeDay} disabled={smokeFreeToday}>
              <Check size={18} color={colors.success} />
              <Text style={styles.freeText}>
                {smokeFreeToday
                  ? L('Smoke-free day saved', 'Dumansız gün kaydedildi')
                  : L("I haven't smoked today", 'Bugün hiç içmedim')}
              </Text>
            </Pressable>
          )}
          <Text style={styles.logHint}>{L('One tap. No judgment.', 'Tek dokunuş. Yargılama yok.')}</Text>
        </LinearGradient>
      </View>

      <View style={styles.statRow}>
        <StatCard
          icon={<Banknote size={16} color={colors.success} />}
          value={formatMoney(status.moneySaved, profile.currency)}
          label={L('money kept', 'cebinde kalan')}
        />
        <StatCard
          icon={<Droplets size={16} color={colors.primary} />}
          value={`${Math.round(status.tarAvoided)}`}
          label={L('mg tar avoided', 'mg katrandan kaçınıldı')}
        />
        <StatCard
          icon={<Clock size={16} color={colors.blue} />}
          value={`${Math.round(status.minutesGained / 60)} ${L('h', 'sa')}`}
          label={L('life gained (estimate)', 'kazanılan ömür (tahmini)')}
        />
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Activity size={18} color={colors.primary} />
          <Text style={styles.sectionTitle}>{L('Body recovery — right now', 'Vücut toparlanması: şu an')}</Text>
        </View>
        {timeline.slice(0, 3).map((t) => (
          <TimelineRow key={t.at} at={lang === 'tr' ? t.atTr : t.at} label={lang === 'tr' ? t.labelTr : t.label} reached={t.hours <= hoursIn} />
        ))}
        <Text style={styles.timelineHint}>{L('Your oxygen and heart-rate numbers have been recovering since your last cigarette.', 'Son sigarandan beri oksijen ve nabız değerlerin toparlanıyor.')}</Text>
      </View>

      <Pressable style={styles.sosCard} onPress={() => router.push('/(tabs)/sos')}>
        <View style={styles.sosLeft}>
          <Zap size={20} color={colors.warm} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.sosTitle}>{L('Craving SOS', 'İstek SOS')}</Text>
            <Text style={styles.sosSub}>{L('3-minute guided breathing, right when you need it', 'İhtiyaç duyduğun anda 3 dakikalık nefes egzersizi')}</Text>
          </View>
        </View>
        <ChevronRight size={18} color={colors.faint} />
      </Pressable>

      {triggerPickerOpen && (
        <TriggerPicker
          onPick={(t) => void handleLog(t)}
          onSkip={() => void handleLog(null)}
          onClose={() => setTriggerPickerOpen(false)}
        />
      )}

      <ImpactModal />
    </ScrollView>
  );
}

function RingProgress({ fraction, over }: { fraction: number; over: boolean }) {
  const { L } = useLang();
  const size = 120;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = Math.min(1, fraction) * c;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: colors.surfaceAlt,
          position: 'absolute',
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: over ? colors.warning : colors.primary,
          borderTopColor: 'transparent',
          borderLeftColor: 'transparent',
          transform: [{ rotate: `${fraction * 360 - 90}deg` }],
          position: 'absolute',
          opacity: fraction > 0.02 ? 1 : 0,
        }}
      />
      <Text style={{ color: colors.text, fontSize: fontSizes.lg, fontWeight: '700' }}>
        {Math.round(fraction * 100)}%
      </Text>
      <Text style={{ color: colors.faint, fontSize: fontSizes.xs }}>{L('of baseline', 'başlangıca göre')}</Text>
    </View>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={styles.statCard}>
      {icon}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TimelineRow({ at, label, reached }: { at: string; label: string; reached: boolean }) {
  return (
    <View style={styles.timelineRow}>
      <View style={[styles.timelineDot, reached && { backgroundColor: colors.success }]}>
        {reached && <Check size={10} color={colors.bg} />}
      </View>
      <Text style={[styles.timelineLabel, reached && { color: colors.text }]}>
        {label} · {at}
      </Text>
    </View>
  );
}

function TriggerPicker({
  onPick,
  onSkip,
  onClose,
}: {
  onPick: (t: Trigger) => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const { L, lang } = useLang();
  return (
    <View style={styles.pickerOverlay}>
      <View style={styles.pickerCard}>
        <Text style={styles.pickerTitle}>{L('What set it off?', 'Ne tetikledi?')}</Text>
        <Text style={styles.pickerSub}>{L('Knowing your triggers makes cravings easier to outsmart.', 'Tetikleyicilerini bilmek isteklerle başa çıkmayı kolaylaştırır.')}</Text>
        <View style={styles.triggerGrid}>
          {QUICK_TRIGGERS.map((t) => (
            <Pressable key={t} style={styles.triggerChip} onPress={() => onPick(t)}>
              <Text style={styles.triggerText}>{TRIGGER_LABELS[lang][t]}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>{L('Log without a trigger', 'Tetikleyici seçmeden kaydet')}</Text>
        </Pressable>
        <Pressable onPress={onClose} style={styles.cancelButton}>
          <Text style={styles.cancelText}>{L('Cancel', 'Vazgeç')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  greeting: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '700' },
  ringCard: { borderRadius: radius.lg, overflow: 'hidden' },
  ringCardInner: { padding: spacing.xl, borderRadius: radius.lg },
  ringRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  ringWrap: { alignItems: 'center' },
  ringMeta: { flex: 1 },
  ringBig: { color: colors.text, fontSize: 34, fontWeight: '800' },
  ringOf: { color: colors.faint, fontSize: 22, fontWeight: '500' },
  ringLabel: { color: colors.muted, fontSize: fontSizes.sm, marginTop: 2 },
  ringSub: { color: colors.primary, fontSize: fontSizes.sm, marginTop: spacing.sm, lineHeight: 20 },
  baselineNote: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    marginTop: spacing.lg,
    lineHeight: 18,
  },
  logButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  freeButton: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.success,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  freeText: { color: colors.success, fontWeight: '700', fontSize: fontSizes.sm },
  logButtonText: { color: colors.bg, fontWeight: '700', fontSize: fontSizes.md },
  logHint: { color: colors.faint, fontSize: fontSizes.xs, textAlign: 'center', marginTop: spacing.sm },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'flex-start',
    gap: 4,
  },
  statValue: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '700' },
  statLabel: { color: colors.faint, fontSize: 11 },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: fontSizes.md, fontWeight: '600' },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs },
  timelineDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineLabel: { color: colors.muted, fontSize: fontSizes.sm, flex: 1 },
  timelineHint: { color: colors.faint, fontSize: fontSizes.xs, lineHeight: 18, marginTop: spacing.xs },
  sosCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
  },
  sosLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1, marginRight: spacing.sm },
  sosTitle: { color: colors.warm, fontWeight: '700', fontSize: fontSizes.md },
  sosSub: { color: colors.muted, fontSize: fontSizes.xs, marginTop: 2 },
  pickerOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(5, 10, 18, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  pickerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '100%',
  },
  pickerTitle: { color: colors.text, fontSize: fontSizes.lg, fontWeight: '700' },
  pickerSub: { color: colors.muted, fontSize: fontSizes.sm, marginTop: spacing.xs, lineHeight: 20 },
  triggerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.lg },
  triggerChip: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  triggerText: { color: colors.text, fontSize: fontSizes.sm },
  skipButton: { marginTop: spacing.lg, alignItems: 'center' },
  skipText: { color: colors.primary, fontSize: fontSizes.sm },
  cancelButton: { marginTop: spacing.sm, alignItems: 'center' },
  cancelText: { color: colors.faint, fontSize: fontSizes.sm },
});