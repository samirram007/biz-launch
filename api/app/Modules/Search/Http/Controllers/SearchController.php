<?php

namespace App\Modules\Search\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Business\Models\Business;
use App\Modules\Catalog\Models\Product;
use App\Modules\Community\Models\Testimonial;
use App\Modules\Documents\Models\Document;
use App\Modules\Idea\Models\IdeaSection;
use App\Modules\Package\Models\Package;
use App\Modules\Support\Models\CommunityThread;
use App\Modules\Support\Models\Faq;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate(['q' => ['nullable', 'string', 'max:100']]);
        $term = trim((string) $request->query('q', ''));
        $groups = [];
        $total = 0;

        if (mb_strlen($term) >= 2) {
            $like = '%'.$term.'%';

            $items = Business::query()
                ->where(function ($query) use ($like) {
                    $query->where('name', 'like', $like)
                        ->orWhere('tagline', 'like', $like)
                        ->orWhere('category_label', 'like', $like)
                        ->orWhere('why', 'like', $like);
                })
                ->limit(8)
                ->get()
                ->map(fn (Business $item) => [
                    'id' => $item->id,
                    'type' => 'business',
                    'title' => $item->name,
                    'description' => Str::limit((string) $item->tagline, 160),
                    'meta' => trim(($item->emoji ?? '').' '.($item->category_label ?? '')),
                    'url' => '/businesses/'.rawurlencode($item->id),
                ])->all();
            $this->addGroup($groups, $total, 'businesses', 'Business ideas', 'business', $items);

            $items = Product::query()
                ->where(function ($query) use ($like) {
                    $query->where('name', 'like', $like)
                        ->orWhere('tagline', 'like', $like)
                        ->orWhere('seller', 'like', $like);
                })
                ->orderBy('position')
                ->limit(8)
                ->get()
                ->map(fn (Product $item) => [
                    'id' => $item->id,
                    'type' => 'product',
                    'title' => $item->name,
                    'description' => Str::limit((string) $item->tagline, 160),
                    'meta' => trim(($item->emoji ?? '').' '.($item->price ?? '')),
                    'url' => '/products/'.rawurlencode($item->id),
                ])->all();
            $this->addGroup($groups, $total, 'products', 'Products', 'product', $items);

            $items = Package::query()
                ->where(fn ($query) => $query->where('name', 'like', $like)->orWhere('summary', 'like', $like))
                ->orderBy('position')
                ->limit(8)
                ->get()
                ->map(fn (Package $item) => [
                    'id' => $item->id,
                    'type' => 'package',
                    'title' => $item->name,
                    'description' => Str::limit((string) $item->summary, 160),
                    'meta' => trim(($item->emoji ?? '').' '.($item->price ?? '')),
                    'url' => '/packages',
                ])->all();
            $this->addGroup($groups, $total, 'packages', 'Packages', 'package', $items);

            $items = IdeaSection::query()
                ->where(function ($query) use ($like) {
                    $query->where('title', 'like', $like)
                        ->orWhere('tagline', 'like', $like)
                        ->orWhere('search_text', 'like', $like);
                })
                ->orderBy('number')
                ->limit(8)
                ->get()
                ->map(fn (IdeaSection $item) => [
                    'id' => $item->id,
                    'type' => 'idea',
                    'title' => $item->title,
                    'description' => Str::limit((string) $item->tagline, 160),
                    'meta' => trim(($item->emoji ?? '').' Idea section'),
                    'url' => '/ideas/'.rawurlencode($item->id),
                ])->all();
            $this->addGroup($groups, $total, 'ideas', 'Idea sections', 'idea', $items);

            $items = Faq::query()
                ->where(fn ($query) => $query->where('question', 'like', $like)->orWhere('answer', 'like', $like))
                ->orderBy('position')
                ->limit(8)
                ->get()
                ->map(fn (Faq $item) => [
                    'id' => $item->id,
                    'type' => 'faq',
                    'title' => $item->question,
                    'description' => Str::limit((string) $item->answer, 160),
                    'meta' => 'FAQ',
                    'url' => '/answers',
                ])->all();
            $this->addGroup($groups, $total, 'faqs', 'FAQs', 'faq', $items);

            $items = CommunityThread::query()
                ->where(function ($query) use ($like) {
                    $query->where('title', 'like', $like)
                        ->orWhere('body', 'like', $like)
                        ->orWhere('tag', 'like', $like);
                })
                ->orderBy('position')
                ->limit(8)
                ->get()
                ->map(fn (CommunityThread $item) => [
                    'id' => $item->id,
                    'type' => 'thread',
                    'title' => $item->title,
                    'description' => Str::limit((string) $item->body, 160),
                    'meta' => 'Community · '.($item->tag ?? 'question'),
                    'url' => '/answers',
                ])->all();
            $this->addGroup($groups, $total, 'threads', 'Community questions', 'thread', $items);

            $items = Testimonial::query()
                ->with('user:id,name')
                ->where('status', 'approved')
                ->where(fn ($query) => $query->where('title', 'like', $like)->orWhere('body', 'like', $like))
                ->latest('id')
                ->limit(8)
                ->get()
                ->map(fn (Testimonial $item) => [
                    'id' => $item->id,
                    'type' => 'testimonial',
                    'title' => $item->title ?: 'Customer testimonial',
                    'description' => Str::limit((string) $item->body, 160),
                    'meta' => 'Testimonial · '.($item->user?->name ?? 'Customer'),
                    'url' => '/testimonials',
                ])->all();
            $this->addGroup($groups, $total, 'testimonials', 'Testimonials', 'testimonial', $items);

            $items = Document::query()
                ->with('owner:id,name')
                ->where('is_community', true)
                ->where(function ($query) use ($like) {
                    $query->where('name', 'like', $like)
                        ->orWhere('description', 'like', $like);
                })
                ->latest('community_shared_at')
                ->limit(8)
                ->get()
                ->map(fn (Document $item) => [
                    'id' => $item->id,
                    'type' => 'document',
                    'title' => $item->name,
                    'description' => Str::limit((string) ($item->description ?: 'Community document'), 160),
                    'meta' => 'Community document · '.($item->owner?->name ?? 'Member'),
                    'url' => '/community#document-'.$item->id,
                ])->all();
            $this->addGroup($groups, $total, 'documents', 'Community documents', 'document', $items);
        }

        return response()->json([
            'data' => [
                'query' => $term,
                'total' => $total,
                'groups' => $groups,
            ],
        ]);
    }

    /** @param array<int, array<string, mixed>> $groups */
    private function addGroup(
        array &$groups,
        int &$total,
        string $key,
        string $label,
        string $type,
        array $items,
    ): void {
        if ($items === []) {
            return;
        }
        $total += count($items);
        $groups[] = [
            'key' => $key,
            'label' => $label,
            'type' => $type,
            'items' => $items,
        ];
    }
}
