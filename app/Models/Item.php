<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Item extends Model
{
    protected $fillable = [
        'name', 'sku', 'barcode', 'type', 'price', 'is_active', 'min_stock_level', 'current_stock', 'image_path', 'category_id'
    ];

    public function stockMovements()
    {
        return $this->hasMany(StockMovement::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function transactionItems()
    {
        return $this->hasMany(TransactionItem::class);
    }

    public function isProduct()
    {
        return $this->type === 'PRODUCT';
    }

    public function isService()
    {
        return $this->type === 'SERVICE';
    }
}
