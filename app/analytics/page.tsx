import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, SplitwiseExpense } from '@/lib/splitwise';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import { AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
    let expenses: SplitwiseExpense[] = [];
    let error = null;

    try {
        // Fetch all expenses for better analytics (limit 0 = fetch all)
        expenses = await getExpenses(0);
    } catch (e) {
        console.error(e);
        error = "Failed to load analytics data.";
    }

    if (error) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-full text-red-500">
                    <AlertCircle className="w-12 h-12 mb-4" />
                    <p className="text-lg font-semibold">{error}</p>
                </div>
            </DashboardLayout>
        );
    }

    // Process data for charts
    const categoryMap = new Map<string, number>();
    const dateMap = new Map<string, number>();

    expenses.forEach(expense => {
        const amount = parseFloat(expense.cost);

        // Category Data
        const category = expense.category.name;
        categoryMap.set(category, (categoryMap.get(category) || 0) + amount);

        // Time Data (Group by date)
        const date = new Date(expense.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        dateMap.set(date, (dateMap.get(date) || 0) + amount);
    });

    const categoryData = Array.from(categoryMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    const timeData = Array.from(dateMap.entries())
        .map(([date, amount]) => ({ date, amount }))
        .reverse(); // Show oldest to newest if API returns newest first

    return (
        <DashboardLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics</h1>
                <p className="text-gray-500 dark:text-gray-400">Visualize your spending habits.</p>
            </div>

            <AnalyticsCharts categoryData={categoryData} timeData={timeData} />
        </DashboardLayout>
    );
}
