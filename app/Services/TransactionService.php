<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\Item;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Exception;

class TransactionService
{
    protected $stockService;

    public function __construct(StockService $stockService)
    {
        $this->stockService = $stockService;
    }

    /**
     * Process a new sale transaction.
     * $cartItems: array of ['id' => item_id, 'quantity' => quantity]
     */
    public function checkout(User $user, array $cartItems, float $cashReceived, ?int $customerId = null, float $discountAmount = 0)
    {
        return DB::transaction(function () use ($user, $cartItems, $cashReceived, $customerId, $discountAmount) {
            $totalAmount = 0;
            $itemsToProcess = [];

            // 1. Validate & calculate total
            foreach ($cartItems as $cartItem) {
                $item = Item::findOrFail($cartItem['id']);
                
                if (!$item->is_active) {
                    throw new Exception("Item {$item->name} is not active.");
                }

                if ($item->isProduct() && !$this->stockService->hasEnoughStock($item, $cartItem['quantity'])) {
                    throw new Exception("Insufficent stock for {$item->name}.");
                }

                $subtotal = $item->price * $cartItem['quantity'];
                $totalAmount += $subtotal;

                $itemsToProcess[] = [
                    'item' => $item,
                    'quantity' => $cartItem['quantity'],
                    'price' => $item->price,
                    'subtotal' => $subtotal
                ];
            }

            $netAmount = $totalAmount - $discountAmount;
            
            if ($cashReceived < $netAmount) {
                throw new Exception("Insufficient cash received.");
            }

            $cashChange = $cashReceived - $netAmount;

            // 2. Create Transaction record
            $transaction = Transaction::create([
                'transaction_code' => 'TRX-' . strtoupper(Str::random(10)),
                'user_id' => $user->id,
                'customer_id' => $customerId,
                'total_amount' => $netAmount,
                'discount_amount' => $discountAmount,
                'cash_received' => $cashReceived,
                'cash_change' => $cashChange,
                'status' => 'PAID',
            ]);

            // 3. Create Transaction Items & Record Stock Movements
            foreach ($itemsToProcess as $proc) {
                TransactionItem::create([
                    'transaction_id' => $transaction->id,
                    'item_id' => $proc['item']->id,
                    'item_name_snapshot' => $proc['item']->name,
                    'quantity' => $proc['quantity'],
                    'price_at_sale' => $proc['price'],
                    'subtotal' => $proc['subtotal'],
                ]);

                if ($proc['item']->isProduct()) {
                    $this->stockService->recordMovement(
                        $proc['item'],
                        'OUT',
                        $proc['quantity'],
                        $transaction->id,
                        Transaction::class,
                        "Sale transaction #{$transaction->transaction_code}"
                    );
                }
            }

            return $transaction;
        });
    }

    /**
     * Void a transaction.
     */
    public function void(Transaction $transaction, string $reason)
    {
        if ($transaction->status === 'VOID') {
            throw new Exception("Transaction is already voided.");
        }

        return DB::transaction(function () use ($transaction, $reason) {
            $transaction->update([
                'status' => 'VOID',
                'void_reason' => $reason,
            ]);

            // Reverse stock movements
            foreach ($transaction->items as $trxItem) {
                if ($trxItem->item->isProduct()) {
                    $this->stockService->recordMovement(
                        $trxItem->item,
                        'VOID_IN',
                        $trxItem->quantity,
                        $transaction->id,
                        Transaction::class,
                        "Void of transaction #{$transaction->transaction_code}. Reason: {$reason}"
                    );
                }
            }

            return $transaction;
        });
    }
}
