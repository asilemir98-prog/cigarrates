import { useLang } from '@/lib/i18n';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Path, Svg } from 'react-native-svg';
import { Banknote, Trophy, TrendingDown, LineChart as LineChartIcon } from 'lucide-react-native';
import { useStore } from '@/lib/store';
import { colors, spacing, radius, fontSizes } from '@/lib/theme';
import { MILESTONES } from '@/lib/milestones';
import { targetForDate, todayKey, dateKey, daysBetween, parseKey, curveTarget } from '@/lib/taper';

interface Pt {
  x: number;
  y: number;
}

function LineChart({ series, width, height }: { series: { points: Pt[]; color: string; dashed?: boolean }[]; width: number; height: number }) {
  const all = series.flatMap((s) => s.points);
  if (all.length < 2) return null;
  const maxX = Math.max(...all.map((p) => p.x));
  const maxY = Math.max(...all.map((p) => p.y), 1);
  const toXY = (p: Pt): Pt => ({
    x: (p.x / maxX) * (width - 20) + 10,
    y: height - 10 - (p.y / maxY) * (height - 20),
  });
  return (
    <Svg width={width} height={height}>
      {series.map((s, i) => {
        const pts = s.points.map(toXY);
        const d = pts.map((p, j) => `${j === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
        return (
          <Path
            key={i}
            d={d}
            stroke={s.color}
            strokeWidth={2}
            fill="none"
            strokeDasharray={s.dashed ? '4,4' : undefined}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
}

export default function ProgressScreen() {
  const { L, lang } = useLang();
  const { dayStatus, profile, logs, milestones, insights, overrides } = useStore();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(640, screenWidth - 64);
  const height = 180;

  const forecasts = useMemo(() => {
    const today = todayKey();
    const start = profile.start_date;
    const offsets = [30, 182, 365];
    return offsets.map((days) => {
      const d = parseKey(today);
      d.setDate(d.getDate() + days);
      const projected = curveTarget(profile.baseline_per_day, profile.weekly_reduction, daysBetween(start, dateKeyOf(d)));
      return { label: days >= 365 ? L('1 year', '1 yıl') : days >= 182 ? L('6 months', '6 ay') : L('1 month', '1 ay'), days, projected };
    });
  }, [profile, lang]);

  const history = useMemo(() => {
    const points: Pt[] = [];
    const targets: Pt[] = [];
    const today = todayKey();
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = dateKey(d);
      points.push({ x: 13 - i, y: logs.filter((l) => dateKey(new Date(l.smoked_at)) === k).length });
      targets.push({ x: 13 - i, y: targetForDate(profile, overrides, k) });
    }
    return { points, targets, today };
  }, [logs, profile, overrides]);

  const earned = new Set(milestones.map((m) => m.code));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{L('Progress', 'İlerleme')}</Text>
      <Text style={styles.subtitle}>{L('Harm reduction, measured — not perfection.', 'Mükemmellik değil, ölçülebilir azaltma.')}</Text>

      <View style={styles.statGrid}>
        <BigStat
          icon={<Banknote size={18} color={colors.success} />}
          value={`${profile.currency === 'USD' ? '$' : ''}${dayStatus.moneySaved.toFixed(2)}`}
          label={L('money saved so far', 'şimdiye kadar biriken')}
        />
        <BigStat
          icon={<TrendingDown size={18} color={colors.primary} />}
          value={`${Math.round(dayStatus.tarAvoided)} mg`}
          label={L('tar never inhaled', 'solunmayan katran')}
        />
        <BigStat
          icon={<LineChartIcon size={18} color={colors.blue} />}
          value={`${Math.round(dayStatus.totalAvoided)}`}
          label={L('cigarettes avoided', 'içilmeyen sigara')}
        />
        <BigStat
          icon={<Trophy size={18} color={colors.warm} />}
          value={`${milestones.length}/${MILESTONES.length}`}
          label={L('milestones earned', 'kazanılan rozet')}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{L('Last 14 days — actual vs. target', 'Son 14 gün: gerçekleşen ve hedef')}</Text>
        <View style={styles.chartWrap}>
          <LineChart
            width={width}
            height={height}
            series={[
              { points: history.points, color: colors.primary },
              { points: history.targets, color: colors.faint, dashed: true },
            ]}
          />
        </View>
        <View style={styles.legendRow}>
          <LegendDot color={colors.primary} label={L('you', 'sen')} />
          <LegendDot color={colors.faint} label={L('your target', 'hedefin')} dashed />
        </View>
        <Text style={styles.note}>{L('Solid line below the dashed one means you are beating the taper — that is all this needs.', 'Düz çizgi kesikli çizginin altındaysa hedeften iyisin.')}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{L('Where the trajectory leads', 'Bu gidişat nereye varır')}</Text>
        {forecasts.map((f) => (
          <View key={f.label} style={styles.forecastRow}>
            <Text style={styles.forecastLabel}>{f.label}</Text>
            <Text style={styles.forecastValue}>{f.projected}/{L('day', 'gün')}</Text>
          </View>
        ))}
        <Text style={styles.note}>
          {L(`At your current gentle pace of ${profile.weekly_reduction}% fewer cigarettes per week.`, `Haftada %${profile.weekly_reduction} azaltma hızına göre.`)}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{L('Milestones', 'Rozetler')}</Text>
        <View style={styles.badgeGrid}>
          {MILESTONES.map((m) => {
            const has = earned.has(m.code);
            return (
              <View key={m.code} style={[styles.badge, has && styles.badgeEarned]}>
                <Trophy size={16} color={has ? colors.warm : colors.faint} />
                <Text style={[styles.badgeTitle, has && { color: colors.text }]}>{lang === 'tr' ? m.titleTr : m.title}</Text>
                <Text style={styles.badgeDetail}>{lang === 'tr' ? m.detailTr : m.detail}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {insights.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{L('Recent body-impact insights', 'Son vücut etkisi bilgileri')}</Text>
          {insights.slice(0, 3).map((i) => (
            <View key={i.id} style={styles.insightRow}>
              <Text style={styles.insightTitle}>{i.title}</Text>
              <Text style={styles.insightBody}>{i.body}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function dateKeyOf(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function BigStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <View style={styles.bigStat}>
      {icon}
      <Text style={styles.bigStatValue}>{value}</Text>
      <Text style={styles.bigStatLabel}>{label}</Text>
    </View>
  );
}

function LegendDot({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: dashed ? 'transparent' : color, borderColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg },
  title: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: fontSizes.sm, marginTop: -spacing.sm },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  bigStat: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: 4,
  },
  bigStatValue: { color: colors.text, fontSize: fontSizes.xl, fontWeight: '800' },
  bigStatLabel: { color: colors.faint, fontSize: fontSizes.xs },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  cardTitle: { color: colors.text, fontSize: fontSizes.md, fontWeight: '600' },
  chartWrap: { alignItems: 'center', width: '100%', overflow: 'hidden' },
  legendRow: { flexDirection: 'row', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  legendText: { color: colors.faint, fontSize: fontSizes.xs },
  note: { color: colors.faint, fontSize: fontSizes.xs, lineHeight: 18 },
  forecastRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
  forecastLabel: { color: colors.muted, fontSize: fontSizes.sm },
  forecastValue: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: '600' },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: colors.bgAlt,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: 2,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  badgeEarned: { borderColor: colors.warm },
  badgeTitle: { color: colors.faint, fontSize: fontSizes.sm, fontWeight: '600', marginTop: spacing.xs },
  badgeDetail: { color: colors.faint, fontSize: 11, lineHeight: 15 },
  insightRow: { gap: 2, marginTop: spacing.xs },
  insightTitle: { color: colors.text, fontSize: fontSizes.sm, fontWeight: '600' },
  insightBody: { color: colors.faint, fontSize: fontSizes.xs, lineHeight: 17 },
});