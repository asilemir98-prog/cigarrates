import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Leaf } from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';

export default function Onboarding() {
  const router = useRouter();
  const { saveProfile, dayStatus } = useStore();
  const [baseline, setBaseline] = useState('10');
  const [price, setPrice] = useState('8');

  const num = (s: string, fallback: number) => {
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };

  async function finish() {
    await saveProfile({
      baseline_per_day: num(baseline, 10),
      pack_price: num(price, 8),
      onboarding_complete: true,
      start_date: dayStatus.todayKey,
    });
    router.replace('/(tabs)');
  }

  return (
    <LinearGradient colors={[colors.bg, colors.bgAlt]} style={styles.fill}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <Leaf size={40} color={colors.primary} />
        </View>
        <Text style={styles.title}>QuitSmooth</Text>
        <Text style={styles.tagline}>
          No cold turkey. No guilt. Just a gentle, science-backed glide down.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>About how many cigarettes do you smoke per day?</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            value={baseline}
            onChangeText={setBaseline}
            placeholder="10"
            placeholderTextColor={colors.faint}
          />
          <Text style={styles.hint}>An honest rough number is perfect — you can change it later.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>What does a pack cost you?</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
            placeholder="8"
            placeholderTextColor={colors.faint}
          />
          <Text style={styles.hint}>We will show every dollar the cravings did not take.</Text>
        </View>

        <Pressable style={styles.button} onPress={() => void finish()}>
          <Text style={styles.buttonText}>Start my taper</Text>
        </Pressable>
        <Text style={styles.footnote}>
          Your targets start at your baseline tomorrow and drop about 10% each week.
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flex: 1, padding: spacing.xl, justifyContent: 'center', gap: spacing.lg },
  hero: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  tagline: {
    color: colors.muted,
    fontSize: fontSizes.md,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '600' },
  input: {
    backgroundColor: colors.bgAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: fontSizes.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { color: colors.faint, fontSize: fontSizes.xs, lineHeight: 17 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: { color: colors.bg, fontWeight: '800', fontSize: fontSizes.md },
  footnote: { color: colors.faint, fontSize: fontSizes.xs, textAlign: 'center', lineHeight: 17 },
});
