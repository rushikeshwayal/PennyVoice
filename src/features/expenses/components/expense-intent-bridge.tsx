import { useCallback } from 'react';
import * as AppIntents from 'expo-app-intents';

import { saveVoiceExpense } from '@/src/features/expenses/services/voice-expense-service';

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function readAmount(value: unknown): number | null {
  const amount = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function ExpenseIntentBridge() {
  const handleInvocations = useCallback(async (pendingInvocations: AppIntents.AppIntentInvocation[]) => {
    for (const invocation of pendingInvocations) {
      if (invocation.name !== 'recordExpense') continue;

      const amount = readAmount(invocation.params.amount);
      const description = readString(invocation.params.description);
      if (amount === null || description === null) {
        console.warn('PennyVoice received an incomplete Siri expense invocation.', invocation.id);
        continue;
      }

      try {
        await saveVoiceExpense(invocation.id, amount, description);
        await AppIntents.removePendingInvocationAsync(invocation.id);
      } catch (error) {
        // Keep failed invocations queued so a later app launch can retry them.
        console.error('Could not save the Siri expense.', error);
      }
    }
  }, []);

  AppIntents.useAppIntents(handleInvocations);
  return null;
}
