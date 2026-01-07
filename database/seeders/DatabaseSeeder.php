<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Item;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Users
        $users = [
            ['name' => 'Owner Al', 'email' => 'owner@pos.com', 'role' => 'OWNER'],
            ['name' => 'Manager Bo', 'email' => 'manager@pos.com', 'role' => 'MANAGER'],
            ['name' => 'Cashier Cy', 'email' => 'cashier@pos.com', 'role' => 'CASHIER'],
            ['name' => 'Warehouse Di', 'email' => 'warehouse@pos.com', 'role' => 'WAREHOUSE'],
        ];

        foreach ($users as $u) {
            User::updateOrCreate(['email' => $u['email']], [
                'name' => $u['name'],
                'password' => Hash::make('password'),
                'role' => $u['role'],
            ]);
        }

        // 2. Create Items
        $items = [
            ['name' => 'Indomie Goreng', 'sku' => 'IND-01', 'barcode' => '8998866200225', 'type' => 'PRODUCT', 'price' => 3500, 'current_stock' => 50, 'min_stock_level' => 10],
            ['name' => 'Mineral Water 600ml', 'sku' => 'AQUA-01', 'barcode' => '8886008101039', 'type' => 'PRODUCT', 'price' => 5000, 'current_stock' => 100, 'min_stock_level' => 20],
            ['name' => 'Coca Cola 330ml', 'sku' => 'COKE-01', 'barcode' => '8992741113014', 'type' => 'PRODUCT', 'price' => 7500, 'current_stock' => 5, 'min_stock_level' => 10], // low stock
            ['name' => 'WIFI Voucher 1h', 'sku' => 'SRV-01', 'barcode' => null, 'type' => 'SERVICE', 'price' => 2000, 'current_stock' => 0, 'min_stock_level' => 0],
            ['name' => 'Printing A4 Black', 'sku' => 'SRV-02', 'barcode' => null, 'type' => 'SERVICE', 'price' => 1000, 'current_stock' => 0, 'min_stock_level' => 0],
        ];

        foreach ($items as $i) {
            Item::updateOrCreate(['sku' => $i['sku']], $i);
        }
    }
}
