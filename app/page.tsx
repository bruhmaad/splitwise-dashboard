import DashboardLayout from '@/components/DashboardLayout';
import { getCurrentUser, getExpenses, SplitwiseUser, SplitwiseExpense } from '@/lib/splitwise';
import { CreditCard, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let user: SplitwiseUser | null = null;
  let expenses: SplitwiseExpense[] = [];
  let error = null;

  try {
    const [userData, expensesData] = await Promise.all([
      getCurrentUser(),
      getExpenses(0) // Fetch all to calculate totals
    ]);
    user = userData;
    expenses = expensesData;
  } catch (e) {
    console.error(e);
    error = "Failed to load data. Please check your API keys.";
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

  // Calculate total balance (simplified)
  const balance = user?.balance?.[0];
  const isPositive = balance ? parseFloat(balance.amount) >= 0 : true;

  // Calculate totals from expenses
  let totalOwed = 0;
  let totalOwedToUser = 0;

  // This is an approximation. Splitwise API "balance" field on user is the source of truth for net.
  // To get "You Owe" vs "You are Owed" exactly, we'd need to sum up positive vs negative balances from all friends/groups.
  // But iterating expenses gives us "Spending", not necessarily current debt.
  // However, we can try to sum up "net_balance" from expenses where the user is involved.

  // Actually, a better way for "You Owe" / "You are Owed" is to iterate through friends/groups balances if available.
  // But we only have expenses here.
  // Let's try to sum up the user's net_balance from all expenses.
  // Note: This might be slow and inaccurate if expenses are settled.
  // A better approach for the Dashboard is to just show the "Net Balance" which we have.
  // If the user wants "You Owe" (sum of negative balances) and "You are Owed" (sum of positive balances),
  // we need `getFriends` or `getGroups` and sum their balances.

  // Let's stick to what we have:
  // We'll use the expenses to show "Total Spent" maybe?
  // Or just remove the placeholders if we can't calculate them accurately without `getFriends`.

  // Wait, the user wants "analytics".
  // Let's try to calculate "Total Spent" (You paid) and "Total Share" (You owed) from the history.

  let totalSpent = 0;
  let totalShare = 0;

  expenses.forEach(expense => {
    const userExpense = expense.users.find(u => u.user_id === user?.id);
    if (userExpense) {
      totalSpent += parseFloat(userExpense.paid_share);
      totalShare += parseFloat(userExpense.owed_share);
    }
  });

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.first_name}!
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Here&apos;s what&apos;s happening with your expenses.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Balance</h3>
            <CreditCard className="w-5 h-5 text-indigo-500" />
          </div>
          <div className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {balance ? `₹ ${balance.amount}` : '₹ 0.00'}
          </div>
          <p className="text-xs text-gray-500 mt-1">Net balance across all groups</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total You Paid</h3>
            <TrendingDown className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            ₹ {totalSpent.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">Lifetime payments made</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Your Share</h3>
            <TrendingUp className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            ₹ {totalShare.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500 mt-1">Lifetime share of expenses</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {expenses.slice(0, 5).map((expense) => (
            <div key={expense.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                  {expense.category.name[0]}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{expense.description}</p>
                  <p className="text-sm text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900 dark:text-white">
                  ₹ {expense.cost}
                </p>
                <p className="text-sm text-gray-500">{expense.category.name}</p>
              </div>
            </div>
          ))}
          {expenses.length === 0 && (
            <div className="p-6 text-center text-gray-500">No recent activity found.</div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
