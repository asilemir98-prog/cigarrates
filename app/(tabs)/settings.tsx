import { useLang, LanguageSwitch, CurrencyPicker } from '@/lib/i18n';
import { useEffect, useState } from 'react';
import { Link } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, Switch, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';

const REMINDER_KEY = 'quitsmooth:reminders';

// Bildirim paketi web'de yuklenmez
const Notifications: typeof import('expo-notifications') =
  Platform.OS === 'web' ? (null as any) : require('expo-notifications');

// Uygulama acikken de bildirim gorunsun
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

type Translate = (en: string, tr: string) => string;

async function scheduleReminders(L: Translate): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('daily', {
      name: L('Daily reminders', 'Günlük hatırlatmalar'),
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') return false;

  await Notifications.cancelAllScheduledNotificationsAsync();
  const reminders = [
    { hour: 9, title: L('Good morning', 'Günaydın'), body: L("Take a look at today's target.", 'Bugünkü hedefine bir göz at.') },
    { hour: 21, title: L('Evening check-in', 'Akşam kontrolü'), body: L('Is everything logged for today?', 'Bugünkü kayıtların tamam mı?') },
  ];
  for (const r of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: r.hour,
        minute: 0,
        channelId: 'daily',
      },
    });
  }
  return true;
}

function ReminderCard() {
  const { L, lang } = useLang();
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(REMINDER_KEY)
      .then((v) => setEnabled(v === 'on'))
      .catch(() => {});
  }, []);

  // Dil degisirse bildirim metinlerini yenile
  useEffect(() => {
    if (enabled && Platform.OS !== 'web') scheduleReminders(L).catch(() => {});
  }, [lang]);

  async function toggle(next: boolean) {
    setMessage('');
    if (Platform.OS === 'web') {
      setMessage(L('Reminders work only on a phone.', 'Hatırlatmalar sadece telefonda çalışır.'));
      return;
    }
    try {
      if (next) {
        if (!(await scheduleReminders(L))) {
          setMessage(L('Allow notifications in your phone settings.', 'Telefon ayarlarından bildirim izni ver.'));
          return;
        }
      } else {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      setEnabled(next);
      await AsyncStorage.setItem(REMINDER_KEY, next ? 'on' : 'off');
    } catch {
      setMessage(L('Reminders could not be set.', 'Hatırlatma kurulamadı.'));
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.reminderRow}>
        <Text style={styles.label}>{L('Daily reminders', 'Günlük hatırlatmalar')}</Text>
        <Switch value={enabled} onValueChange={(v) => void toggle(v)} />
      </View>
      <Text style={styles.hint}>{message || L('Every day at 09:00 and 21:00.', 'Her gün 09:00 ve 21:00.')}</Text>
    </View>
  );
}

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

      {Platform.OS !== 'web' && <ReminderCard />}

      <Link href="/privacy" style={styles.privacyLink}>
        {L('Privacy and health notice', 'Gizlilik ve sağlık uyarısı')}
      </Link>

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
  reminderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  privacyLink: { color: colors.primary, fontSize: fontSizes.sm, textAlign: 'center' },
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