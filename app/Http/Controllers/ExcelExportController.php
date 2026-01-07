<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExcelExportController extends Controller
{
    public function exportSales(Request $request)
    {
        $transactions = Transaction::with(['user', 'customer', 'items'])
            ->whereBetween('created_at', [
                $request->start_date . ' 00:00:00',
                $request->end_date . ' 23:59:59'
            ])
            ->get();

        $response = new StreamedResponse(function () use ($transactions) {
            $handle = fopen('php://output', 'w');
            
            // CSV Header
            fputcsv($handle, [
                'Date', 'Transaction Code', 'User', 'Customer', 'Subtotal', 'Discount', 'Total', 'Status'
            ]);

            foreach ($transactions as $tx) {
                // Calculate original subtotal from items or transaction total + discount
                $subtotal = $tx->total_amount + $tx->discount_amount;
                
                fputcsv($handle, [
                    $tx->created_at->format('Y-m-d H:i'),
                    $tx->transaction_code,
                    $tx->user->name,
                    $tx->customer ? $tx->customer->name : '-',
                    $subtotal,
                    $tx->discount_amount,
                    $tx->total_amount,
                    $tx->status
                ]);
            }

            fclose($handle);
        });

        $response->headers->set('Content-Type', 'text/csv');
        $response->headers->set('Content-Disposition', 'attachment; filename="sales_report_' . date('Ymd_His') . '.csv"');

        return $response;
    }
}
