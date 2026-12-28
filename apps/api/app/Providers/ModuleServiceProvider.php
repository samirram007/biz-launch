<?php

namespace App\Providers;

use App\Modules\Auth\Contracts\AuthServiceInterface;
use App\Modules\Auth\Contracts\UserRepositoryInterface;
use App\Modules\Auth\Repositories\UserRepository;
use App\Modules\Auth\Services\AuthService;
use App\Modules\Business\Contracts\BusinessRepositoryInterface;
use App\Modules\Business\Contracts\BusinessServiceInterface;
use App\Modules\Business\Repositories\BusinessRepository;
use App\Modules\Business\Services\BusinessService;
use App\Modules\Catalog\Contracts\ProductRepositoryInterface;
use App\Modules\Catalog\Contracts\ProductServiceInterface;
use App\Modules\Catalog\Repositories\ProductRepository;
use App\Modules\Catalog\Services\ProductService;
use App\Modules\Demo\Contracts\DemoRepositoryInterface;
use App\Modules\Demo\Contracts\DemoServiceInterface;
use App\Modules\Demo\Repositories\DemoRepository;
use App\Modules\Demo\Services\DemoService;
use App\Modules\Idea\Contracts\IdeaRepositoryInterface;
use App\Modules\Idea\Contracts\IdeaServiceInterface;
use App\Modules\Idea\Repositories\IdeaRepository;
use App\Modules\Idea\Services\IdeaService;
use App\Modules\Operations\Contracts\OperationsRepositoryInterface;
use App\Modules\Operations\Contracts\OperationsServiceInterface;
use App\Modules\Operations\Repositories\OperationsRepository;
use App\Modules\Operations\Services\OperationsService;
use App\Modules\Package\Contracts\PackageRepositoryInterface;
use App\Modules\Package\Contracts\PackageServiceInterface;
use App\Modules\Package\Repositories\PackageRepository;
use App\Modules\Package\Services\PackageService;
use App\Modules\Roadmap\Contracts\RoadmapRepositoryInterface;
use App\Modules\Roadmap\Contracts\RoadmapServiceInterface;
use App\Modules\Roadmap\Repositories\RoadmapRepository;
use App\Modules\Roadmap\Services\RoadmapService;
use App\Modules\Careers\Contracts\CareersRepositoryInterface;
use App\Modules\Careers\Contracts\CareersServiceInterface;
use App\Modules\Careers\Repositories\CareersRepository;
use App\Modules\Careers\Services\CareersService;
use App\Modules\Support\Contracts\SupportRepositoryInterface;
use App\Modules\Support\Contracts\SupportServiceInterface;
use App\Modules\Support\Repositories\SupportRepository;
use App\Modules\Support\Services\SupportService;
use Illuminate\Support\ServiceProvider;

class ModuleServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(UserRepositoryInterface::class, UserRepository::class);
        $this->app->bind(AuthServiceInterface::class, AuthService::class);

        $this->app->bind(ProductRepositoryInterface::class, ProductRepository::class);
        $this->app->bind(ProductServiceInterface::class, ProductService::class);

        $this->app->bind(BusinessRepositoryInterface::class, BusinessRepository::class);
        $this->app->bind(BusinessServiceInterface::class, BusinessService::class);

        $this->app->bind(IdeaRepositoryInterface::class, IdeaRepository::class);
        $this->app->bind(IdeaServiceInterface::class, IdeaService::class);

        $this->app->bind(PackageRepositoryInterface::class, PackageRepository::class);
        $this->app->bind(PackageServiceInterface::class, PackageService::class);

        $this->app->bind(OperationsRepositoryInterface::class, OperationsRepository::class);
        $this->app->bind(OperationsServiceInterface::class, OperationsService::class);

        $this->app->bind(RoadmapRepositoryInterface::class, RoadmapRepository::class);
        $this->app->bind(RoadmapServiceInterface::class, RoadmapService::class);

        $this->app->bind(DemoRepositoryInterface::class, DemoRepository::class);
        $this->app->bind(CareersRepositoryInterface::class, CareersRepository::class);
        $this->app->bind(CareersServiceInterface::class, CareersService::class);
        $this->app->bind(CareersRepositoryInterface::class, CareersRepository::class);
        $this->app->bind(CareersServiceInterface::class, CareersService::class);
        $this->app->bind(DemoServiceInterface::class, DemoService::class);

        $this->app->bind(CareersRepositoryInterface::class, CareersRepository::class);
        $this->app->bind(CareersServiceInterface::class, CareersService::class);

        $this->app->bind(SupportRepositoryInterface::class, SupportRepository::class);
        $this->app->bind(SupportServiceInterface::class, SupportService::class);
    }
}
