<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Business\Models\Business;
use App\Modules\Idea\Models\IdeaSection;
use App\Support\Cache\ContentCache;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminResourceController extends Controller
{
    public function __construct(private ContentCache $cache) {}

    public function index(Request $request, string $resource): JsonResponse
    {
        $config = $this->config($resource);
        /** @var class-string<Model> $modelClass */
        $modelClass = $config['model'];
        $query = $modelClass::query();

        $search = trim((string) $request->query('q', ''));
        if ($search !== '' && ! empty($config['search'])) {
            $like = '%'.$search.'%';
            $query->where(function ($sub) use ($config, $like) {
                foreach ($config['search'] as $column) {
                    $sub->orWhere($column, 'like', $like);
                }
            });
        }

        if (! empty($config['orderBy'])) {
            [$column, $direction] = $config['orderBy'];
            $query->orderBy($column, $direction);
        }

        $items = $query->get();
        if ($resource === 'businesses') {
            $items->load('products:id');
            $items->each(function (Business $business) {
                $business->setAttribute(
                    'product_ids',
                    $business->products->pluck('id')->values()->all(),
                );
                $business->unsetRelation('products');
            });
        }

        return response()->json(['data' => $items]);
    }

    public function show(string $resource, string $id): JsonResponse
    {
        $config = $this->config($resource);
        $record = $this->findRecord($config, $id);

        if ($resource === 'businesses') {
            /** @var Business $record */
            $record->load('products:id');
            $record->setAttribute('product_ids', $record->products->pluck('id')->values()->all());
            $record->unsetRelation('products');
        }

        return response()->json(['data' => $record]);
    }

    public function store(Request $request, string $resource): JsonResponse
    {
        $config = $this->config($resource);
        $data = $this->validatePayload($request, $config, true);
        /** @var class-string<Model> $modelClass */
        $modelClass = $config['model'];
        $primaryKey = $config['primaryKey'];

        if (isset($data[$primaryKey]) && $modelClass::query()->where($primaryKey, $data[$primaryKey])->exists()) {
            throw ValidationException::withMessages([
                $primaryKey => 'A record with this ID already exists.',
            ]);
        }

        $productIds = null;
        if ($resource === 'businesses') {
            $productIds = $data['product_ids'] ?? [];
            unset($data['product_ids']);
            $data = $this->prepareBusiness($data, null);
            $data['start_early'] = $data['start_early'] ?? false;
        }

        if ($resource === 'ideas') {
            $data = $this->prepareIdea($data, null);
        }

        if ($resource === 'products') {
            $data['rating'] = $data['rating'] ?? 0;
            $data['reviews'] = $data['reviews'] ?? 0;
        }

        if ($resource === 'packages') {
            $data['featured'] = $data['featured'] ?? false;
        }

        if ($resource === 'community-threads') {
            $data['answers'] = $data['answers'] ?? 0;
            $data['votes'] = $data['votes'] ?? 0;
        }

        $data = $this->applyDefaults($config, $data, true);

        /** @var Model $record */
        $record = $modelClass::query()->create($data);

        if ($resource === 'businesses' && $productIds !== null) {
            /** @var Business $record */
            $record->products()->sync($productIds);
            $record->setAttribute('product_ids', $productIds);
        }

        $this->cache->flush();

        return response()->json(['data' => $record], 201);
    }

    public function update(Request $request, string $resource, string $id): JsonResponse
    {
        $config = $this->config($resource);
        /** @var Model $record */
        $record = $this->findRecord($config, $id);
        $data = $this->validatePayload($request, $config, false);

        unset($data[$config['primaryKey']]);

        $productIds = null;
        if ($resource === 'businesses') {
            if (array_key_exists('product_ids', $data)) {
                $productIds = $data['product_ids'] ?? [];
                unset($data['product_ids']);
            }
            /** @var Business $record */
            $data = $this->prepareBusiness($data, $record);
        }

        if ($resource === 'ideas') {
            /** @var IdeaSection $record */
            $data = $this->prepareIdea($data, $record);
        }

        $data = $this->applyDefaults($config, $data, false);
        $record->update($data);

        if ($resource === 'businesses' && $productIds !== null) {
            /** @var Business $record */
            $record->products()->sync($productIds);
        }

        $fresh = $record->fresh();
        if ($resource === 'businesses' && $fresh !== null) {
            /** @var Business $fresh */
            $fresh->setAttribute('product_ids', $fresh->products()->pluck('id')->values()->all());
        }

        $this->cache->flush();

        return response()->json(['data' => $fresh]);
    }

    public function destroy(string $resource, string $id): JsonResponse
    {
        $config = $this->config($resource);
        $record = $this->findRecord($config, $id);
        $record->delete();
        $this->cache->flush();

        return response()->json(['message' => 'Deleted successfully.']);
    }

    /** @return array<string, mixed> */
    private function config(string $resource): array
    {
        $config = config('admin.resources.'.$resource);
        abort_if(! is_array($config), 404);

        return $config;
    }

    /** @param array<string, mixed> $config */
    private function findRecord(array $config, string $id): Model
    {
        /** @var class-string<Model> $modelClass */
        $modelClass = $config['model'];
        /** @var Model|null $record */
        $record = $modelClass::query()->where($config['primaryKey'], $id)->first();
        abort_if($record === null, 404, 'Record not found.');

        return $record;
    }

    /** @param array<string, mixed> $config */
    private function validatePayload(Request $request, array $config, bool $isCreate): array
    {
        $rules = [];

        foreach ($config['fields'] as $name => $field) {
            $rules[$name] = $this->fieldRules($name, $field, $config['primaryKey'], $isCreate);
        }

        return Validator::make($request->all(), $rules)->validate();
    }

    /** @param array<string, mixed> $field */
    private function fieldRules(string $name, array $field, string $primaryKey, bool $isCreate): array
    {
        $rules = [];
        $required = ($field['required'] ?? false) && $isCreate;

        if ($required) {
            $rules[] = 'required';
        } else {
            $rules[] = 'sometimes';
        }

        if ($field['nullable'] ?? false) {
            $rules[] = 'nullable';
        }

        if ($name === $primaryKey && ! $isCreate) {
            return ['sometimes', 'string'];
        }

        $type = $field['type'] ?? 'string';
        $rules = array_merge($rules, match ($type) {
            'text', 'string' => ['string', 'max:65000'],
            'integer' => ['integer', 'min:0'],
            'numeric' => ['numeric', 'min:0'],
            'boolean' => ['boolean'],
            'array' => ['array'],
            'enum' => ['string', Rule::in($field['values'] ?? [])],
            default => ['string'],
        });

        if (isset($field['max'])) {
            $rules[] = 'max:'.$field['max'];
        }

        return $rules;
    }

    /** @param array<string, mixed> $data
     *  @param array<string, mixed> $config */
    private function applyDefaults(array $config, array $data, bool $isCreate): array
    {
        if (isset($config['fields']['position'])) {
            if ($isCreate) {
                if (! array_key_exists('position', $data) || $data['position'] === null) {
                    /** @var class-string<Model> $modelClass */
                    $modelClass = $config['model'];
                    $data['position'] = (int) $modelClass::query()->max('position') + 1;
                }
            } elseif (array_key_exists('position', $data) && $data['position'] === null) {
                unset($data['position']);
            }
        }

        foreach (['rating', 'reviews', 'answers', 'votes'] as $numeric) {
            if (array_key_exists($numeric, $data) && $data[$numeric] === null) {
                if ($isCreate) {
                    $data[$numeric] = 0;
                } else {
                    unset($data[$numeric]);
                }
            }
        }

        foreach (['featured', 'start_early'] as $boolean) {
            if (array_key_exists($boolean, $data) && $data[$boolean] === null) {
                if ($isCreate) {
                    $data[$boolean] = false;
                } else {
                    unset($data[$boolean]);
                }
            }
        }

        return $data;
    }

    /** @param array<string, mixed> $data */
    private function prepareBusiness(array $data, ?Business $existing): array
    {
        $merged = array_merge($existing?->attributesToArray() ?? [], $data);
        $categoryLabels = [
            'local' => 'Local retail & services',
            'food' => 'Food & beverage',
            'agriculture' => 'Agriculture & agri-inputs',
            'supply-chain' => 'Supply chain & logistics',
            'import-export' => 'Import / export',
            'digital' => 'Digital & B2B services',
        ];

        if (isset($merged['category'])) {
            $data['category_label'] = $categoryLabels[$merged['category']] ?? $merged['category'];
        }

        $daily = $this->moneyRange((string) ($merged['daily_revenue'] ?? ''));
        $investment = $this->investmentRange((string) ($merged['investment'] ?? ''));

        $monthlyLow = $daily['low'] * 26;
        $monthlyHigh = $daily['high'] * 26;

        $data['money'] = [
            'daily' => $daily,
            'investment' => $investment,
            'monthlyLow' => $monthlyLow,
            'monthlyHigh' => $monthlyHigh,
            'monthlyMid' => (int) round(($monthlyLow + $monthlyHigh) / 2),
        ];

        $min = $investment['min'];
        $data['budget_bucket'] = $min < 25000 ? 'starter' : ($min < 100000 ? 'mid' : 'high');

        return $data;
    }

    /** @param array<string, mixed> $data */
    private function prepareIdea(array $data, ?IdeaSection $existing): array
    {
        $merged = array_merge($existing?->attributesToArray() ?? [], $data);
        $blocks = is_array($merged['blocks'] ?? null) ? $merged['blocks'] : [];
        $parts = [
            (string) ($merged['title'] ?? ''),
            (string) ($merged['tagline'] ?? ''),
            (string) ($merged['id'] ?? ''),
        ];

        foreach ($blocks as $block) {
            if (is_array($block)) {
                $parts[] = $this->blockText($block);
            }
        }

        $searchText = implode(' ', $parts);
        $words = preg_split('/\s+/', trim($searchText), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        $data['search_text'] = mb_strtolower($searchText);
        $data['reading_minutes'] = max(1, (int) round(count($words) / 180));

        return $data;
    }

    /** @param array<string, mixed> $block */
    private function blockText(array $block): string
    {
        return match ($block['type'] ?? '') {
            'paragraph', 'quote' => (string) ($block['text'] ?? ''),
            'list' => implode(' ', (array) ($block['items'] ?? [])),
            'table' => implode(' ', array_merge(
                (array) ($block['headers'] ?? []),
                ...array_map(fn ($row) => (array) $row, (array) ($block['rows'] ?? [])),
            )),
            'cards' => implode(' ', array_map(
                fn (array $item) => implode(' ', array_filter([
                    $item['title'] ?? '',
                    $item['subtitle'] ?? '',
                    $item['body'] ?? '',
                    ...($item['tags'] ?? []),
                ])),
                (array) ($block['items'] ?? []),
            )),
            'callout' => trim(($block['title'] ?? '').' '.($block['text'] ?? '')),
            'steps' => implode(' ', array_map(
                fn (array $item) => ($item['title'] ?? '').' '.($item['text'] ?? ''),
                (array) ($block['items'] ?? []),
            )),
            'timeline' => implode(' ', array_map(
                fn (array $item) => ($item['when'] ?? '').' '.($item['title'] ?? '').' '.($item['text'] ?? ''),
                (array) ($block['items'] ?? []),
            )),
            'stats' => implode(' ', array_map(
                fn (array $item) => ($item['value'] ?? '').' '.($item['label'] ?? ''),
                (array) ($block['items'] ?? []),
            )),
            default => '',
        };
    }

    /** @return array{low: int, high: int} */
    private function moneyRange(string $text): array
    {
        $tokens = $this->moneyTokens($text);
        if ($tokens === []) {
            return ['low' => 0, 'high' => 0];
        }
        $low = $tokens[0];
        $high = $tokens[1] ?? $low;

        return ['low' => $low, 'high' => $high];
    }

    /** @return array{min: int, max: int} */
    private function investmentRange(string $text): array
    {
        $tokens = $this->moneyTokens($text);
        if ($tokens === []) {
            return ['min' => 0, 'max' => 0];
        }
        if (preg_match('/^\s*under/i', $text)) {
            return ['min' => 0, 'max' => $tokens[0]];
        }
        $min = $tokens[0];
        $max = $tokens[1] ?? $min;

        return ['min' => $min, 'max' => $max];
    }

    /** @return array<int, int> */
    private function moneyTokens(string $text): array
    {
        preg_match_all('/(\d+(?:\.\d+)?)\s*(k|lakhs?|l|cr|crore)?/i', $text, $matches, PREG_SET_ORDER);
        $values = [];

        foreach ($matches as $match) {
            $value = (float) $match[1];
            $unit = strtolower($match[2] ?? '');
            if ($unit === '') {
                // no unit
            } elseif ($unit === 'k') {
                $value *= 1000;
            } elseif ($unit === 'l' || str_starts_with($unit, 'lakh')) {
                $value *= 100000;
            } elseif ($unit === 'cr' || str_starts_with($unit, 'crore')) {
                $value *= 10000000;
            }
            if ($value > 0) {
                $values[] = (int) round($value);
            }
        }

        return $values;
    }
}
