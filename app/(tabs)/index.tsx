import { StyleSheet, Text, View } from 'react-native';

import { radius, spacing, theme, typography } from '@/src/theme';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.brandMark}>
          <View style={styles.brandMarkInner} />
        </View>

        <View style={styles.copy}>
          <View>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrowText}>YOUR PERSONAL FINANCE COMPANION</Text>
            </View>
            <Text style={styles.title}>PennyVoice</Text>
          </View>

          <Text style={styles.description}>
            A clearer picture of your money starts with one small step.
          </Text>
        </View>

        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>Your story starts here.</Text>
          <Text style={styles.emptyStateDescription}>
            Your expenses will appear here once you add your first one.
          </Text>
        </View>
      </View>

      <Text style={styles.footer}>SIMPLE. PRIVATE. YOURS.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: spacing['2xl'],
    paddingTop: spacing['7xl'],
    paddingBottom: spacing.xl + spacing.sm,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing['5xl'],
  },
  brandMark: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: theme.colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkInner: {
    width: 17,
    height: 17,
    borderRadius: radius.sm - 2,
    borderWidth: 2,
    borderColor: theme.colors.surface,
    transform: [{ rotate: '45deg' }],
  },
  copy: {
    gap: spacing.lg + 2,
  },
  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md + 2,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: theme.colors.brandAccent,
  },
  eyebrowText: {
    color: theme.colors.brandMuted,
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.letterSpacing.wide,
  },
  title: {
    color: theme.colors.textStrong,
    fontSize: typography.size.display,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.letterSpacing.tight,
    lineHeight: typography.lineHeight.display,
  },
  description: {
    maxWidth: 300,
    color: theme.colors.textMuted,
    fontSize: typography.size.xl,
    lineHeight: typography.lineHeight.xl,
  },
  emptyState: {
    padding: spacing['2xl'] - 2,
    borderRadius: radius.xl,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: spacing.sm,
  },
  emptyStateTitle: {
    color: theme.colors.text,
    fontSize: typography.size.lg,
    fontWeight: typography.weight.semibold,
  },
  emptyStateDescription: {
    color: theme.colors.textSubtle,
    fontSize: typography.size.md,
    lineHeight: typography.lineHeight.md,
  },
  footer: {
    color: theme.colors.textDisabled,
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.letterSpacing.wider,
  },
});
