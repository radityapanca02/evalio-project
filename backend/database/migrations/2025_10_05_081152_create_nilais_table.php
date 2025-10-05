<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('nilais', function (Blueprint $table) {
            $table->id();
            $table->foreignId('siswa_id')->constrained('users');
            $table->foreignId('penilai_id')->constrained('users');
            $table->decimal('nilai', 5, 2);
            $table->string('grade', 2);
            $table->timestamps();
            
            $table->unique(['siswa_id', 'penilai_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('nilais');
    }
};