<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tag;
use App\Models\Task;
use Illuminate\Http\Request;

class TagController extends Controller
{
    public function index()
    {
        return Tag::all();
    }

    public function store(Request $request)
    {
        $request->validate(['name' => 'required|string|unique:tags,name']);
        return Tag::create($request->all());
    }

    public function show(Tag $tag)
    {
        return $tag;
    }

    public function update(Request $request, Tag $tag)
    {
        $request->validate(['name' => 'required|string|unique:tags,name,' . $tag->id]);
        $tag->update($request->all());
        return $tag;
    }

    public function destroy(Tag $tag)
    {
        $tag->delete();
        return response()->noContent();
    }

    public function assign(Task $task, Tag $tag)
    {
        $task->tags()->syncWithoutDetaching([$tag->id]);
        return response()->json(['message' => 'Tag assegnato.']);
    }

    public function remove(Task $task, Tag $tag)
    {
        $task->tags()->detach($tag->id);
        return response()->json(['message' => 'Tag rimosso.']);
    }
}
