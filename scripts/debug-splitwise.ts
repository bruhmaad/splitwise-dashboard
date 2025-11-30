import { getExpenses } from '../lib/splitwise';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

async function debugFetch() {
    console.log('Starting debug fetch...');
    try {
        // const expenses = await getExpenses(0, '2010-01-01T00:00:00Z');

        // Direct SDK usage to test dated_before
        const { getSplitwiseClient } = require('../lib/splitwise');
        const sw = getSplitwiseClient();
        const expenses = await sw.getExpenses({ limit: 20, dated_before: '2023-01-29T00:00:00Z' });
        console.log(`Total expenses fetched: ${expenses.length}`);
        if (expenses.length > 0) {
            console.log('First expense date:', expenses[0].date);
            console.log('Last expense date:', expenses[expenses.length - 1].date);
        }
    } catch (error) {
        console.error('Error fetching expenses:', error);
    }
}

debugFetch();
