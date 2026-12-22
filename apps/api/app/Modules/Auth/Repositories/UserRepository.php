<?php

namespace App\Modules\Auth\Repositories;

use App\Modules\Auth\Contracts\UserRepositoryInterface;
use App\Modules\Auth\Models\User;

class UserRepository implements UserRepositoryInterface
{
    public function create(array $attributes): User
    {
        return User::query()->create($attributes);
    }

    public function find(int $id): ?User
    {
        return User::query()->find($id);
    }

    public function update(User $user, array $attributes): User
    {
        $user->fill($attributes);
        $user->save();

        return $user->refresh();
    }
}
