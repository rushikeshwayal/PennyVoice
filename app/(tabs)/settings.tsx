import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton, AppCard, AppHeader } from '@/src/components/ui';
import { restoreExpenseStoreJson } from '@/src/services/storage/data-transfer';
import { createExpenseBackupFile, createExpenseCsvFile } from '@/src/services/storage/expense-storage';
import { spacing, theme, typography } from '@/src/theme';

export default function SettingsScreen() {
  const [restoreText, setRestoreText] = useState('');
  const [busy, setBusy] = useState(false);

  async function shareExport(kind: 'backup' | 'csv') {
    try {
      setBusy(true);
      const uri = kind === 'backup'
        ? await createExpenseBackupFile()
        : await createExpenseCsvFile();
      await Share.share({
        title: kind === 'backup' ? 'PennyVoice JSON backup' : 'PennyVoice CSV export',
        url: uri,
        message: kind === 'backup' ? 'PennyVoice expense data backup' : 'PennyVoice expense export',
      });
    } catch (error) {
      Alert.alert('Export failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function confirmRestore() {
    if (!restoreText.trim()) {
      Alert.alert('Backup required', 'Paste the contents of a PennyVoice JSON backup first.');
      return;
    }
    Alert.alert(
      'Replace local data?',
      'Restoring a backup replaces the expenses and categories currently on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore backup',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                setBusy(true);
                await restoreExpenseStoreJson(restoreText);
                setRestoreText('');
                Alert.alert('Restore complete', 'Your PennyVoice data has been restored.');
              } catch (error) {
                Alert.alert('Restore failed', error instanceof Error ? error.message : 'The backup could not be restored.');
              } finally {
                setBusy(false);
              }
            })();
          },
        },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Settings" subtitle="Make PennyVoice work your way." />
      <AppCard>
        <Text style={styles.rowTitle}>Categories</Text>
        <Text style={styles.rowDescription}>Create and organize the categories you use to track expenses.</Text>
        <Text accessibilityRole="button" onPress={() => router.push('/categories')} style={styles.link}>Manage categories →</Text>
      </AppCard>
      <AppCard>
        <Text style={styles.rowTitle}>Backup and export</Text>
        <Text style={styles.rowDescription}>Save a complete JSON backup or export your expenses as a spreadsheet-friendly CSV file.</Text>
        <View style={styles.actions}>
          <AppButton fullWidth variant="secondary" disabled={busy} onPress={() => void shareExport('backup')}>Share JSON backup</AppButton>
          <AppButton fullWidth variant="secondary" disabled={busy} onPress={() => void shareExport('csv')}>Export CSV</AppButton>
        </View>
        <Text style={styles.restoreTitle}>Restore from JSON backup</Text>
        <TextInput
          multiline
          value={restoreText}
          onChangeText={setRestoreText}
          placeholder="Paste the contents of your PennyVoice .json backup"
          placeholderTextColor={theme.colors.textDisabled}
          style={styles.restoreInput}
          textAlignVertical="top"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <AppButton fullWidth disabled={busy || !restoreText.trim()} onPress={confirmRestore}>Restore backup</AppButton>
        <Text style={styles.restoreHint}>Restoring replaces the data currently stored on this device. Export a backup first if you want to keep it.</Text>
      </AppCard>
      <AppCard>
        <Text style={styles.rowTitle}>Your privacy</Text>
        <Text style={styles.rowDescription}>Your expenses and categories are stored locally on this device. No account or cloud sync is used.</Text>
      </AppCard>
      <Text style={styles.version}>PENNYVOICE · VERSION 1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: spacing['2xl'], paddingTop: spacing['6xl'], gap: spacing['2xl'] },
  rowTitle: { color: theme.colors.textStrong, fontSize: typography.size.md, fontWeight: typography.weight.semibold, marginBottom: spacing.xs },
  rowDescription: { color: theme.colors.textMuted, fontSize: typography.size.sm, lineHeight: typography.lineHeight.md },
  link: { color: theme.colors.brand, fontSize: typography.size.sm, fontWeight: typography.weight.semibold, marginTop: spacing.lg },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
  restoreTitle: { color: theme.colors.textStrong, fontSize: typography.size.sm, fontWeight: typography.weight.semibold, marginTop: spacing.xl, marginBottom: spacing.sm },
  restoreInput: { minHeight: 116, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, padding: spacing.md, color: theme.colors.textStrong, fontSize: typography.size.sm, marginBottom: spacing.md },
  restoreHint: { color: theme.colors.textMuted, fontSize: typography.size.xs, lineHeight: typography.lineHeight.sm, marginTop: spacing.sm },
  version: { color: theme.colors.textDisabled, fontSize: typography.size.xs, letterSpacing: typography.letterSpacing.wide, textAlign: 'center', marginTop: 'auto', paddingBottom: spacing['2xl'] },
});
