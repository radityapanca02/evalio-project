<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('nis', 6)->unique();
            $table->string('nama');
            $table->integer('absen')->nullable();
            $table->enum('role', ['admin', 'guru', 'siswa'])->default('siswa');
            $table->string('password');
            $table->boolean('is_logged_in')->default(false);
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('users');
    }
};