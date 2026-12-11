<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index()
    {
        return CategoryResource::collection(Category::withCount('items')->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $category = Category::create($this->validated($request));

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    public function update(Request $request, Category $category)
    {
        $category->update($this->validated($request, $category));

        return new CategoryResource($category);
    }

    public function destroy(Category $category)
    {
        abort_if($category->items()->exists(), 422, 'This category is still used by item reports.');

        $category->delete();

        return response()->noContent();
    }

    private function validated(Request $request, ?Category $category = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:50', Rule::unique('categories')->ignore($category)],
            'icon' => ['required', Rule::in(Category::ICONS)],
        ]);

        $slug = Str::slug($data['name']) ?: 'category';
        $taken = Category::where('slug', $slug)->when($category, fn ($q) => $q->whereKeyNot($category->id))->exists();

        return [...$data, 'slug' => $taken ? $slug.'-'.Str::lower(Str::random(4)) : $slug];
    }
}
