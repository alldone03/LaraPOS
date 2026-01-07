import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { PageProps, Transaction } from '@/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Receipt, Ban, Search, TrendingUp } from 'lucide-react';
import { toast, Toaster } from 'sonner';

interface SalesProps extends Record<string, unknown> {
    transactions: (Transaction & { user: { name: string }, customer?: { name: string } })[];
    total_sales: number;
    top_items: { item_name: string, total_qty: number, total_revenue: number }[];
    start_date: string;
    end_date: string;
}

export default function SalesReport({ transactions, total_sales, top_items, start_date, end_date }: PageProps<SalesProps>) {
    const { post, processing } = useForm({
        reason: '',
    });

    const [startDate, setStartDate] = useState(start_date);
    const [endDate, setEndDate] = useState(end_date);

    const handleFilter = () => {
        // Simple reload with query params
        window.location.href = route('reports.sales', { start_date: startDate, end_date: endDate });
    };

    const handleExport = () => {
        window.open(route('reports.sales.export', { start_date: startDate, end_date: endDate }), '_blank');
    };

    const handleVoid = (id: number) => {
        const reason = prompt('Enter reason for voiding:');
        if (!reason || reason.length < 5) {
            toast.error('Reason is required (min 5 chars).');
            return;
        }

        post(route('pos.void', id), {
            onSuccess: () => toast.success('Transaction voided successfully'),
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Sales Report</h2>}
        >
            <Head title="Sales Report" />
            <Toaster position="top-right" richColors />

            <div className="py-6 px-4 max-w-7xl mx-auto space-y-6">
                {/* Filters */}
                <Card className="border-none shadow-md">
                    <CardContent className="p-4 flex flex-col md:flex-row items-end gap-4">
                        <div className="space-y-1 flex-1">
                            <label className="text-xs font-medium">Start Date</label>
                            <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        </div>
                        <div className="space-y-1 flex-1">
                            <label className="text-xs font-medium">End Date</label>
                            <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                        </div>
                        <div className="flex gap-2">
                            <Button onClick={handleFilter}>Filter</Button>
                            <Button variant="outline" onClick={handleExport}>Export Excel</Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-primary text-primary-foreground shadow-lg border-none">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium opacity-80">Total Revenue</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black">Rp {total_sales.toLocaleString()}</div>
                            <div className="flex items-center gap-1 mt-2 text-xs opacity-80">
                                <TrendingUp className="h-3 w-3" />
                                <span>Based on paid transactions</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg border-none col-span-1 md:col-span-2">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium opacity-80 flex items-center gap-2">
                                <TrendingUp className="h-4 w-4" /> Top Selling Products
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {top_items.map((item, idx) => (
                                    <div key={idx} className="p-3 bg-muted/30 rounded-lg border border-primary/10">
                                        <p className="text-[10px] text-muted-foreground uppercase font-bold truncate">{item.item_name}</p>
                                        <div className="flex justify-between items-end mt-1">
                                            <span className="text-lg font-black">{item.total_qty}</span>
                                            <span className="text-[10px] opacity-70">pcs</span>
                                        </div>
                                    </div>
                                ))}
                                {top_items.length === 0 && <p className="text-xs text-muted-foreground italic col-span-4">No data for this range.</p>}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-none shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5" /> Transaction History
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Code</TableHead>
                                    <TableHead>Cashier</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                                            No transactions found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    transactions.map(trx => (
                                        <TableRow key={trx.id}>
                                            <TableCell className="text-xs">{new Date(trx.created_at).toLocaleString()}</TableCell>
                                            <TableCell className="font-mono text-xs">{trx.transaction_code}</TableCell>
                                            <TableCell className="text-sm">{trx.user.name}</TableCell>
                                            <TableCell className="font-bold">Rp {parseFloat(trx.total_amount).toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge variant={trx.status === 'PAID' ? 'secondary' : 'destructive'}>
                                                    {trx.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {trx.status === 'PAID' && (
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-destructive hover:bg-destructive/10"
                                                        onClick={() => handleVoid(trx.id)}
                                                        disabled={processing}
                                                    >
                                                        <Ban className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
