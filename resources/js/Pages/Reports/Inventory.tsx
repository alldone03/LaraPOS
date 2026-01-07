import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { PageProps, Item } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { ScrollArea } from '@/Components/ui/scroll-area';
import { PackageSearch, AlertTriangle, ArrowRightLeft, Image as ImageIcon } from 'lucide-react';

interface InventoryReportProps extends Record<string, unknown> {
    low_stock_items: Item[];
    movements: {
        data: any[];
        links: any[];
    };
}

export default function InventoryReport({ low_stock_items, movements }: PageProps<InventoryReportProps>) {
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Inventory Analysis</h2>}
        >
            <Head title="Inventory Report" />

            <div className="py-6 px-4 max-w-7xl mx-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Low Stock Alert */}
                    <Card className="border-none shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-destructive" /> Low Stock Alerts
                            </CardTitle>
                            <Badge variant="destructive">{low_stock_items.length}</Badge>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-64">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-[60px]">Image</TableHead>
                                            <TableHead>Item</TableHead>
                                            <TableHead>Current</TableHead>
                                            <TableHead>Min</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {low_stock_items.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={3} className="text-center py-8 text-muted-foreground italic">
                                                    All items are well stocked.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            low_stock_items.map(item => (
                                                <TableRow key={item.id}>
                                                    <TableCell>
                                                        {item.image_path ? (
                                                            <img src={'/' + item.image_path} alt={item.name} className="h-8 w-8 object-cover rounded shadow-sm" />
                                                        ) : (
                                                            <div className="h-8 w-8 bg-muted flex items-center justify-center rounded">
                                                                <ImageIcon className="h-3 w-3 text-muted-foreground" />
                                                            </div>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="font-medium text-sm">{item.name}</TableCell>
                                                    <TableCell className="text-destructive font-black">{item.current_stock}</TableCell>
                                                    <TableCell className="text-muted-foreground text-xs">{item.min_stock_level}</TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </ScrollArea>
                        </CardContent>
                    </Card>

                    {/* Quick Stats */}
                    <Card className="border-none shadow-lg bg-secondary/20">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                                <PackageSearch className="h-5 w-5" /> Summary
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-background rounded-lg text-center">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Low Stock Items</p>
                                    <p className="text-3xl font-black text-destructive">{low_stock_items.length}</p>
                                </div>
                                <div className="p-4 bg-background rounded-lg text-center">
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Product Types</p>
                                    <p className="text-3xl font-black">--</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Audit Trail */}
                <Card className="border-none shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <ArrowRightLeft className="h-5 w-5" /> Stock Audit Trail
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[60px]">Image</TableHead>
                                    <TableHead>Timestamp</TableHead>
                                    <TableHead>Item</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Change</TableHead>
                                    <TableHead>Reference/Reason</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {movements.data.map(m => (
                                    <TableRow key={m.id}>
                                        <TableCell>
                                            {m.item.image_path ? (
                                                <img src={'/' + m.item.image_path} alt={m.item.name} className="h-8 w-8 object-cover rounded shadow-sm" />
                                            ) : (
                                                <div className="h-8 w-8 bg-muted flex items-center justify-center rounded">
                                                    <ImageIcon className="h-3 w-3 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</TableCell>
                                        <TableCell className="font-medium">{m.item.name}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="text-[10px]">{m.type}</Badge>
                                        </TableCell>
                                        <TableCell className={m.quantity > 0 ? 'text-green-600 font-bold' : 'text-destructive font-bold'}>
                                            {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                                        </TableCell>
                                        <TableCell className="text-sm italic text-muted-foreground">
                                            {m.reason || '-'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

