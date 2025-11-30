import { getGroupExpenses, getGroups } from '../lib/splitwise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function analyzeShare() {
    console.log('Fetching groups...');
    const groups = await getGroups();
    const targetGroup = groups.find((g: any) => g.name.toLowerCase().includes('nigesh flat'));

    if (!targetGroup) {
        console.error('Group "Nigesh Flat" not found.');
        return;
    }

    const expenses = await getGroupExpenses(targetGroup.id, 0);

    const spendingMap = new Map<string, number>();
    const shareMap = new Map<string, number>();

    expenses.forEach((expense: any) => {
        if (expense.payment) return; // Skip payments for this analysis

        expense.users.forEach((u: any) => {
            const name = u.user.first_name;
            const paid = parseFloat(u.paid_share);
            const owed = parseFloat(u.owed_share);

            if (paid > 0) spendingMap.set(name, (spendingMap.get(name) || 0) + paid);
            if (owed > 0) shareMap.set(name, (shareMap.get(name) || 0) + owed);
        });
    });

    console.log('\nAnalysis: Spending (Paid) vs Share (Consumed)');
    console.log('------------------------------------------------');
    const allNames = new Set([...spendingMap.keys(), ...shareMap.keys()]);

    Array.from(allNames).forEach(name => {
        const paid = spendingMap.get(name) || 0;
        const share = shareMap.get(name) || 0;
        const diff = paid - share;
        console.log(`${name.padEnd(15)} | Paid: ₹${paid.toFixed(0).padEnd(6)} | Consumed: ₹${share.toFixed(0).padEnd(6)} | Net: ${diff > 0 ? '+' : ''}₹${diff.toFixed(0)}`);
    });
}

analyzeShare();
