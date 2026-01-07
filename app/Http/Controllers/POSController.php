<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Transaction;
use App\Services\TransactionService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Gate;
use Exception;

class POSController extends Controller
{
    protected $transactionService;

    public function __construct(TransactionService $transactionService)
    {
        $this->transactionService = $transactionService;
    }

    public function index()
    {
        Gate::authorize('perform-sale');

        return Inertia::render('POS/Index', [
            'items' => Item::where('is_active', true)->with('category')->get(),
            'categories' => \App\Models\Category::all(),
            'customers' => \App\Models\Customer::all(),
        ]);
    }

    public function checkout(Request $request)
    {
        Gate::authorize('perform-sale');

        $validated = $request->validate([
            'cart' => 'required|array|min:1',
            'cart.*.id' => 'required|exists:items,id',
            'cart.*.quantity' => 'required|integer|min:1',
            'cash_received' => 'required|numeric|min:0',
            'customer_id' => 'nullable|exists:customers,id',
            'discount_amount' => 'nullable|numeric|min:0',
        ]);

        try {
            $transaction = $this->transactionService->checkout(
                $request->user(),
                $validated['cart'],
                $validated['cash_received'],
                $validated['customer_id'] ?? null,
                $validated['discount_amount'] ?? 0
            );

            return redirect()->back()->with([
                'message' => 'Transaction successful.',
                'transaction' => $transaction->load('items')
            ]);
        } catch (Exception $e) {
            return redirect()->back()->withErrors(['message' => $e->getMessage()]);
        }
    }

    public function void(Request $request, Transaction $transaction)
    {
        Gate::authorize('void-transaction');

        $validated = $request->validate([
            'reason' => 'required|string|min:5',
        ]);

        try {
            $this->transactionService->void($transaction, $validated['reason']);
            return redirect()->back()->with('message', 'Transaction voided.');
        } catch (Exception $e) {
            return redirect()->back()->withErrors(['message' => $e->getMessage()]);
        }
    }
}
