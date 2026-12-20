<?php

namespace App\Modules\Catalog\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Catalog\Facades\ProductFacade;
use App\Modules\Catalog\Http\Requests\ListProductsRequest;
use App\Modules\Catalog\Http\Resources\ProductDetailResource;
use App\Modules\Catalog\Http\Resources\ProductResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(ListProductsRequest $request): AnonymousResourceCollection
    {
        $products = ProductFacade::list($request->validated());

        return ProductResource::collection($products)->additional([
            'meta' => [
                'total' => ProductFacade::count(),
                'filtered' => $products->count(),
            ],
        ]);
    }

    public function show(string $productId): ProductDetailResource
    {
        return new ProductDetailResource(ProductFacade::detail($productId));
    }
}
