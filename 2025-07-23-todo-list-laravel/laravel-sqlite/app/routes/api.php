<?php

use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\Api\TagController;
use Illuminate\Support\Facades\Route;

// Rotte generali senza parametri dinamici
Route::get('/tasks', [TaskController::class, 'index']);
Route::get('/tasks/archived', [TaskController::class, 'archived']);
Route::post('/tasks', [TaskController::class, 'store']);

// Rotte con azioni specifiche
Route::patch('/tasks/{task}/archive', [TaskController::class, 'archive']);
Route::patch('/tasks/{task}/unarchive', [TaskController::class, 'unarchive']);
Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);

// Gestione tags
Route::post('/tasks/{task}/tags/{tag}', [TaskController::class, 'attachTag']);
Route::delete('/tasks/{task}/tags/{tag}', [TaskController::class, 'detachTag']);

// Gestione notes
Route::get('/tasks/{task}/notes', [NoteController::class, 'index']);
Route::post('/tasks/{task}/notes', [NoteController::class, 'store']);
Route::delete('/tasks/{task}/notes/completed', [NoteController::class, 'destroyCompleted']);

Route::apiResource('tags', TagController::class);

// Rotte per assegnare/disassegnare tag a una lista
Route::post('/tasks/{task}/tags/{tag}', [TagController::class, 'assign']);
Route::delete('/tasks/{task}/tags/{tag}', [TagController::class, 'remove']);
