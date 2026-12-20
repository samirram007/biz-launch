<?php

namespace Database\Seeders;

use App\Modules\Catalog\Models\Product;
use App\Modules\Package\Models\CompanyStructure;
use App\Modules\Package\Models\EffortMode;
use App\Modules\Package\Models\InvestmentOption;
use App\Modules\Package\Models\Package;
use App\Modules\Package\Models\PlanPreset;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = $this->readJson('catalog.json');
        $plan = $this->readJson('plan.json');

        $requirements = [
            'proprietorship' => [
                'PAN + Aadhaar of the owner',
                'Business name and main activity',
                'Address proof of the shop or home office',
            ],
            'partnership-llp' => [
                'PAN + Aadhaar of all partners',
                'Partner deed or LLP agreement details',
                'Registered office address proof',
            ],
            'pvt-ltd' => [
                'PAN + Aadhaar of all directors',
                'Registered office address proof',
                'Shareholding split between founders',
            ],
            'gst' => [
                'PAN + Aadhaar of the business owner',
                'Business address proof with electricity bill',
                'Bank details and goods/services list',
            ],
            'licenses' => [
                'PAN + Aadhaar',
                'Premises details and photos',
                'FSSAI / trade details as applicable',
            ],
            'trademark' => [
                'Brand name and logo file',
                'Business type and goods/services class',
                'Signed TM authorisation',
            ],
            'accounting' => [
                'Bank statements and sales/purchase invoices',
                'GST login credentials',
                'A list of your regular expense heads',
            ],
            'crm' => [
                'Your lead stages and follow-up process',
                'Existing customer numbers or spreadsheets',
                'WhatsApp Business number access',
            ],
            'erp' => [
                'Item or stock list',
                'Opening balances and supplier list',
                'Billing format and invoice needs',
            ],
            'website' => [
                'Logo, photos and service list',
                'Address, working hours and phone number',
                'Google Business Profile access if already verified',
            ],
        ];

        DB::transaction(function () use ($catalog, $plan, $requirements) {
            foreach ($catalog['products'] as $index => $item) {
                Product::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'category' => $item['category'],
                        'emoji' => $item['emoji'],
                        'price' => $item['price'],
                        'price_note' => $item['priceNote'] ?? null,
                        'delivery' => $item['delivery'],
                        'image' => $item['image'],
                        'tagline' => $item['tagline'],
                        'includes' => $item['includes'],
                        'rating' => $item['rating'],
                        'reviews' => $item['reviews'],
                        'seller' => $item['seller'],
                        'badge' => $item['badge'] ?? null,
                        'requirements' => $requirements[$item['id']] ?? [
                            'PAN + Aadhaar of the owner',
                            'Business details and address proof',
                            'Access to any existing accounts',
                        ],
                        'delivery_steps' => $this->deliverySteps($item['delivery']),
                        'position' => $index,
                    ],
                );
            }

            foreach ($catalog['packages'] as $index => $item) {
                Package::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'emoji' => $item['emoji'],
                        'billing' => $item['billing'],
                        'price' => $item['price'],
                        'price_note' => $item['priceNote'] ?? null,
                        'summary' => $item['summary'],
                        'includes' => $item['includes'],
                        'best_for' => $item['bestFor'],
                        'featured' => (bool) ($item['featured'] ?? false),
                        'position' => $index,
                    ],
                );
            }

            foreach ($catalog['effortModes'] as $index => $item) {
                EffortMode::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'alias' => $item['alias'],
                        'owner_hours' => $item['ownerHours'],
                        'we_do' => $item['weDo'],
                        'pricing' => $item['pricing'],
                        'includes' => $item['includes'],
                        'recommended_for' => $item['recommendedFor'],
                        'position' => $index,
                    ],
                );
            }

            foreach ($plan['structures'] as $index => $item) {
                CompanyStructure::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'emoji' => $item['emoji'],
                        'best_for' => $item['bestFor'],
                        'liability' => $item['liability'],
                        'compliance' => $item['compliance'],
                        'funding' => $item['funding'],
                        'setup_time' => $item['setupTime'],
                        'position' => $index,
                    ],
                );
            }

            foreach ($plan['investments'] as $index => $item) {
                InvestmentOption::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'label' => $item['label'],
                        'range' => $item['range'],
                        'note' => $item['note'],
                        'position' => $index,
                    ],
                );
            }

            foreach ($plan['presets'] as $index => $item) {
                PlanPreset::query()->updateOrCreate(
                    ['id' => $item['id']],
                    [
                        'name' => $item['name'],
                        'emoji' => $item['emoji'],
                        'description' => $item['description'],
                        'product_ids' => $item['productIds'],
                        'position' => $index,
                    ],
                );
            }
        });
    }

    /** @return array<int, array{step: string, title: string, text: string}> */
    private function deliverySteps(string $delivery): array
    {
        return [
            [
                'step' => '01',
                'title' => 'Free 15-minute launch call',
                'text' => 'Tell us your business idea, city and timeline. Nothing to pay to explore.',
            ],
            [
                'step' => '02',
                'title' => 'Written scope and fixed quote',
                'text' => 'We list exactly what is included and the fixed price — you approve before anything starts.',
            ],
            [
                'step' => '03',
                'title' => 'Documents in your dashboard',
                'text' => 'Upload what is needed once. We track every step and tell you what is happening — no calling banks or CAs yourself.',
            ],
            [
                'step' => '04',
                'title' => 'Delivery in '.$delivery,
                'text' => 'Handled by your Business Process Manager and verified before it is marked complete in your Document Vault.',
            ],
        ];
    }

    /** @return array<string, mixed> */
    private function readJson(string $file): array
    {
        return json_decode((string) file_get_contents(database_path('data/'.$file)), true, 512, JSON_THROW_ON_ERROR);
    }
}
