import DashboardLayout from '@/components/DashboardLayout';
import { getGroups, SplitwiseGroup } from '@/lib/splitwise';
import Link from 'next/link';
import { Users, AlertCircle, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function GroupsPage() {
    let groups: SplitwiseGroup[] = [];
    let error = null;

    try {
        groups = await getGroups();
    } catch (e) {
        console.error(e);
        error = "Failed to load groups.";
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

    // Filter out groups with ID 0 (non-group expenses usually) if necessary, 
    // but Splitwise usually returns valid groups.
    const validGroups = groups.filter(g => g.id !== 0);

    return (
        <DashboardLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Groups</h1>
                <p className="text-gray-500 dark:text-gray-400">Select a group to view its expenses.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {validGroups.map((group) => (
                    <Link
                        key={group.id}
                        href={`/groups/${group.id}`}
                        className="block bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors group"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <Users className="w-6 h-6" />
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{group.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {group.members.length} members
                        </p>
                    </Link>
                ))}
                {validGroups.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        No groups found.
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
