import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Item, PageProps } from '@/types';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ScrollArea } from '@/Components/ui/scroll-area';
import { Badge } from '@/Components/ui/badge';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, ScanLine, UserPlus, X, Search as SearchIcon, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { toast, Toaster } from 'sonner';
import { Customer, Category } from '@/types';

interface CartItem extends Item {
    quantity: number;
}

export default function POS({ items, customers, categories }: PageProps<{ items: Item[], customers: Customer[], categories: Category[] }>) {
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false);
    const [customerSearchTerm, setCustomerSearchTerm] = useState('');
    const [cashReceived, setCashReceived] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [discountAmount, setDiscountAmount] = useState('');
    const searchInputRef = useRef<HTMLInputElement>(null);

    const filteredItems = useMemo(() => {
        return items.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.barcode?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [items, searchTerm]);

    const addToCart = (item: Item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                if (item.type === 'PRODUCT' && existing.quantity >= item.current_stock) {
                    toast.error(`Out of stock for ${item.name}`);
                    return prev;
                }
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
        setSearchTerm('');
        searchInputRef.current?.focus();
    };

    const removeFromCart = (itemId: number) => {
        setCart(prev => prev.filter(i => i.id !== itemId));
    };

    const filteredCustomers = useMemo(() => {
        return customers.filter(c =>
            c.name.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
            (c.phone && c.phone.includes(customerSearchTerm))
        );
    }, [customers, customerSearchTerm]);

    const updateQty = (itemId: number, delta: number) => {
        setCart(prev => prev.map(i => {
            if (i.id === itemId) {
                const newQty = i.quantity + delta;
                if (newQty < 1) return i;
                if (i.type === 'PRODUCT' && newQty > i.current_stock) {
                    toast.error(`Not enough stock for ${i.name}`);
                    return i;
                }
                return { ...i, quantity: newQty };
            }
            return i;
        }));
    };

    const total = useMemo(() => {
        return cart.reduce((acc, curr) => acc + (parseFloat(curr.price) * curr.quantity), 0);
    }, [cart]);

    const change = useMemo(() => {
        const received = parseFloat(cashReceived) || 0;
        const discount = parseFloat(discountAmount) || 0;
        return Math.max(0, received - (total - discount));
    }, [cashReceived, total, discountAmount]);

    const { data, setData, post, processing, reset } = useForm({
        cart: [] as { id: number, quantity: number }[],
        cash_received: 0,
        customer_id: null as number | null,
        discount_amount: 0,
    });

    const customerForm = useForm({
        name: '',
        phone: '',
        email: '',
    });

    // Keep useForm data in sync with local state
    useEffect(() => {
        setData('cart', cart.map(i => ({ id: i.id, quantity: i.quantity })));
    }, [cart]);

    useEffect(() => {
        setData('cash_received', parseFloat(cashReceived) || 0);
    }, [cashReceived]);

    useEffect(() => {
        setData('customer_id', selectedCustomer?.id || null);
    }, [selectedCustomer]);

    useEffect(() => {
        setData('discount_amount', parseFloat(discountAmount) || 0);
    }, [discountAmount]);

    const [showReceipt, setShowReceipt] = useState(false);
    const [lastTransaction, setLastTransaction] = useState<any>(null);

    const handleCheckout = () => {
        if (data.cart.length === 0) {
            toast.error('Cart is empty.');
            return;
        }

        const discount = parseFloat(discountAmount) || 0;
        if (data.cash_received < (total - discount)) {
            toast.error('Insufficient cash received.');
            return;
        }

        post(route('pos.checkout'), {
            onSuccess: (page: any) => {
                toast.success('Transaction successful!');
                const tx = page.props.flash.transaction;
                if (tx) {
                    setLastTransaction(tx);
                    setShowReceipt(true);
                }
                setCart([]);
                setCashReceived('');
                setDiscountAmount('');
                setSelectedCustomer(null);
                setIsPaymentModalOpen(false);
                reset();
            },
            onError: (errors: any) => {
                toast.error(errors.message || 'Something went wrong.');
            }
        });
    };

    // Shortcut to focus search
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === '/') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Handle barcode scanner (simple implementation - assuming scanner sends ENTER)
    const handleSearchKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && filteredItems.length === 1) {
            addToCart(filteredItems[0]);
        }
    };

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">Point of Sale</h2>}
        >
            <Head title="POS" />
            <Toaster position="top-right" richColors />

            <div className="flex flex-col h-[calc(100vh-140px)] lg:flex-row gap-4 p-4">
                {/* Product Search & Grid */}
                <div className="flex-1 flex flex-col gap-4">
                    <Card className="shadow-lg border-none bg-background/60 backdrop-blur-md">
                        <CardHeader className="pb-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Input
                                    ref={searchInputRef}
                                    placeholder="Search product (Name / SKU / Barcode) or press [/]"
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleSearchKeyDown}
                                />
                                <ScanLine className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-[calc(100vh-280px)]">
                                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pr-4">
                                    {filteredItems.map(item => (
                                        <Card
                                            key={item.id}
                                            className="cursor-pointer hover:border-primary transition-all duration-200 group relative overflow-hidden h-52 flex flex-col"
                                            onClick={() => addToCart(item)}
                                        >
                                            <div className="h-28 overflow-hidden bg-muted">
                                                {item.image_path ? (
                                                    <img src={'/' + item.image_path} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center opacity-20">
                                                        <ScanLine className="h-8 w-8" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="p-3 flex-1 flex flex-col justify-between">
                                                <div>
                                                    <CardTitle className="text-sm font-bold line-clamp-2">{item.name}</CardTitle>
                                                    <p className="text-xs text-muted-foreground mt-1">SKU: {item.sku || '-'}</p>
                                                </div>
                                                <div className="flex justify-between items-end mt-2">
                                                    <span className="text-sm font-bold text-primary">Rp {parseFloat(item.price).toLocaleString()}</span>
                                                    {item.type === 'PRODUCT' && (
                                                        <Badge variant={item.current_stock < 5 ? "destructive" : "secondary"} className="text-[10px]">
                                                            {item.current_stock} pcs
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </Card>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>
                </div>

                {/* Cart Panel */}
                <div className="w-full lg:w-96 flex flex-col gap-4">
                    <Card className="flex-1 flex flex-col shadow-xl border-none">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 bg-primary/5">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <ShoppingCart className="h-5 w-5" /> Cart
                            </CardTitle>
                            <Badge variant="outline">{cart.length} Items</Badge>
                        </CardHeader>
                        <CardContent className="flex-1 p-0">
                            <ScrollArea className="h-[calc(100vh-420px)] border-b">
                                {cart.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted-foreground opacity-50">
                                        <ShoppingCart className="h-12 w-12 mb-2" />
                                        <p>Cart is empty</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-border">
                                        {cart.map(item => (
                                            <div key={item.id} className="p-3 flex flex-col gap-2 hover:bg-muted/30">
                                                <div className="flex justify-between items-start">
                                                    <div className="max-w-[180px]">
                                                        <p className="font-medium text-sm line-clamp-2">{item.name}</p>
                                                        <p className="text-xs text-muted-foreground">Rp {parseFloat(item.price).toLocaleString()}</p>
                                                    </div>
                                                    <p className="font-bold text-sm">Rp {(parseFloat(item.price) * item.quantity).toLocaleString()}</p>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-1">
                                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id, -1)}>
                                                            <Minus className="h-3 w-3" />
                                                        </Button>
                                                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id, 1)}>
                                                            <Plus className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => removeFromCart(item.id)}>
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                        </CardContent>
                        <CardFooter className="p-4 flex flex-col gap-3 bg-muted/20">
                            {/* Customer Selection */}
                            <div className="w-full flex gap-2">
                                <Button
                                    variant="outline"
                                    className="flex-1 justify-between text-xs h-9"
                                    onClick={() => setIsCustomerSearchOpen(true)}
                                >
                                    <div className="flex items-center gap-2 truncate">
                                        <UserPlus className="h-3 w-3" />
                                        {selectedCustomer ? selectedCustomer.name : "Select Customer..."}
                                    </div>
                                </Button>
                                {selectedCustomer && (
                                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setSelectedCustomer(null)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>

                            <div className="w-full space-y-2">
                                <div className="flex justify-between text-sm text-muted-foreground">
                                    <span>Subtotal</span>
                                    <span>Rp {total.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm text-muted-foreground">
                                    <span>Discount</span>
                                    <Input
                                        type="number"
                                        className="h-7 w-24 text-right"
                                        placeholder="0"
                                        value={discountAmount}
                                        onChange={e => setDiscountAmount(e.target.value)}
                                    />
                                </div>
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary font-black">
                                        Rp {(total - (parseFloat(discountAmount) || 0)).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
                                <DialogTrigger asChild>
                                    <Button className="w-full h-12 text-lg font-bold" disabled={cart.length === 0}>
                                        <CreditCard className="mr-2 h-5 w-5" /> PAY
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                        <DialogTitle>Complete Payment</DialogTitle>
                                        <DialogDescription>
                                            Enter the amount of cash received from the customer.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="flex flex-col gap-4 py-4">
                                        <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                                            <span className="font-medium">Total Amount Due</span>
                                            <span className="text-2xl font-black text-primary">Rp {total.toLocaleString()}</span>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Cash Received</label>
                                            <Input
                                                type="number"
                                                placeholder="0"
                                                className="text-2xl h-14 font-bold text-center"
                                                autoFocus
                                                value={cashReceived}
                                                onChange={(e) => setCashReceived(e.target.value)}
                                            />
                                        </div>
                                        <div className="flex justify-between items-center p-3 border rounded-lg">
                                            <span className="font-medium text-muted-foreground">Change</span>
                                            <span className="text-xl font-bold text-green-600">Rp {change.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button
                                            className="w-full h-12 text-lg font-bold"
                                            onClick={handleCheckout}
                                            disabled={processing || parseFloat(cashReceived) < total}
                                        >
                                            {processing ? "Processing..." : "CONFIRM PAYMENT"}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardFooter>
                    </Card>
                </div>
            </div>

            {/* Receipt Modal */}
            <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
                <DialogContent className="sm:max-w-md bg-white text-black p-0 overflow-hidden">
                    <div className="p-6 space-y-4 font-mono text-sm">
                        <div className="text-center space-y-1">
                            <h3 className="text-xl font-bold uppercase tracking-wider">Universal POS</h3>
                            <p>Receipt #{lastTransaction?.transaction_code}</p>
                            <p className="text-xs opacity-70">{lastTransaction && new Date(lastTransaction.created_at).toLocaleString()}</p>
                        </div>

                        <div className="border-t border-b border-dashed py-4 space-y-2">
                            {lastTransaction?.items.map((item: any, idx: number) => (
                                <div key={idx} className="flex justify-between">
                                    <div className="flex-1 pr-4">
                                        <p>{item.item_name_snapshot}</p>
                                        <p className="text-xs opacity-70">{item.quantity} x {parseFloat(item.price_at_sale).toLocaleString()}</p>
                                    </div>
                                    <p className="font-bold">Rp {parseFloat(item.subtotal).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-1">
                            <div className="flex justify-between text-lg font-black border-b border-double pb-1">
                                <span>TOTAL</span>
                                <span>Rp {lastTransaction && parseFloat(lastTransaction.total_amount).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between pt-1">
                                <span>CASH</span>
                                <span>Rp {lastTransaction && parseFloat(lastTransaction.cash_received).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>CHANGE</span>
                                <span>Rp {lastTransaction && parseFloat(lastTransaction.cash_change).toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="text-center pt-6 space-y-2">
                            <p className="text-xs italic">Thank you for your purchase!</p>
                            <div className="flex gap-2">
                                <Button className="flex-1" onClick={() => setShowReceipt(false)}>Close</Button>
                                <Button variant="outline" className="flex-1" onClick={() => window.print()}>
                                    Print Receipt
                                </Button>
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Customer Search Dialog */}
            <Dialog open={isCustomerSearchOpen} onOpenChange={setIsCustomerSearchOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Search Customer</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="relative">
                            <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or phone..."
                                className="pl-10"
                                value={customerSearchTerm}
                                onChange={e => setCustomerSearchTerm(e.target.value)}
                            />
                        </div>
                        <ScrollArea className="h-64 border rounded-md">
                            <div className="divide-y divide-border">
                                {filteredCustomers.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                        No customer found.
                                        <Button
                                            variant="link"
                                            size="sm"
                                            className="block mx-auto mt-2"
                                            onClick={() => {
                                                setIsCustomerSearchOpen(false);
                                                setIsCustomerModalOpen(true);
                                            }}
                                        >
                                            Add New Customer
                                        </Button>
                                    </div>
                                ) : (
                                    filteredCustomers.map(c => (
                                        <div
                                            key={c.id}
                                            className="p-3 hover:bg-muted cursor-pointer flex justify-between items-center"
                                            onClick={() => {
                                                setSelectedCustomer(c);
                                                setIsCustomerSearchOpen(false);
                                            }}
                                        >
                                            <div>
                                                <p className="font-medium text-sm">{c.name}</p>
                                                <p className="text-xs text-muted-foreground">{c.phone || 'No phone'}</p>
                                            </div>
                                            {selectedCustomer?.id === c.id && <Check className="h-4 w-4 text-primary" />}
                                        </div>
                                    ))
                                )}
                            </div>
                        </ScrollArea>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Add Customer Modal */}
            <Dialog open={isCustomerModalOpen} onOpenChange={setIsCustomerModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Customer</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Name</label>
                            <Input
                                value={customerForm.data.name}
                                onChange={e => customerForm.setData('name', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Phone</label>
                            <Input
                                value={customerForm.data.phone}
                                onChange={e => customerForm.setData('phone', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Email</label>
                            <Input
                                type="email"
                                value={customerForm.data.email}
                                onChange={e => customerForm.setData('email', e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            disabled={customerForm.processing}
                            onClick={() => {
                                customerForm.post(route('customers.store'), {
                                    onSuccess: (page: any) => {
                                        toast.success('Customer added');
                                        setIsCustomerModalOpen(false);
                                        // The backend returns the customer in flash data or we just rely on the prop update
                                        customerForm.reset();
                                    }
                                });
                            }}
                        >
                            Save Customer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout >
    );
}
