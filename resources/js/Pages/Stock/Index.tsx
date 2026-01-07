import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Item, PageProps } from '@/types';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { Package, History, ArrowUpCircle, Image as ImageIcon } from 'lucide-react';
import { toast, Toaster } from 'sonner';

interface StockInboundProps extends Record<string, unknown> {
    items: Item[];
    movements: any[];
}

export default function StockIndex({ items, movements }: PageProps<StockInboundProps>) {
    const { data, setData, post, processing, reset, errors } = useForm({
        item_id: '',
        quantity: '',
        type: 'IN' as 'IN' | 'ADJUSTMENT',
        reason: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('stock.store'), {
            onSuccess: () => {
                toast.success('Stock updated successfully');
                reset();
            }
        });
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Inventory Inbound</h2>}
        >
            <Head title="Stock" />
            <Toaster position="top-right" richColors />

            <div className="py-6 px-4 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Stock In Form */}
                <div className="lg:col-span-1">
                    <Card className="shadow-lg border-none h-fit">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ArrowUpCircle className="h-5 w-5 text-green-500" /> New Movement
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Select Product</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                        value={data.item_id}
                                        onChange={e => setData('item_id', e.target.value)}
                                    >
                                        <option value="">Select an item...</option>
                                        {items.map(item => (
                                            <option key={item.id} value={item.id}>{item.name} (Cur: {item.current_stock})</option>
                                        ))}
                                    </select>
                                    {errors.item_id && <p className="text-xs text-destructive">{errors.item_id}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">
                                            {data.type === 'ADJUSTMENT' ? 'Final Stock Count' : 'Quantity'}
                                        </label>
                                        <Input
                                            type="number"
                                            placeholder={data.type === 'ADJUSTMENT' ? 'Target stock' : 'e.g. 10'}
                                            value={data.quantity}
                                            onChange={e => setData('quantity', e.target.value)}
                                        />
                                        {data.type === 'ADJUSTMENT' && (
                                            <p className="text-[10px] text-blue-600 italic">This will set the stock to exactly this number.</p>
                                        )}
                                        {errors.quantity && <p className="text-xs text-destructive">{errors.quantity}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Type</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                            value={data.type}
                                            onChange={e => setData('type', e.target.value as any)}
                                        >
                                            <option value="IN">RESTOCK (IN)</option>
                                            <option value="ADJUSTMENT">ADJUSTMENT</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Reason / Reference</label>
                                    <Input placeholder="Invoice # or reason" value={data.reason} onChange={e => setData('reason', e.target.value)} />
                                </div>

                                <Button className="w-full h-11" disabled={processing}>
                                    PROCESS MOVEMENT
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* History Table */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="shadow-lg border-none">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <History className="h-5 w-5" /> Recent Movements
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px]">Image</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Item</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Qty</TableHead>
                                        <TableHead>Reference</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {movements.map(m => (
                                        <TableRow key={m.id}>
                                            <TableCell>
                                                {m.item.image_path ? (
                                                    <img src={'/' + m.item.image_path} alt={m.item.name} className="h-10 w-10 object-cover rounded shadow-sm" />
                                                ) : (
                                                    <div className="h-10 w-10 bg-muted flex items-center justify-center rounded">
                                                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-xs">{new Date(m.created_at).toLocaleString()}</TableCell>
                                            <TableCell className="font-medium text-sm">{m.item.name}</TableCell>
                                            <TableCell>
                                                <Badge variant={m.type === 'IN' || m.type === 'VOID_IN' ? 'secondary' : 'outline'} className="text-[10px]">
                                                    {m.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className={m.quantity > 0 ? 'text-green-600 font-bold' : 'text-destructive font-bold'}>
                                                {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground italic">{m.reason || '-'}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
