<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    // GET /api/tasks - restituisce solo task non archiviate con notes
    public function index()
    {
        return TaskResource::collection(
            Task::active()
                ->with('notes')
                ->get()
        );
    }

    // GET /api/tasks/archived - task archiviate
    public function archived()
    {
        return TaskResource::collection(
            Task::archived()
                ->with('notes')
                ->get()
        );
    }

    // POST /api/tasks - crea una nuova task
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $task = Task::create($validated);

        return new TaskResource($task);
    }

    // DELETE /api/tasks/{task} - elimina una task
    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(['message' => 'Lista eliminata']);
    }

    // PATCH /api/tasks/{task}/archive - archivia una task
    public function archive(Task $task)
    {
        $task->update(['is_archived' => true]);

        return response()->json(['message' => 'Task archiviata con successo']);
    }

    // PATCH /api/tasks/{task}/unarchive - disarchivia una task
    public function unarchive(Task $task)
    {
        $task->update(['is_archived' => false]);

        return response()->json(['message' => 'Task disarchiviata con successo']);
    }
}
