<?php

namespace App\Services;

use App\Models\Item;
use App\Models\StockMovement;
use Illuminate\Support\Facades\DB;

class StockService
{
    /**
     * Record a stock movement and update the item's current stock.
     */
    public function recordMovement(Item $item, string $type, int $quantity, $referenceId = null, $referenceType = null, $reason = null)
    {
        if (!$item->isProduct()) {
            return null;
        }

        return DB::transaction(function () use ($item, $type, $quantity, $referenceId, $referenceType, $reason) {
            $movement = StockMovement::create([
                'item_id' => $item->id,
                'type' => $type,
                'quantity' => $quantity,
                'reference_id' => $referenceId,
                'reference_type' => $referenceType,
                'reason' => $reason,
            ]);

            // Adjust item's current stock
            // IN/ADJUSTMENT(+) = positive, OUT/VOID_IN = depends on context but OUT is negative
            $adjustment = 0;
            switch ($type) {
                case 'IN':
                case 'VOID_IN':
                    $adjustment = $quantity;
                    break;
                case 'OUT':
                    $adjustment = -$quantity;
                    break;
                case 'ADJUSTMENT':
                    $adjustment = $quantity - $item->current_stock;
                    break;
            }

            $item->increment('current_stock', $adjustment);

            return $movement;
        });
    }

    /**
     * Check if item has enough stock.
     */
    public function hasEnoughStock(Item $item, int $requestedQuantity): bool
    {
        if (!$item->isProduct()) {
            return true;
        }

        return $item->current_stock >= $requestedQuantity;
    }

    /**
     * Get stock movement history for an item.
     */
    public function getHistory(Item $item)
    {
        return $item->stockMovements()->latest()->get();
    }
}
