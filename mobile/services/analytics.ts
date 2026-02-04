import { getDb, queueDbOperation } from '@/lib/db';
import type { TransactionType } from './transactions';

export type MonthlySummary = {
  month: string; // YYYY-MM
  income: number;
  expenses: number;
};

export type CategoryBreakdown = {
  category: string;
  total: number;
};

export type AnalyticsSummary = {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  categoryBreakdown: CategoryBreakdown[];
  monthlyTrend: MonthlySummary[];
};

export type AnalyticsRangePreset = '1month' | '3months' | '6months' | '1year';

function getMonthsForPreset(preset: AnalyticsRangePreset): number {
  switch (preset) {
    case '1month':
      return 1;
    case '3months':
      return 3;
    case '6months':
      return 6;
    case '1year':
    default:
      return 12;
  }
}

export async function getAnalyticsSummary(
  preset: AnalyticsRangePreset = '6months',
): Promise<AnalyticsSummary> {
  return queueDbOperation(async (db) => {
    const now = new Date();
    const months = getMonthsForPreset(preset);
    const cutoff = new Date(now);
    cutoff.setMonth(now.getMonth() - months);

    const cutoffIso = cutoff.toISOString();

    const rows = await db.getAllAsync<
      {
        type: TransactionType;
        category: string | null;
        amount: number;
        date: string;
      }[]
    >(
      `
        SELECT type, category, amount, date
        FROM transactions
        WHERE deleted = 0
          AND date >= ?
        ORDER BY date DESC;
      `,
      [cutoffIso],
    );

    let totalIncome = 0;
    let totalExpenses = 0;

    const categoryTotals = new Map<string, number>();
    const monthly = new Map<string, { income: number; expenses: number }>();

    for (const row of rows) {
      const dateObj = new Date(row.date);
      const monthKey = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      const category = row.category || 'Uncategorized';
      const amount = Math.abs(row.amount);

      if (!monthly.has(monthKey)) {
        monthly.set(monthKey, { income: 0, expenses: 0 });
      }

      const bucket = monthly.get(monthKey)!;

      if (row.type === 'income') {
        totalIncome += amount;
        bucket.income += amount;
      } else {
        totalExpenses += amount;
        bucket.expenses += amount;

        categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + amount);
      }
    }

    const netBalance = totalIncome - totalExpenses;

    const categoryBreakdown: CategoryBreakdown[] = Array.from(categoryTotals.entries())
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    const monthlyTrend: MonthlySummary[] = Array.from(monthly.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, values]) => ({
        month,
        income: values.income,
        expenses: values.expenses,
      }));

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      categoryBreakdown,
      monthlyTrend,
    };
  });
}

