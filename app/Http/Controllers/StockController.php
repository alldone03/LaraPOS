<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Services\StockService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Gate;

class StockController extends Controller
{
    protected $stockService;

    public function __construct(StockService $stockService)
    {
        $this->stockService = $stockService;
    }

    public function index()
    {
        Gate::authorize('stock-in');

        return Inertia::render('Stock/Index', [
            'items' => Item::where('type', 'PRODUCT')->get(),
            'movements' => \App\Models\StockMovement::with('item')->latest()->limit(50)->get(),
        ]);
    }

    public function store(Request $request)
    {
        Gate::authorize('stock-in');

        $validated = $request->validate([
            'item_id' => 'required|exists:items,id',
            'quantity' => 'required|integer|min:1',
            'type' => 'required|in:IN,ADJUSTMENT',
            'reason' => 'nullable|string|max:255',
        ]);

        $item = Item::findOrFail($validated['item_id']);

        $this->stockService->recordMovement(
            $item,
            $validated['type'],
            $validated['quantity'],
            null,
            null,
            $validated['reason']
        );

        return redirect()->back()->with('message', 'Stock updated successfully.');
    }
}
