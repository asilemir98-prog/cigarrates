import { useLang } from '@/lib/i18n';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Activity, HeartPulse, Wind, Sparkles, X } from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  oxygen: <Wind size={26} color={colors.primary} />,
  heart: <HeartPulse size={26} color={colors.error} />,
  oxidative: <Activity size={26} color={colors.blue} />,
  nicotine: <Sparkles size={26} color={colors.warm} />,
  lungs: <Wind size={26} color={colors.success} />,
  psychology: <Sparkles size={26} color={colors.warm} />,
};

export default function ImpactModal() {
  const { L } = useLang();
  const { lastInsight, dismissInsight } = useStore();
  const visible = lastInsight !== null;
  if (!lastInsight) return <Modal visible={false} transparent />;

  const icon = CATEGORY_ICONS[lastInsight.category] ?? <Sparkles size={26} color={colors.primary} />;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={dismissInsight}>
      <View style={styles.overlay}>
        <LinearGradient
          colors={[colors.surfaceAlt, colors.surface]}
          style={styles.card}
        >
          <Pressable style={styles.close} onPress={dismissInsight}>
            <X size={18} color={colors.faint} />
          </Pressable>
          <View style={styles.iconWrap}>{icon}</View>
          <Text style={styles.headline}>{L(
              lastInsight.avoided === 1 ? 'That was one less cigarette' : `That was ${lastInsight.avoided} fewer`,
              `Dünden ${lastInsight.avoided} sigara az`,
            )}</Text>
          <Text style={styles.title}>{lastInsight.title}</Text>
          <Text style={styles.body}>{lastInsight.body}</Text>
          <Pressable style={styles.doneButton} onPress={dismissInsight}>
            <Text style={styles.doneText}>{L('Good to know', 'Anladım')}</Text>
          </Pressable>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 10, 18, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  close: { position: 'absolute', top: spacing.md, right: spacing.md, padding: spacing.xs },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  headline: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '600' },
  title: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '700',
    marginTop: spacing.xs,
    lineHeight: 32,
  },
  body: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 24,
    marginTop: spacing.md,
  },
  doneButton: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneText: { color: colors.bg, fontWeight: '700' },
});