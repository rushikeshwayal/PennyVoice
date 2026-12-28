import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, theme, typography } from '@/src/theme';

export type TransactionRowProps = {
  title: string;
  category: string;
  dateLabel: string;
  amount: number;
  kind?: 'expense' | 'income';
  marker?: string;
};

export function TransactionRow({
  title,
  category,
  dateLabel,
  amount,
  kind = 'expense',
  marker,
}: TransactionRowProps) {
  const isIncome = kind === 'income';
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  return (
    <View style={styles.container}>
      <View style={styles.marker}>
        <Text style={styles.markerText}>{marker ?? category.slice(0, 1).toUpperCase()}</Text>
      </View>
      <View style={styles.details}>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <Text numberOfLines={1} style={styles.meta}>{category} · {dateLabel}</Text>
      </View>
      <Text style={[styles.amount, isIncome && styles.income]}>
        {isIncome ? '+' : '−'}{formattedAmount}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  marker: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceMuted,
  },
  markerText: {
    color: theme.colors.brand,
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
  },
  details: { flex: 1, gap: spacing.xs },
  title: {
    color: theme.colors.textStrong,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
    fontWeight: typography.weight.semibold,
  },
  meta: {
    color: theme.colors.textSubtle,
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
  },
  amount: {
    color: theme.colors.textStrong,
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
    fontVariant: ['tabular-nums'],
  },
  income: { color: theme.colors.success },
});