import { useLang, LanguageSwitch, CurrencyPicker } from '@/lib/i18n';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';

export default function SettingsScreen() {
  const { L } = useLang();
  const { profile, saveProfile } = useStore();
  const [baseline, setBaseline] = useState(String(profile.baseline_per_day));
  const [price, setPrice] = useState(String(profile.pack_price));
  const [pace, setPace] = useState(String(profile.weekly_reduction));

  const num = (s: string, fallback: number) => {
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{L('Settings', 'Ayarlar')}</Text>
      <Text style={styles.subtitle}>{L('Your plan adapts to these numbers.', 'Planın bu sayılara göre ayarlanır.')}</Text>

      <LanguageSwitch />

      <View style={styles.card}>
        <Text style={styles.label}>{L('Cigarettes per day when you started', 'Başladığında günde içtiğin sigara')}</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={baseline}
          onChangeText={setBaseline}
          onEndEditing={() => void saveProfile({ baseline_per_day: Math.max(1, num(baseline, 10)) })}
        />
        <Text style={styles.hint}>{L('Drives your tapering curve and all impact math.', 'Azaltma planı ve tüm hesaplar buna göre yapılır.')}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>{L('Price per pack (20 cigarettes)', 'Paket fiyatı (20 sigara)')}</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
          onEndEditing={() => void saveProfile({ pack_price: Math.max(0, num(price, 8)) })}
        />
        <CurrencyPicker value={profile.currency} onChange={(c) => void saveProfile({ currency: c })} />
        <Text style={styles.hint}>{L('Used to calculate money saved.', 'Biriken parayı hesaplamak için kullanılır.')}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>{L(`Weekly reduction pace: ${num(pace, 10)}% per week`, `Haftalık azaltma hızı: %${num(pace, 10)}`)}</Text>
        <View style={styles.paceRow}>
          {[5, 10, 15, 20].map((p) => (
            <Pressable
              key={p}
              style={[styles.paceChip, num(pace, 10) === p && styles.paceChipActive]}
              onPress={() => {
                setPace(String(p));
                void saveProfile({ weekly_reduction: p });
              }}
            >
              <Text style={[styles.paceText, num(pace, 10) === p && { color: colors.bg }]}>{p}%</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.hint}>{L('10% per week is the sweet spot: fast enough to finish in ~2–3 months, slow enough to stay comfortable.', 'Haftada %10 dengeli bir hızdır. Daha rahat gitmek için %5 seçebilirsin.')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  title: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: fontSizes.sm, marginTop: -spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  label: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '600' },
  input: {
    backgroundColor: colors.bgAlt,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: fontSizes.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { color: colors.faint, fontSize: fontSizes.xs, lineHeight: 17 },
  paceRow: { flexDirection: 'row', gap: spacing.sm },
  paceChip: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.bgAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paceChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  paceText: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '600' },
});