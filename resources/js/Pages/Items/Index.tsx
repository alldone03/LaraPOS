import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { Item, PageProps } from '@/types';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Badge } from '@/Components/ui/badge';
import { Tag, Plus, Pencil, Trash2, Package, Search, Image as ImageIcon, FolderTree } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { Category } from '@/types';

export default function ItemsIndex({ items, categories, can_edit }: PageProps<{ items: Item[], categories: Category[], can_edit: boolean }>) {
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Item | null>(null);

    const { data, setData, post, put, delete: destroy, processing, reset, errors } = useForm({
        name: '',
        sku: '',
        barcode: '',
        type: 'PRODUCT' as 'PRODUCT' | 'SERVICE',
        price: '',
        min_stock_level: 0,
        is_active: true,
        image: null as File | null,
        category_id: '' as string | number,
    });

    const categoryForm = useForm({
        name: '',
    });

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingItem) {
            router.post(route('items.update', editingItem.id), {
                _method: 'put',
                ...data
            }, {
                forceFormData: true,
                onSuccess: () => {
                    toast.success('Item updated successfully');
                    setIsEditModalOpen(false);
                    setEditingItem(null);
                    reset();
                }
            });
        } else {
            post(route('items.store'), {
                forceFormData: true,
                onSuccess: () => {
                    toast.success('Item created successfully');
                    setIsEditModalOpen(false);
                    reset();
                }
            });
        }
    };

    const openEditModal = (item: Item) => {
        setEditingItem(item);
        setData({
            name: item.name,
            sku: item.sku || '',
            barcode: item.barcode || '',
            type: item.type,
            price: item.price,
            min_stock_level: item.min_stock_level || 0,
            is_active: item.is_active,
            image: null,
            category_id: item.category_id || '',
        });
        setIsEditModalOpen(true);
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this item?')) {
            destroy(route('items.destroy', id), {
                onSuccess: () => toast.success('Item deleted successfully')
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Product & Services</h2>}
        >
            <Head title="Items" />
            <Toaster position="top-right" richColors />

            <div className="py-6 px-4 max-w-7xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search items..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    {can_edit && (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsCategoryModalOpen(true)}>
                                <FolderTree className="mr-2 h-4 w-4" /> Categories
                            </Button>
                            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                                <DialogTrigger asChild>
                                    <Button onClick={() => { setEditingItem(null); reset(); }}>
                                        <Plus className="mr-2 h-4 w-4" /> Add Item
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[500px]">
                                    <form onSubmit={handleSubmit}>
                                        <DialogHeader>
                                            <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                                            <DialogDescription>
                                                Enter the details for your product or service.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">Name</label>
                                                <Input value={data.name} onChange={e => setData('name', e.target.value)} />
                                                {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">SKU</label>
                                                    <Input value={data.sku} onChange={e => setData('sku', e.target.value)} />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Barcode</label>
                                                    <Input value={data.barcode} onChange={e => setData('barcode', e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Type</label>
                                                    <select
                                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                        value={data.type}
                                                        onChange={e => setData('type', e.target.value as any)}
                                                    >
                                                        <option value="PRODUCT">PRODUCT</option>
                                                        <option value="SERVICE">SERVICE</option>
                                                    </select>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium">Category</label>
                                                    <select
                                                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                        value={data.category_id}
                                                        onChange={e => setData('category_id', e.target.value)}
                                                    >
                                                        <option value="">No Category</option>
                                                        {categories.map(c => (
                                                            <option key={c.id} value={c.id}>{c.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">Price (Rp)</label>
                                                <Input type="number" value={data.price} onChange={e => setData('price', e.target.value)} />
                                            </div>
                                            {data.type === 'PRODUCT' && (
                                                <div className="space-y-2">
                                                    <label className="text-sm font-medium text-destructive">Minimum Stock Level</label>
                                                    <Input type="number" value={data.min_stock_level} onChange={e => setData('min_stock_level', parseInt(e.target.value))} />
                                                </div>
                                            )}
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium">Item Photo (WebP)</label>
                                                <Input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => setData('image', e.target.files ? e.target.files[0] : null)}
                                                />
                                                <p className="text-[10px] text-muted-foreground italic">Will be converted to WebP automatically.</p>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit" disabled={processing}>
                                                {editingItem ? 'Save Changes' : 'Create Item'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    )}
                </div>

                <Card className="border-none shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" /> All Items
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">Image</TableHead>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Category</TableHead>
                                    <TableHead>SKU / Barcode</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredItems.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center h-24 text-muted-foreground">
                                            No items found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredItems.map(item => (
                                        <TableRow key={item.id} className="group">
                                            <TableCell>
                                                {item.image_path ? (
                                                    <img src={'/' + item.image_path} alt={item.name} className="h-10 w-10 object-cover rounded shadow-sm" />
                                                ) : (
                                                    <div className="h-10 w-10 bg-muted flex items-center justify-center rounded">
                                                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell>
                                                {item.category ? <Badge variant="secondary">{item.category.name}</Badge> : <span className="text-muted-foreground text-xs italic">Uncategorized</span>}
                                            </TableCell>
                                            <TableCell>
                                                <div className="text-xs space-y-1">
                                                    <p className="text-muted-foreground">SKU: {item.sku || '-'}</p>
                                                    <p className="text-muted-foreground">BC: {item.barcode || '-'}</p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{item.type}</Badge>
                                            </TableCell>
                                            <TableCell>Rp {parseFloat(item.price).toLocaleString()}</TableCell>
                                            <TableCell>
                                                {item.type === 'PRODUCT' ? (
                                                    <div className="flex items-center gap-2">
                                                        <span className={item.current_stock <= item.min_stock_level ? 'text-destructive font-bold' : ''}>
                                                            {item.current_stock}
                                                        </span>
                                                        {item.current_stock <= item.min_stock_level && (
                                                            <Badge variant="destructive" className="text-[10px]">Low</Badge>
                                                        )}
                                                    </div>
                                                ) : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={item.is_active ? "secondary" : "outline"}>
                                                    {item.is_active ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {can_edit && (
                                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => openEditModal(item)}>
                                                            <Pencil className="h-3 w-3" />
                                                        </Button>
                                                        <Button variant="outline" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(item.id)}>
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                {/* Categories Management Dialog */}
                <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Manage Categories</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    categoryForm.post(route('categories.store'), {
                                        onSuccess: () => {
                                            categoryForm.reset();
                                            toast.success('Category added');
                                        }
                                    });
                                }}
                                className="flex gap-2"
                            >
                                <Input
                                    placeholder="New category name..."
                                    value={categoryForm.data.name}
                                    onChange={e => categoryForm.setData('name', e.target.value)}
                                />
                                <Button disabled={categoryForm.processing}>Add</Button>
                            </form>
                            <div className="border rounded-md">
                                <Table>
                                    <TableBody>
                                        {categories.map(c => (
                                            <TableRow key={c.id}>
                                                <TableCell>{c.name}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive"
                                                        onClick={() => {
                                                            if (confirm('Delete category?')) {
                                                                // Use delete directly from inertia or just custom
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </AuthenticatedLayout>
    );
}
