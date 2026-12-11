<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ClaimController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\UserController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

Route::post('register', [AuthController::class, 'register'])->middleware('throttle:30,1');
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');
Route::get('public/stats', [DashboardController::class, 'publicStats']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me']);
    Route::get('dashboard', [DashboardController::class, 'index']);

    Route::apiResource('items', ItemController::class);
    Route::post('items/{item}/resolve', [ItemController::class, 'resolve']);

    Route::get('claims', [ClaimController::class, 'index']);
    Route::post('items/{item}/claims', [ClaimController::class, 'store']);
    Route::delete('claims/{claim}', [ClaimController::class, 'destroy']);

    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('reports/items.pdf', [ReportController::class, 'items']);

    Route::middleware(EnsureAdmin::class)->group(function () {
        Route::patch('claims/{claim}', [ClaimController::class, 'update']);
        Route::apiResource('categories', CategoryController::class)->only(['store', 'update', 'destroy']);
        Route::get('users', [UserController::class, 'index']);
        Route::patch('users/{user}', [UserController::class, 'update']);
    });
});
