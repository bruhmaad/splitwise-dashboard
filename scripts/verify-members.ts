import { getGroupExpenses, getGroups } from '../lib/splitwise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function verifyMemberContributions() {
    console.log('Fetching groups...');
    const groups = await getGroups();
    const targetGroup = groups.find((g: any) => g.name.toLowerCase().includes('nigesh flat'));

    if (!targetGroup) {
        console.error('Group "Nigesh Flat" not found.');
        return;
    }

    console.log(`Found group: ${targetGroup.name} (ID: ${targetGroup.id})`);
    console.log('Fetching ALL expenses for this group...');

    // Fetch all expenses
    const expenses = await getGroupExpenses(targetGroup.id, 0);
    console.log(`Total expenses fetched: ${expenses.length}`);

    if (expenses.length === 0) {
        console.log('No expenses found.');
        return;
    }

    // Sort by date to find range
    expenses.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const firstExpense = expenses[0];
    const lastExpense = expenses[expenses.length - 1];

    console.log(`\nData Range:`);
    console.log(`Start Date: ${new Date(firstExpense.date).toLocaleString()}`);
    console.log(`End Date:   ${new Date(lastExpense.date).toLocaleString()}`);

    // Calculate Member Contributions (Spending Only) and Net Balances
    const spendingMap = new Map<string, number>();
    const netBalanceMap = new Map<string, number>();

    let paymentCount = 0;
    let paymentTotal = 0;

    expenses.forEach((expense: any) => {
        const isPayment = expense.payment;

        if (isPayment) {
            paymentCount++;
            paymentTotal += parseFloat(expense.cost);
        }

        expense.users.forEach((u: any) => {
            const name = `${u.user.first_name} ${u.user.last_name || ''}`.trim();
            const paid = parseFloat(u.paid_share);
            const net = parseFloat(u.net_balance);

            // For Net Balance, we include ALL transactions (including payments)
            netBalanceMap.set(name, (netBalanceMap.get(name) || 0) + net);

            // For Spending (Contributions), we usually exclude payments (debt settlements)
            if (!isPayment && paid > 0) {
                spendingMap.set(name, (spendingMap.get(name) || 0) + paid);
            }
        });
    });

    console.log(`\nExcluded ${paymentCount} payment transactions totaling ₹ ${paymentTotal.toFixed(2)}`);

    console.log('\nMember Spending (Excluding Payments):');
    const sortedSpending = Array.from(spendingMap.entries()).sort((a, b) => b[1] - a[1]);
    sortedSpending.forEach(([name, amount]) => {
        console.log(`${name}: ₹ ${amount.toFixed(2)}`);
    });

    console.log('\nCalculated Net Balances (Should match app screenshot):');
    const sortedBalances = Array.from(netBalanceMap.entries()).sort((a, b) => b[1] - a[1]);
    sortedBalances.forEach(([name, amount]) => {
        console.log(`${name}: ₹ ${amount.toFixed(2)}`);
    });

    console.log('\nVerification:');
    console.log('1. Are there 168 expenses? (Matches previous debug)');
    console.log('2. Does the Start Date match June 2025?');
    console.log('3. Do these totals look reasonable?');
}

verifyMemberContributions();
