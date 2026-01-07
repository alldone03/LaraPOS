<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StockMovement extends Model
{
    protected $fillable = [
        'item_id', 'type', 'quantity', 'reference_id', 'reference_type', 'reason'
    ];

    public function item()
    {
        return $this->belongsTo(Item::class);
    }
}
