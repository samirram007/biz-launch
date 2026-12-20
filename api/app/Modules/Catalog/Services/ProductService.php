<?php

namespace App\Modules\Catalog\Services;

use App\Modules\Business\Contracts\BusinessRepositoryInterface;
use App\Modules\Catalog\Contracts\ProductRepositoryInterface;
use App\Modules\Catalog\Contracts\ProductServiceInterface;
use App\Modules\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ProductService implements ProductServiceInterface
{
    public function __construct(
        private ProductRepositoryInterface $products,
        private BusinessRepositoryInterface $businesses,
    ) {}

    public function list(array $filters): Collection
    {
        $products = $this->products->filter($filters);

        foreach ($products as $product) {
            $product->setRelation(
                'relatedBusinesses',
                $this->businesses->forProduct($product->id, 4),
            );
        }

        return $products;
    }

    public function detail(string $id): Product
    {
        $product = $this->products->find($id);

        if (! $product) {
            throw new NotFoundHttpException('Product not found.');
        }

        $product->setRelation('relatedBusinesses', $this->businesses->forProduct($product->id, 5));
        $product->setRelation('otherProducts', $this->products->otherInCategory($product, 4));

        return $product;
    }

    public function count(): int
    {
        return $this->products->count();
    }
}
