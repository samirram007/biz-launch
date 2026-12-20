<?php

namespace App\Modules\Demo\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Demo\Facades\DemoFacade;
use App\Modules\Demo\Http\Requests\UpdateDemoProgressRequest;
use App\Modules\Demo\Http\Resources\DemoProgressResource;
use App\Modules\Demo\Http\Resources\DemoProjectResource;
use Illuminate\Http\Request;

class DemoController extends Controller
{
    public function show(): DemoProjectResource
    {
        return new DemoProjectResource(DemoFacade::project());
    }

    public function progress(Request $request): DemoProgressResource
    {
        return new DemoProgressResource(
            DemoFacade::progress($request->user('api')->id),
        );
    }

    public function updateProgress(UpdateDemoProgressRequest $request): DemoProgressResource
    {
        return new DemoProgressResource(
            DemoFacade::updateProgress(
                $request->user('api')->id,
                $request->validated(),
            ),
        );
    }
}
