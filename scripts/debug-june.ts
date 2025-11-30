import { getGroupExpenses, getGroups } from '../lib/splitwise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function debugJuneExpenses() {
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

    // Filter for June 2025
    const juneExpenses = expenses.filter((e: any) => {
        const date = new Date(e.date);
        return date.getFullYear() === 2025 && date.getMonth() === 5; // Month is 0-indexed, 5 is June
    });

    console.log(`\nFound ${juneExpenses.length} expenses in June 2025:`);

    // Sort by date ascending
    juneExpenses.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

    juneExpenses.forEach((e: any) => {
        console.log(`[${new Date(e.date).toISOString().split('T')[0]}] ${e.description}: ${e.currency_code} ${e.cost} (ID: ${e.id})`);
    });

    if (juneExpenses.length > 0) {
        console.log('\nSample Expense Data (First in June):');
        console.log(JSON.stringify(juneExpenses[0], null, 2));
    } else {
        console.log('No expenses found in June 2025.');
        // Show the earliest expense we have
        if (expenses.length > 0) {
            const earliest = expenses[expenses.length - 1];
            console.log(`\nEarliest expense found: [${new Date(earliest.date).toISOString().split('T')[0]}] ${earliest.description}`);
        }
    }
}

debugJuneExpenses();
