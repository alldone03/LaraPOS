<?php

namespace App\Http\Controllers;

use App\Models\Item;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ItemController extends Controller
{
    public function index()
    {
        return Inertia::render('Items/Index', [
            'items' => Item::with('category')->get(),
            'categories' => \App\Models\Category::all(),
            'can_edit' => Gate::allows('edit-price'),
        ]);
    }

    public function store(Request $request)
    {
        Gate::authorize('edit-price');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'nullable|string|max:100|unique:items,sku',
            'barcode' => 'nullable|string|max:50|unique:items,barcode',
            'type' => 'required|in:PRODUCT,SERVICE',
            'price' => 'required|numeric|min:0',
            'min_stock_level' => 'integer|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $this->processImage($request->file('image'));
        }

        Item::create($validated);

        return redirect()->back()->with('message', 'Item created successfully.');
    }

    public function update(Request $request, Item $item)
    {
        Gate::authorize('edit-price');

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'nullable|string|max:100|unique:items,sku,' . $item->id,
            'barcode' => 'nullable|string|max:100|unique:items,barcode,' . $item->id,
            'type' => 'required|in:PRODUCT,SERVICE',
            'price' => 'required|numeric|min:0',
            'min_stock_level' => 'integer|min:0',
            'category_id' => 'nullable|exists:categories,id',
            'is_active' => 'boolean',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($item->image_path) {
                $oldPath = storage_path('app/public/' . str_replace('storage/', '', $item->image_path));
                if (file_exists($oldPath)) {
                    unlink($oldPath);
                }
            }
            $validated['image_path'] = $this->processImage($request->file('image'));
        }

        $item->update($validated);

        return redirect()->back()->with('message', 'Item updated successfully.');
    }

    public function destroy(Item $item)
    {
        Gate::authorize('edit-price');
        
        if ($item->image_path) {
            $oldPath = storage_path('app/public/' . str_replace('storage/', '', $item->image_path));
            if (file_exists($oldPath)) {
                unlink($oldPath);
            }
        }
        
        $item->delete();
        return redirect()->back()->with('message', 'Item deleted successfully.');
    }

    private function processImage($file)
    {
        $filename = Str::random(20) . '.webp';
        $directory = 'public/items';
        
        // Ensure directory exists in the storage/app/public/items
        $fullDirectoryPath = storage_path('app/' . $directory);
        if (!file_exists($fullDirectoryPath)) {
            mkdir($fullDirectoryPath, 0755, true);
        }

        $tempPath = $file->getRealPath();
        $targetPath = $fullDirectoryPath . DIRECTORY_SEPARATOR . $filename;

        // Convert to WebP using GD
        $info = getimagesize($tempPath);
        $mime = $info['mime'];

        switch ($mime) {
            case 'image/jpeg':
                $image = imagecreatefromjpeg($tempPath);
                break;
            case 'image/png':
                $image = imagecreatefrompng($tempPath);
                imagepalettetotruecolor($image);
                imagealphablending($image, true);
                imagesavealpha($image, true);
                break;
            case 'image/gif':
                $image = imagecreatefromgif($tempPath);
                break;
            case 'image/webp':
                $image = imagecreatefromwebp($tempPath);
                break;
            default:
                return null;
        }

        if (isset($image)) {
            imagewebp($image, $targetPath, 80);
            imagedestroy($image);
            return 'storage/items/' . $filename;
        }

        return null;
    }
}
