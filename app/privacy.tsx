import { ScrollView, StyleSheet, Text } from 'react-native';
import { Link } from 'expo-router';
import { useLang, LanguageSwitch } from '@/lib/i18n';
import { colors, spacing, fontSizes } from '@/lib/theme';

// Iletisim e-postani tirnaklarin arasina yaz
const CONTACT_EMAIL = '';

export default function Privacy() {
  const { L } = useLang();
  const sections = [
    [L('What is stored', 'Neler saklanır'),
     L('Your daily cigarette count, pack price, currency, language, smoking logs, triggers and badges.', 'Günlük sigara sayın, paket fiyatı, para birimi, dil, sigara kayıtların, tetikleyiciler ve rozetler.')],
    [L('Where it is stored', 'Nerede saklanır'),
     L('Only in this browser or on this device. The app has no accounts and does not send these records to us. The company hosting the website may keep standard technical logs such as IP addresses.', 'Yalnızca bu tarayıcıda veya bu cihazda. Uygulamada hesap yoktur ve bu kayıtlar bize gönderilmez. Web sitesini barındıran şirket IP adresi gibi standart teknik kayıtlar tutabilir.')],
    [L('Deleting your data', 'Verileri silme'),
     L('Your records stay until you clear this site\'s data in your browser, or delete the app from your phone.', 'Kayıtların, tarayıcıdan bu sitenin verilerini silene veya uygulamayı telefondan kaldırana kadar durur.')],
    [L('Health notice', 'Sağlık uyarısı'),
     L('This app is not a medical device. It does not diagnose, treat or prevent any disease. Money and health figures are rough estimates. Talk to a doctor before making health decisions.', 'Bu uygulama tıbbi cihaz değildir. Hastalık teşhis etmez, tedavi etmez veya önlemez. Para ve sağlık rakamları kaba tahmindir. Sağlıkla ilgili karar vermeden önce doktora danış.')],
  ];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Link href="/" style={styles.link}>{L('← Back', '← Geri')}</Link>
      <LanguageSwitch />
      <Text style={styles.title}>{L('Privacy and health notice', 'Gizlilik ve sağlık uyarısı')}</Text>
      {sections.map(([head, body]) => (
        <Text key={head} style={styles.body}>
          <Text style={styles.head}>{head}{'\n'}</Text>
          {body}
        </Text>
      ))}
      {CONTACT_EMAIL !== '' && <Text style={styles.body}>{L('Contact', 'İletişim')}: {CONTACT_EMAIL asilemir98@gmail.com }</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  link: { color: colors.primary, fontSize: fontSizes.md },
  title: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '700' },
  head: { color: colors.text, fontWeight: '700' },
  body: { color: colors.muted, fontSize: fontSizes.sm, lineHeight: 22 },
});