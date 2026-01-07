<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function sales(Request $request)
    {
        Gate::authorize('view-reports');

        $startDate = $request->input('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->input('end_date', now()->endOfMonth()->toDateString());

        $transactions = Transaction::latest()
            ->with(['user', 'customer'])
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->get();

        $totalSales = Transaction::where('status', 'PAID')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->sum('total_amount');

        // Top selling items logic
        $topItems = \App\Models\TransactionItem::select('item_id', 'item_name_snapshot as item_name')
            ->selectRaw('SUM(quantity) as total_qty')
            ->selectRaw('SUM(subtotal) as total_revenue')
            ->whereHas('transaction', function($q) use ($startDate, $endDate) {
                $q->where('status', 'PAID')
                  ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
            })
            ->groupBy('item_id', 'item_name_snapshot')
            ->orderByDesc('total_qty')
            ->limit(4)
            ->get();

        return Inertia::render('Reports/Sales', [
            'transactions' => $transactions,
            'total_sales' => (float) $totalSales,
            'top_items' => $topItems,
            'start_date' => $startDate,
            'end_date' => $endDate,
        ]);
    }

    public function inventory()
    {
        Gate::authorize('stock-in');

        return Inertia::render('Reports/Inventory', [
            'low_stock_items' => \App\Models\Item::where('type', 'PRODUCT')
                ->whereRaw('current_stock <= min_stock_level')
                ->get(),
            'movements' => StockMovement::with('item')->latest()->paginate(20),
        ]);
    }

    public function profitLoss()
    {
        Gate::authorize('view-pnl');

        // Simple P/L: Sales - Cost (if we had cost, but for now just sales summary)
        $salesData = Transaction::where('status', 'PAID')
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(total_amount) as total'))
            ->groupBy('date')
            ->get();

        return Inertia::render('Reports/ProfitLoss', [
            'sales_data' => $salesData,
        ]);
    }
}
