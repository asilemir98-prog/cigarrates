import { useLang, LanguageSwitch, CurrencyPicker } from '@/lib/i18n';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Leaf } from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';

export default function Onboarding() {
  const { L } = useLang();
  const router = useRouter();
  const { saveProfile, dayStatus } = useStore();
  const [baseline, setBaseline] = useState('10');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('TRY');

  const num = (s: string, fallback: number) => {
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };

  async function finish() {
    await saveProfile({
      baseline_per_day: num(baseline, 10),
      pack_price: num(price, 100),
      currency,
      onboarding_complete: true,
      start_date: dayStatus.todayKey,
    });
    router.replace('/(tabs)');
  }

  return (
    <LinearGradient colors={[colors.bg, colors.bgAlt]} style={styles.fill}>
      <View style={styles.content}>
        <LanguageSwitch />
        <View style={styles.hero}>
          <Leaf size={40} color={colors.primary} />
        </View>
        <Text style={styles.title}>QuitSmooth</Text>
        <Text style={styles.tagline}>{L('No cold turkey. No guilt. Just a gentle, science-backed glide down.', 'Bir anda bırakmak yok, suçluluk yok. Bilime dayalı, yumuşak bir azaltma.')}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>{L('About how many cigarettes do you smoke per day?', 'Günde yaklaşık kaç sigara içiyorsun?')}</Text>
          <TextInput
            style={styles.input}
            keyboardType="number-pad"
            value={baseline}
            onChangeText={setBaseline}
            placeholder="10"
            placeholderTextColor={colors.faint}
          />
          <Text style={styles.hint}>{L('An honest rough number is perfect — you can change it later.', 'Dürüst bir tahmin yeterli, sonra değiştirebilirsin.')}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>{L('What does a pack cost you?', 'Bir paket sana kaça geliyor?')}</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={price}
            onChangeText={setPrice}
            placeholder="100"
            placeholderTextColor={colors.faint}
          />
          <CurrencyPicker value={currency} onChange={setCurrency} />
          <Text style={styles.hint}>{L('We will show all the money the cravings did not take.', 'İsteklerin cebinden alamadığı parayı göstereceğiz.')}</Text>
        </View>

        <Pressable style={styles.button} onPress={() => void finish()}>
          <Text style={styles.buttonText}>{L('Start my taper', 'Azaltmaya başla')}</Text>
        </Pressable>
        <Text style={styles.footnote}>{L('Your targets start at your baseline tomorrow and drop about 10% each week.', 'Hedefin şu anki sayından başlar ve her hafta yaklaşık %10 azalır.')}</Text>
        <Link href="/privacy" style={styles.footnote}>
          {L('Not a medical device. Ask a doctor. Privacy notice →', 'Tıbbi cihaz değildir, doktora danış. Gizlilik metni →')}
        </Link>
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