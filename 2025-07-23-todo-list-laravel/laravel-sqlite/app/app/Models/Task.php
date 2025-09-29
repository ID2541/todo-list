<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Note;

class Task extends Model
{
    protected $fillable = ['name', 'is_archived'];

    protected $table = 'tasks';

    protected $attributes = [
        'is_archived' => false,
    ];

    public function notes(): HasMany
    {
        return $this->hasMany(Note::class);
    }

    public function scopeArchived($query)
    {
        return $query->where('is_archived', true);
    }

    public function scopeActive($query)
    {
        return $query->where('is_archived', false);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class);
    }
}
