import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useLang } from '@/lib/i18n';

export default function NotFoundScreen() {
  const { L } = useLang();
  return (
    <>
      <Stack.Screen options={{ title: L('Oops!', 'Hata') }} />
      <View style={[styles.container, { backgroundColor: '#0B1522' }]}>
        <Text style={[styles.text, { color: '#EAF2FA' }]}>{L("This screen doesn't exist.", 'Bu sayfa bulunamadı.')}</Text>
        <Link href="/" style={styles.link}>
          <Text style={{ color: '#2DD4BF' }}>{L('Go to home screen!', 'Ana sayfaya dön')}</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  text: {
    fontSize: 20,
    fontWeight: 600,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});