import DashboardLayout from '@/components/DashboardLayout';
import { getGroup, getGroupExpenses, SplitwiseGroup, SplitwiseExpense } from '@/lib/splitwise';
import { AlertCircle, Calendar, Tag, ArrowLeft, TrendingUp, Users, CreditCard } from 'lucide-react';
import Link from 'next/link';
import AnalyticsCharts from '@/components/AnalyticsCharts';

export const dynamic = 'force-dynamic';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function GroupDetailsPage({ params }: PageProps) {
    const { id } = await params;
    const groupId = parseInt(id);

    let group: SplitwiseGroup | null = null;
    let expenses: SplitwiseExpense[] = [];
    let error = null;

    try {
        const [groupData, expensesData] = await Promise.all([
            getGroup(groupId),
            getGroupExpenses(groupId, 0)
        ]);
        group = groupData;
        expenses = expensesData;
    } catch (e) {
        console.error(e);
        error = "Failed to load group details.";
    }

    if (error || !group) {
        return (
            <DashboardLayout>
                <div className="flex flex-col items-center justify-center h-full text-red-500">
                    <AlertCircle className="w-12 h-12 mb-4" />
                    <p className="text-lg font-semibold">{error || "Group not found"}</p>
                    <Link href="/groups" className="mt-4 text-indigo-600 hover:text-indigo-800">
                        Back to Groups
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    // --- Analytics Calculations ---

    // 1. Total Group Spending
    const totalSpending = expenses.reduce((sum, expense) => sum + parseFloat(expense.cost), 0);
    const currency = expenses[0]?.currency_code || '$';

    // 2. Category Breakdown
    const categoryMap = new Map<string, number>();
    expenses.forEach(expense => {
        const catName = expense.category.name;
        const cost = parseFloat(expense.cost);
        categoryMap.set(catName, (categoryMap.get(catName) || 0) + cost);
    });
    const categoryData = Array.from(categoryMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    // 3. Spending Over Time (Monthly)
    const timeMap = new Map<string, number>();
    expenses.forEach(expense => {
        const dateObj = new Date(expense.date);
        const key = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
        const cost = parseFloat(expense.cost);
        timeMap.set(key, (timeMap.get(key) || 0) + cost);
    });

    const timeData = Array.from(timeMap.entries())
        .map(([key, amount]) => {
            const [year, month] = key.split('-');
            const date = new Date(parseInt(year), parseInt(month) - 1);
            return {
                date: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
                sortKey: key,
                amount
            };
        })
        .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
        .map(({ date, amount }) => ({ date, amount }));

    // 4. Member Contributions (Who paid what) & Net Balances
    const memberMap = new Map<string, number>();
    const netBalanceMap = new Map<string, number>();

    expenses.forEach(expense => {
        const isPayment = expense.payment;
        expense.users.forEach(u => {
            const paid = parseFloat(u.paid_share);
            const net = parseFloat(u.net_balance);

            // Net Balance (includes payments)
            const name = u.user.first_name;
            netBalanceMap.set(name, (netBalanceMap.get(name) || 0) + net);

            // Spending (exclude payments for cleaner view of "who bought things")
            if (!isPayment && paid > 0) {
                memberMap.set(name, (memberMap.get(name) || 0) + paid);
            }
        });
    });

    const memberData = Array.from(memberMap.entries())
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount);

    const netBalanceData = Array.from(netBalanceMap.entries())
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount);


    return (
        <DashboardLayout>
            <div className="mb-8">
                <Link href="/groups" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Groups
                </Link>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{group.name}</h1>
                        <p className="text-gray-500 dark:text-gray-400">
                            {group.members.length} members
                        </p>
                        {expenses.length > 0 && (
                            <p className="text-xs text-gray-400 mt-1">
                                Data from {new Date(expenses[expenses.length - 1].date).toLocaleDateString()} to {new Date(expenses[0].date).toLocaleDateString()}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Group Spending</h3>
                        <CreditCard className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        ₹ {totalSpending.toFixed(2)}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Lifetime expenses</p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Expenses</h3>
                        <TrendingUp className="w-5 h-5 text-green-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {expenses.length}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Number of transactions</p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Members</h3>
                        <Users className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {memberData.length}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Members who have paid</p>
                </div>
            </div>

            {/* Net Balances Section */}
            <div className="mb-8 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Net Balances</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {netBalanceData.map((member) => (
                        <div key={member.name} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                            <span className="font-medium text-gray-900 dark:text-white">{member.name}</span>
                            <span className={`font-bold ${member.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {member.amount >= 0 ? 'gets back' : 'owes'} ₹ {Math.abs(member.amount).toFixed(2)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Analytics Charts */}
            <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Analytics</h2>
                <AnalyticsCharts
                    categoryData={categoryData}
                    timeData={timeData}
                    memberData={memberData}
                />
            </div>

            {/* Expense List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Expenses</h2>
                </div>

                {expenses.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        No expenses found for this group.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {expenses.map((expense) => (
                            <div key={expense.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                                <div className="flex items-center space-x-4">
                                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                                        {expense.category.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-white">{expense.description}</p>
                                        <div className="flex items-center text-sm text-gray-500 mt-1 space-x-3">
                                            <span className="flex items-center">
                                                <Calendar className="w-3 h-3 mr-1" />
                                                {new Date(expense.date).toLocaleDateString()}
                                            </span>
                                            <span className="flex items-center">
                                                <Tag className="w-3 h-3 mr-1" />
                                                {expense.category.name}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-gray-900 dark:text-white">
                                        ₹ {expense.cost}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Paid by {expense.users.find(u => parseFloat(u.paid_share) > 0)?.user.first_name || 'Someone'}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
