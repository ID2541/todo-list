<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Crea un utente di esempio
        User::factory()->create([
            'name' => 'Matteo Lazzareschi',
            'email' => 'example@example.com',
        ]);
    }
}
