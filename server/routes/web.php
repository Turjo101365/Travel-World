<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// Route::get('/', function () {
//     return ['Laravel' => app()->version()];
// });

// Every page of the React app; unknown /api addresses fall through to a JSON 404.
Route::get('{any}', function () {
    return file_get_contents(public_path('index.html'));
})->where('any', '(?!api(/|$)).*');
