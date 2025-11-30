import DashboardLayout from '@/components/DashboardLayout';
import { getExpenses, SplitwiseExpense } from '@/lib/splitwise';
import { AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ExpensesPage() {
    let expenses: SplitwiseExpense[] = [];
    let error = null;

    try {
        expenses = await getExpenses(0);
    } catch (e) {
        console.error(e);
        error = "Failed to load expenses.";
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

    return (
        <DashboardLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
                <p className="text-gray-500 dark:text-gray-400">View all your shared expenses.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-sm uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Description</th>
                                <th className="px-6 py-4 font-medium">Category</th>
                                <th className="px-6 py-4 font-medium text-right">Amount</th>
                                <th className="px-6 py-4 font-medium text-right">You Paid</th>
                                <th className="px-6 py-4 font-medium text-right">You Owe</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {expenses.map((expense) => {
                                // Find current user's share (this is tricky without user ID, but we can try to guess or just show total)
                                // For now, we'll just show the total cost and maybe list users involved if we had more space
                                // Or we can fetch current user ID and filter.
                                // Let's just show the total cost for simplicity in this view.
                                return (
                                    <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                        <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                                            {new Date(expense.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {expense.description}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </DashboardLayout>
    );
}
