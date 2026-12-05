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
  const router = useRouter();
  const { dayStatus, profile, logCigarette, runRecalibration, loading } = useStore();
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
  const hoursIn = 6; // visual position of "now" on the recovery timeline preview

  async function handleLog(trigger: Trigger | null) {
    setTriggerPickerOpen(false);
    await logCigarette(trigger);
    if (status.smoked + 1 > status.target) {
      await runRecalibration();
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.greeting}>Today</Text>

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
              <Text style={styles.ringLabel}>cigarettes today</Text>
              <Text style={styles.ringSub}>
                {overLimit
                  ? 'Gentle re-pacing applied — tomorrow eases back down'
                  : status.remaining === 0
                    ? 'Right on target. That is a win.'
                    : `${status.remaining} left before your target`}
              </Text>
            </View>
          </View>

          <Text style={styles.baselineNote}>
            Baseline was {status.baseline}/day — you are down{' '}
            {Math.max(0, status.baseline - status.target)} from where you started.
          </Text>

          <Pressable
            style={({ pressed }) => [styles.logButton, pressed && { opacity: 0.85 }]}
            onPress={() => setTriggerPickerOpen(true)}
          >
            <Cigarette size={20} color={colors.bg} />
            <Text style={styles.logButtonText}>I smoked one</Text>
          </Pressable>
          <Text style={styles.logHint}>One tap. No judgment.</Text>
        </LinearGradient>
      </View>

      <View style={styles.statRow}>
        <StatCard
          icon={<Banknote size={16} color={colors.success} />}
          value={`${profile.currency === 'USD' ? '$' : ''}${status.moneySaved.toFixed(2)}`}
          label="money kept"
        />
        <StatCard
          icon={<Droplets size={16} color={colors.primary} />}
          value={`${Math.round(status.tarAvoided)}`}
          label="mg tar avoided"
        />
        <StatCard
          icon={<Clock size={16} color={colors.blue} />}
          value={`${Math.round(status.minutesGained / 60)} h`}
          label="life expectancy gained"
        />
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Activity size={18} color={colors.primary} />
          <Text style={styles.sectionTitle}>Body recovery — right now</Text>
        </View>
        {timeline.slice(0, 3).map((t) => (
          <TimelineRow key={t.at} at={t.at} label={t.label} reached={t.hours <= hoursIn} />
        ))}
        <Text style={styles.timelineHint}>
          Your oxygen and heart-rate numbers have been recovering since your last cigarette.
        </Text>
      </View>

      <Pressable style={styles.sosCard} onPress={() => router.push('/(tabs)/sos')}>
        <View style={styles.sosLeft}>
          <Zap size={20} color={colors.warm} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.sosTitle}>Craving SOS</Text>
            <Text style={styles.sosSub}>3-minute guided breathing, right when you need it</Text>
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
      <Text style={{ color: colors.faint, fontSize: fontSizes.xs }}>of day used</Text>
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
  return (
    <View style={styles.pickerOverlay}>
      <View style={styles.pickerCard}>
        <Text style={styles.pickerTitle}>What set it off?</Text>
        <Text style={styles.pickerSub}>Knowing your triggers makes cravings easier to outsmart.</Text>
        <View style={styles.triggerGrid}>
          {QUICK_TRIGGERS.map((t) => (
            <Pressable key={t} style={styles.triggerChip} onPress={() => onPick(t)}>
              <Text style={styles.triggerText}>{TRIGGER_LABELS[t]}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>Log without a trigger</Text>
        </Pressable>
        <Pressable onPress={onClose} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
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
