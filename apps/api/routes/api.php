<?php

use App\Modules\Admin\Http\Controllers\AdminController;
use App\Modules\Admin\Http\Controllers\AdminResourceController;
use App\Modules\Auth\Http\Controllers\AuthController;
use App\Modules\Business\Http\Controllers\BusinessController;
use App\Modules\Catalog\Http\Controllers\ProductController;
use App\Modules\Community\Http\Controllers\CommentController;
use App\Modules\Community\Http\Controllers\CommunityDocumentController;
use App\Modules\Community\Http\Controllers\TestimonialController;
use App\Modules\Demo\Http\Controllers\DemoController;
use App\Modules\Documents\Http\Controllers\DocumentController;
use App\Modules\Documents\Http\Controllers\DocumentShareController;
use App\Modules\Documents\Http\Controllers\FolderController;
use App\Modules\Idea\Http\Controllers\IdeaController;
use App\Modules\Operations\Http\Controllers\OperationsController;
use App\Modules\Package\Http\Controllers\BookingController;
use App\Modules\Package\Http\Controllers\PackageController;
use App\Modules\Roadmap\Http\Controllers\RoadmapController;
use App\Modules\Search\Http\Controllers\SearchController;
use App\Modules\Support\Http\Controllers\SupportController;
use App\Modules\Careers\Http\Controllers\AdminCareerApplicationController;
use App\Modules\Careers\Http\Controllers\AdminCareerJobController;
use App\Modules\Careers\Http\Controllers\CareerApplicationController;
use App\Modules\Careers\Http\Controllers\JobApplicationController;
use App\Modules\Careers\Http\Controllers\CareerJobController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/', fn () => response()->json([
        'name' => config('app.name'),
        'version' => 'v1',
        'status' => 'ok',
    ]));

    Route::get('/health', fn () => response()->json([
        'status' => 'ok',
        'service' => 'bizlaunch-api',
    ]));

    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:register');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:login');
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:password-reset');
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:password-reset');
    Route::get('/auth/social/{provider}/redirect', [AuthController::class, 'socialRedirect']);
    Route::get('/auth/social/{provider}/callback', [AuthController::class, 'socialCallback']);

    // Refresh is public on purpose: an expired token must still be refreshable.
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);

    Route::middleware('auth:api')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::put('/auth/me', [AuthController::class, 'updateProfile']);
        Route::put('/auth/password', [AuthController::class, 'updatePassword']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/roadmap/progress', [RoadmapController::class, 'progress']);
        Route::put('/roadmap/progress', [RoadmapController::class, 'updateProgress']);

        Route::get('/demo/progress', [DemoController::class, 'progress']);
        Route::put('/demo/progress', [DemoController::class, 'updateProgress']);

        Route::get('/bookings', [BookingController::class, 'index']);
        Route::post('/bookings', [BookingController::class, 'store']);
        Route::delete('/bookings/{bookingId}', [BookingController::class, 'destroy']);

        Route::get('/testimonials/mine', [TestimonialController::class, 'mine']);
        Route::post('/testimonials', [TestimonialController::class, 'store']);
        Route::post('/comments', [CommentController::class, 'store']);
        Route::post('/community/documents', [CommunityDocumentController::class, 'store']);

        Route::prefix('documents')->group(function () {
            Route::get('/folders', [FolderController::class, 'index']);
            Route::post('/folders', [FolderController::class, 'store']);
            Route::put('/folders/{folderId}', [FolderController::class, 'update']);
            Route::delete('/folders/{folderId}', [FolderController::class, 'destroy']);

            Route::get('/', [DocumentController::class, 'index']);
            Route::post('/', [DocumentController::class, 'store']);
            Route::get('/{documentId}', [DocumentController::class, 'show']);
            Route::put('/{documentId}', [DocumentController::class, 'update']);
            Route::delete('/{documentId}', [DocumentController::class, 'destroy']);
            Route::post('/{documentId}/move', [DocumentController::class, 'move']);
            Route::post('/{documentId}/copy', [DocumentController::class, 'copy']);
            Route::get('/{documentId}/download', [DocumentController::class, 'download']);
            Route::get('/{documentId}/preview', [DocumentController::class, 'preview']);
            Route::post('/{documentId}/community', [DocumentController::class, 'shareToCommunity']);
            Route::delete('/{documentId}/community', [DocumentController::class, 'removeFromCommunity']);

            Route::get('/{documentId}/permissions', [DocumentShareController::class, 'permissions']);
            Route::post('/{documentId}/permissions', [DocumentShareController::class, 'addPermission']);
            Route::put('/{documentId}/permissions/{permissionId}', [DocumentShareController::class, 'updatePermission']);
            Route::delete('/{documentId}/permissions/{permissionId}', [DocumentShareController::class, 'removePermission']);

            Route::get('/{documentId}/shares', [DocumentShareController::class, 'shares']);
            Route::post('/{documentId}/shares', [DocumentShareController::class, 'createShare']);
            Route::delete('/{documentId}/shares/{shareId}', [DocumentShareController::class, 'revokeShare']);
        });
    });

    Route::get('/testimonials', [TestimonialController::class, 'index']);
    Route::get('/comments', [CommentController::class, 'index']);
    Route::get('/community/documents', [CommunityDocumentController::class, 'index']);
    Route::get('/community/documents/{documentId}/preview', [CommunityDocumentController::class, 'preview']);
    Route::get('/community/documents/{documentId}/download', [CommunityDocumentController::class, 'download']);
    Route::get('/search', [SearchController::class, 'index']);

    Route::get('/shares/{token}', [DocumentShareController::class, 'publicShow']);
    Route::get('/shares/{token}/preview', [DocumentShareController::class, 'publicPreview']);
    Route::get('/shares/{token}/download', [DocumentShareController::class, 'publicDownload']);
    Route::patch('/shares/{token}', [DocumentShareController::class, 'publicUpdate']);

    Route::get('/ideas', [IdeaController::class, 'index']);
    Route::get('/ideas/{sectionId}', [IdeaController::class, 'show']);

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{productId}', [ProductController::class, 'show']);

    Route::get('/businesses', [BusinessController::class, 'index']);
    Route::get('/businesses/{businessId}', [BusinessController::class, 'show']);

    Route::get('/packages', [PackageController::class, 'index']);
    Route::get('/packages/effort-modes', [PackageController::class, 'effortModes']);
    Route::post('/packages/recommend', [PackageController::class, 'recommend']);
    Route::get('/packages/plan-builder', [PackageController::class, 'planBuilder']);

    Route::get('/how-we-work', [OperationsController::class, 'show']);
    Route::get('/roadmap', [RoadmapController::class, 'index']);

    Route::get('/demo', [DemoController::class, 'show']);

    Route::get('/answers', [SupportController::class, 'answers']);
    Route::get('/careers/jobs', [CareerJobController::class, 'index']);
    Route::get('/careers/jobs/{slug}', [CareerJobController::class, 'show']);
    Route::post('/careers/jobs/{slug}/applications', [CareerApplicationController::class, 'store'])
        ->middleware('throttle:job-applications');

    Route::middleware('auth:api')->group(function () {
        Route::get('/careers/applications/mine', [JobApplicationController::class, 'mine']);
        Route::post('/careers/applications/{reference}/withdraw', [JobApplicationController::class, 'withdraw']);
    });
    Route::get('/faqs', [SupportController::class, 'faqs']);
    Route::get('/support/channels', [SupportController::class, 'channels']);
    Route::post('/support/requests', [SupportController::class, 'store'])->middleware('throttle:support-requests');

    Route::prefix('admin')->middleware(['auth:api', 'admin'])->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::post('/cache/flush', [AdminController::class, 'flushCache']);

        Route::get('/operations', [AdminController::class, 'operations']);
        Route::put('/operations', [AdminController::class, 'updateOperations']);

        Route::get('/demo', [AdminController::class, 'demo']);
        Route::put('/demo', [AdminController::class, 'updateDemo']);

        Route::get('/roadmap', [AdminController::class, 'roadmap']);
        Route::post('/roadmap/phases', [AdminController::class, 'storePhase']);
        Route::put('/roadmap/phases/{phaseId}', [AdminController::class, 'updatePhase']);
        Route::delete('/roadmap/phases/{phaseId}', [AdminController::class, 'destroyPhase']);

        Route::get('/careers/jobs', [AdminCareerJobController::class, 'index']);
        Route::post('/careers/jobs', [AdminCareerJobController::class, 'store']);
        Route::get('/careers/jobs/{id}', [AdminCareerJobController::class, 'show']);
        Route::put('/careers/jobs/{id}', [AdminCareerJobController::class, 'update']);
        Route::patch('/careers/jobs/{id}', [AdminCareerJobController::class, 'update']);
        Route::delete('/careers/jobs/{id}', [AdminCareerJobController::class, 'destroy']);


        Route::get('/careers/applications', [AdminCareerApplicationController::class, 'index']);
        Route::get('/careers/applications/{id}', [AdminCareerApplicationController::class, 'show']);
        Route::patch('/careers/applications/{id}', [AdminCareerApplicationController::class, 'updateStatus']);
        Route::delete('/careers/applications/{id}', [AdminCareerApplicationController::class, 'destroy']);
        Route::post('/careers/applications/{id}/notes', [AdminCareerApplicationController::class, 'addNote']);
        Route::get('/careers/applications/{id}/resume', [AdminCareerApplicationController::class, 'resume']);

        Route::get('/support-requests', [AdminController::class, 'supportRequests']);
        Route::get('/support-requests/{id}', [AdminController::class, 'showSupportRequest']);
        Route::patch('/support-requests/{id}', [AdminController::class, 'updateSupportRequest']);
        Route::delete('/support-requests/{id}', [AdminController::class, 'destroySupportRequest']);

        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{id}', [AdminController::class, 'destroyUser']);

        Route::get('/bookings', [AdminController::class, 'bookings']);
        Route::patch('/bookings/{id}', [AdminController::class, 'updateBooking']);
        Route::delete('/bookings/{id}', [AdminController::class, 'destroyBooking']);

        Route::get('/testimonials', [AdminController::class, 'testimonials']);
        Route::patch('/testimonials/{id}', [AdminController::class, 'updateTestimonial']);
        Route::delete('/testimonials/{id}', [AdminController::class, 'destroyTestimonial']);

        Route::get('/comments', [AdminController::class, 'comments']);
        Route::delete('/comments/{id}', [AdminController::class, 'destroyComment']);

        Route::get('/content/{resource}', [AdminResourceController::class, 'index']);
        Route::post('/content/{resource}', [AdminResourceController::class, 'store']);
        Route::get('/content/{resource}/{id}', [AdminResourceController::class, 'show']);
        Route::put('/content/{resource}/{id}', [AdminResourceController::class, 'update']);
        Route::delete('/content/{resource}/{id}', [AdminResourceController::class, 'destroy']);
    });
});
