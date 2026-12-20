<?php

namespace App\Modules\Operations\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Operations\Facades\OperationsFacade;
use App\Modules\Operations\Http\Resources\OperationsPlaybookResource;

class OperationsController extends Controller
{
    public function show(): OperationsPlaybookResource
    {
        return new OperationsPlaybookResource(OperationsFacade::detail());
    }
}
