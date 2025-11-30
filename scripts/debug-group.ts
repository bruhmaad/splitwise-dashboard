import { getGroupExpenses } from '../lib/splitwise';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function debugGroupFetch() {
    // Replace with the actual group ID for "Nigesh Flat" if known, or list groups first
    // For now, let's try to fetch groups first to find the ID
    const { getGroups } = require('../lib/splitwise');
    console.log('Fetching groups...');
    const groups = await getGroups();
    const targetGroup = groups.find((g: any) => g.name.toLowerCase().includes('nigesh flat'));

    if (targetGroup) {
        console.log(`Found group: ${targetGroup.name} (ID: ${targetGroup.id})`);
        console.log('Fetching expenses for this group...');
        const expenses = await getGroupExpenses(targetGroup.id, 0);
        console.log(`Total expenses fetched: ${expenses.length}`);
        if (expenses.length > 0) {
            console.log('First expense date:', expenses[0].date);
            console.log('Last expense date:', expenses[expenses.length - 1].date);

            // Try to fetch older data explicitly
            console.log('Attempting to fetch data before 2025-06-01...');
            const { getSplitwiseClient } = require('../lib/splitwise');
            const sw = getSplitwiseClient();
            const olderExpenses = await sw.getExpenses({
                group_id: targetGroup.id,
                limit: 20,
                dated_before: '2025-06-01T00:00:00Z'
            });
            console.log(`Fetched ${olderExpenses.length} older expenses.`);
            if (olderExpenses.length > 0) {
                console.log('First older expense date:', olderExpenses[0].date);
            }
        }
    } else {
        console.log('Group "Nigesh Flat" not found. Listing all groups:');
        groups.forEach((g: any) => console.log(`- ${g.name} (${g.id})`));
    }
}

debugGroupFetch();
