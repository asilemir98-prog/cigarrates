import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, radius, fontSizes } from './theme';

export type Lang = 'tr' | 'en';

const KEY = 'quitsmooth:lang';

// Telefon dili Turkce ise Turkce, degilse Ingilizce baslar
function deviceLang(): Lang {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.startsWith('tr') ? 'tr' : 'en';
  } catch {
    return 'en';
  }
}

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** L('English text', 'Türkçe metin') secili dile gore birini dondurur */
  L: (en: string, tr: string) => string;
}

const LangContext = createContext<LangStore | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLang);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => {
        if (saved === 'tr' || saved === 'en') setLangState(saved);
      })
      .catch(() => {});
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    AsyncStorage.setItem(KEY, next).catch(() => {});
  }

  const L = (en: string, tr: string) => (lang === 'tr' ? tr : en);

  return <LangContext.Provider value={{ lang, setLang, L }}>{children}</LangContext.Provider>;
}

export function useLang(): LangStore {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}

export function LanguageSwitch() {
  const { lang, setLang } = useLang();
  return (
    <View style={styles.row}>
      {(['tr', 'en'] as Lang[]).map((l) => (
        <Pressable key={l} style={[styles.chip, lang === l && styles.active]} onPress={() => setLang(l)}>
          <Text style={[styles.text, lang === l && { color: colors.bg }]}>
            {l === 'tr' ? 'Türkçe' : 'English'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '600' },
});