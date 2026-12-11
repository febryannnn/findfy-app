<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ItemRequest;
use App\Http\Resources\ItemResource;
use App\Models\Item;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ItemController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', Rule::in(Item::TYPES)],
            'status' => ['nullable', Rule::in(Item::STATUSES)],
            'category_id' => ['nullable', 'integer'],
            'mine' => ['nullable', 'boolean'],
        ]);

        $items = Item::query()
            ->with(['category', 'user'])
            ->filter($filters)
            ->when($request->boolean('mine'), fn ($q) => $q->where('user_id', $request->user()->id))
            ->latest()
            ->latest('id')
            ->paginate(12)
            ->withQueryString();

        return ItemResource::collection($items);
    }

    public function store(ItemRequest $request)
    {
        $data = $request->safe()->except(['image', 'remove_image']);

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('items', config('filesystems.uploads'));
        }

        $item = $request->user()->items()->create($data);

        return (new ItemResource($item->load(['category', 'user'])))->response()->setStatusCode(201);
    }

    public function show(Item $item)
    {
        return new ItemResource($item->load(['category', 'user', 'claims']));
    }

    public function update(ItemRequest $request, Item $item)
    {
        Gate::authorize('update', $item);

        $data = $request->safe()->except(['image', 'remove_image']);
        $oldImage = $item->image_path;

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('items', config('filesystems.uploads'));
        } elseif ($request->boolean('remove_image')) {
            $data['image_path'] = null;
        }

        $item->update($data);

        if ($oldImage && $oldImage !== $item->image_path) {
            Storage::disk(config('filesystems.uploads'))->delete($oldImage);
        }

        return new ItemResource($item->load(['category', 'user', 'claims']));
    }

    public function destroy(Item $item)
    {
        Gate::authorize('delete', $item);

        $item->delete();

        if ($item->image_path) {
            Storage::disk(config('filesystems.uploads'))->delete($item->image_path);
        }

        return response()->noContent();
    }

    /** Pelapor menandai barang hilangnya sudah ditemukan. */
    public function resolve(Item $item)
    {
        Gate::authorize('update', $item);
        abort_unless($item->type === 'lost' && $item->status === 'open', 422, 'Only open lost reports can be marked as returned.');

        $item->forceFill(['status' => 'returned'])->save();

        return new ItemResource($item->load(['category', 'user', 'claims']));
    }
}
