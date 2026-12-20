<?php

namespace Database\Seeders;

use App\Modules\Idea\Models\IdeaSection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class IdeaSeeder extends Seeder
{
    public function run(): void
    {
        $idea = json_decode(
            (string) file_get_contents(database_path('data/ideas.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );

        DB::transaction(function () use ($idea) {
            foreach ($idea['sections'] as $section) {
                $searchText = $this->searchText($section);
                $words = preg_split('/\s+/', trim($searchText), -1, PREG_SPLIT_NO_EMPTY) ?: [];

                IdeaSection::query()->updateOrCreate(
                    ['id' => $section['id']],
                    [
                        'number' => $section['number'],
                        'title' => $section['title'],
                        'emoji' => $section['emoji'],
                        'tagline' => $section['tagline'],
                        'category' => $section['category'],
                        'blocks' => $section['blocks'],
                        'search_text' => mb_strtolower($searchText),
                        'reading_minutes' => max(1, (int) round(count($words) / 180)),
                    ],
                );
            }
        });
    }

    /** @param array<string, mixed> $section */
    private function searchText(array $section): string
    {
        $parts = [
            $section['title'],
            $section['tagline'],
            $section['id'],
        ];

        foreach ($section['blocks'] as $block) {
            $parts[] = $this->blockText($block);
        }

        return implode(' ', $parts);
    }

    /** @param array<string, mixed> $block */
    private function blockText(array $block): string
    {
        return match ($block['type']) {
            'paragraph', 'quote' => (string) $block['text'],
            'list' => implode(' ', $block['items']),
            'table' => implode(' ', array_merge($block['headers'], ...$block['rows'])),
            'cards' => implode(' ', array_map(
                fn (array $item) => implode(' ', [
                    $item['title'],
                    $item['subtitle'] ?? '',
                    $item['body'] ?? '',
                    ...($item['tags'] ?? []),
                ]),
                $block['items'],
            )),
            'callout' => trim(($block['title'] ?? '').' '.$block['text']),
            'steps' => implode(' ', array_map(
                fn (array $item) => $item['title'].' '.$item['text'],
                $block['items'],
            )),
            'timeline' => implode(' ', array_map(
                fn (array $item) => $item['when'].' '.$item['title'].' '.$item['text'],
                $block['items'],
            )),
            'stats' => implode(' ', array_map(
                fn (array $item) => $item['value'].' '.$item['label'],
                $block['items'],
            )),
            default => '',
        };
    }
}
