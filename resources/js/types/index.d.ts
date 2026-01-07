export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'OWNER' | 'MANAGER' | 'CASHIER' | 'WAREHOUSE';
}

export interface Category {
    id: number;
    name: string;
}

export interface Customer {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
}

export interface Item {
    id: number;
    name: string;
    sku: string | null;
    barcode: string | null;
    type: 'PRODUCT' | 'SERVICE';
    price: string; // Decimal from Laravel
    is_active: boolean;
    current_stock: number;
    min_stock_level: number;
    image_path: string | null;
    category_id: number | null;
    category?: Category;
}

export interface Transaction {
    id: number;
    transaction_code: string;
    user_id: number;
    customer_id: number | null;
    total_amount: string;
    discount_amount: string;
    cash_received: string;
    cash_change: string;
    status: 'PAID' | 'VOID';
    void_reason: string | null;
    created_at: string;
    user: User;
    customer?: Customer;
    items: any[];
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash: {
        message: string | null;
        transaction?: Transaction & { items: any[] };
    };
};
