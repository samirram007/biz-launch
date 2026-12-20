<?php

namespace Database\Seeders;

use App\Modules\Support\Models\CommunitySpace;
use App\Modules\Support\Models\CommunityThread;
use App\Modules\Support\Models\Faq;
use App\Modules\Support\Models\SupportChannel;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SupportSeeder extends Seeder
{
    public function run(): void
    {
        $data = json_decode(
            (string) file_get_contents(database_path('data/help.json')),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );

        DB::transaction(function () use ($data) {
            foreach ($data['faqs'] as $index => $faq) {
                Faq::query()->updateOrCreate(
                    ['id' => $faq['id']],
                    [
                        'category' => $faq['category'],
                        'question' => $faq['question'],
                        'answer' => $faq['answer'],
                        'tags' => $faq['tags'] ?? null,
                        'position' => $index,
                    ],
                );
            }

            foreach ($data['communitySpaces'] as $index => $space) {
                CommunitySpace::query()->updateOrCreate(
                    ['id' => $space['id']],
                    [
                        'emoji' => $space['emoji'],
                        'name' => $space['name'],
                        'meta' => $space['meta'],
                        'description' => $space['description'],
                        'position' => $index,
                    ],
                );
            }

            foreach ($data['communityThreads'] as $index => $thread) {
                CommunityThread::query()->updateOrCreate(
                    ['id' => $thread['id']],
                    [
                        'title' => $thread['title'],
                        'body' => $thread['body'],
                        'author' => $thread['author'],
                        'tag' => $thread['tag'],
                        'answers' => $thread['answers'],
                        'votes' => $thread['votes'],
                        'answered_by' => $thread['answeredBy'] ?? null,
                        'position' => $index,
                    ],
                );
            }

            foreach ($data['supportChannels'] as $index => $channel) {
                SupportChannel::query()->updateOrCreate(
                    ['id' => $channel['id']],
                    [
                        'emoji' => $channel['emoji'],
                        'name' => $channel['name'],
                        'detail' => $channel['detail'],
                        'availability' => $channel['availability'],
                        'position' => $index,
                    ],
                );
            }
        });
    }
}
