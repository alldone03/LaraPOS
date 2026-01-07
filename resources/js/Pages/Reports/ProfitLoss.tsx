import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { BarChart, PiggyBank, Briefcase } from 'lucide-react';

interface PnLProps extends Record<string, unknown> {
    sales_data: { date: string, total: string }[];
}

export default function ProfitLossReport({ sales_data }: PageProps<PnLProps>) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Profit & Loss Summary</h2>}
        >
            <Head title="P/L Report" />

            <div className="py-6 px-4 max-w-7xl mx-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="shadow-lg border-none bg-indigo-600 text-white">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium opacity-80">Annual Progress</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black">100%</div>
                            <div className="flex items-center gap-1 mt-2 text-xs opacity-80">
                                <BarChart className="h-3 w-3" />
                                <span>Sales operational</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="border-none shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PiggyBank className="h-5 w-5 text-green-500" /> Revenue Stream
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {sales_data.map(item => (
                                    <div key={item.date} className="flex justify-between items-center p-3 border-b last:border-0">
                                        <div>
                                            <p className="font-bold">{new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                            <p className="text-xs text-muted-foreground">Daily Total</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-black text-green-600">Rp {parseFloat(item.total).toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))}
                                {sales_data.length === 0 && (
                                    <p className="text-center py-8 text-muted-foreground italic">No sales data recorded yet.</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-lg bg-slate-900 text-slate-100">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Briefcase className="h-5 w-5" /> Operational Notes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm opacity-80 leading-relaxed">
                                Profit and Loss is calculated based on gross sales. For a more accurate net profit analysis, please ensure all item costs are updated in the inventory section (Future Module).
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
