import Splitwise from 'splitwise';
import { cookies } from 'next/headers';

// Define interfaces for Splitwise data if not provided by the SDK
// Using 'any' for now as the SDK might not have types, will refine later
export interface SplitwiseUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  picture: {
    medium: string;
  };
  balance?: Array<{
    amount: string;
    currency_code: string;
  }>;
}

export interface SplitwiseGroup {
  id: number;
  name: string;
  members: SplitwiseUser[];
}

export interface SplitwiseExpense {
  id: number;
  description: string;
  cost: string;
  currency_code: string;
  date: string;
  payment: boolean;
  category: {
    name: string;
  };
  users: Array<{
    user_id: number;
    paid_share: string;
    owed_share: string;
    net_balance: string;
    user: {
      first_name: string;
      last_name: string;
    }
  }>;
}

export const getSplitwiseClient = async () => {
  const cookieStore = await cookies();
  const consumerKey = cookieStore.get('splitwise_consumer_key')?.value || process.env.SPLITWISE_CONSUMER_KEY;
  const consumerSecret = cookieStore.get('splitwise_consumer_secret')?.value || process.env.SPLITWISE_CONSUMER_SECRET;

  if (!consumerKey || !consumerSecret) {
    throw new Error('Missing Splitwise API keys. Please log in.');
  }

  return Splitwise({
    consumerKey,
    consumerSecret,
  });
};

export const getCurrentUser = async (): Promise<SplitwiseUser> => {
  const sw = await getSplitwiseClient();
  return await sw.getCurrentUser();
};

export const getGroups = async (): Promise<SplitwiseGroup[]> => {
  const sw = await getSplitwiseClient();
  return await sw.getGroups();
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const getExpenses = async (limit = 20, datedAfter?: string): Promise<SplitwiseExpense[]> => {
  const sw = await getSplitwiseClient();

  const options: any = { limit };
  if (datedAfter) {
    options.dated_after = datedAfter;
  }

  if (limit !== 0) {
    return await sw.getExpenses(options);
  }

  // Fetch all expenses using pagination
  let allExpenses: SplitwiseExpense[] = [];
  let offset = 0;
  const batchSize = 100;
  let hasMore = true;

  while (hasMore) {
    // Add a small delay to prevent rate limiting
    await delay(200);

    const batchOptions = { ...options, limit: batchSize, offset };
    const expenses = await sw.getExpenses(batchOptions);

    if (expenses.length === 0) {
      hasMore = false;
    } else {
      allExpenses = [...allExpenses, ...expenses];
      offset += expenses.length; // Increment by actual number fetched

      // Optimization: If we fetched fewer than batchSize, we've reached the end
      if (expenses.length < batchSize) {
        hasMore = false;
      }

      if (allExpenses.length > 10000) {
        console.warn('Reached safety limit of 10000 expenses');
        hasMore = false;
      }
    }
  }

  return allExpenses;
};

export const getGroupExpenses = async (groupId: number, limit = 20): Promise<SplitwiseExpense[]> => {
  const sw = await getSplitwiseClient();

  if (limit !== 0) {
    return await sw.getExpenses({ group_id: groupId, limit });
  }

  // Fetch all group expenses using pagination
  let allExpenses: SplitwiseExpense[] = [];
  let offset = 0;
  const batchSize = 100;
  let hasMore = true;

  while (hasMore) {
    // Add a small delay to prevent rate limiting
    await delay(200);

    const expenses = await sw.getExpenses({ group_id: groupId, limit: batchSize, offset });

    if (expenses.length === 0) {
      hasMore = false;
    } else {
      allExpenses = [...allExpenses, ...expenses];
      offset += expenses.length;

      // Optimization: If we fetched fewer than batchSize, we've reached the end
      if (expenses.length < batchSize) {
        hasMore = false;
      }

      if (allExpenses.length > 10000) {
        console.warn('Reached safety limit of 10000 group expenses');
        hasMore = false;
      }
    }
  }

  return allExpenses;
};

export const getGroup = async (groupId: number): Promise<SplitwiseGroup> => {
  const sw = await getSplitwiseClient();
  return await sw.getGroup({ id: groupId });
};
