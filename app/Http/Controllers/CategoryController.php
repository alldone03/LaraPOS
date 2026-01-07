<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CategoryController extends Controller
{
    public function store(Request $request)
    {
        Gate::authorize('edit-price'); // Reusing this for item-related management

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
        ]);

        Category::create($validated);

        return redirect()->back()->with('message', 'Category created successfully.');
    }

    public function destroy(Category $category)
    {
        Gate::authorize('edit-price');
        $category->delete();
        return redirect()->back()->with('message', 'Category deleted successfully.');
    }
}
