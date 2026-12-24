<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'address',
        'profile_photo_path',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    /**
     * Accessors that should be appended to model's array and JSON form.
     *
     * @var array<int, string>
     */
    protected $appends = [
        'profile_photo_url',
        'is_super_admin',
    ];

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [];
    }

    /**
     * Determine whether the user matches the fixed super admin account.
     *
     * @return bool
     */
    public function isSuperAdmin(): bool
    {
        return self::isSuperAdminEmail((string) $this->email);
    }

    /**
     * Determine whether an email address belongs to the fixed super admin account.
     *
     * @param string $email
     * @return bool
     */
    public static function isSuperAdminEmail(string $email): bool
    {
        $superAdminEmail = trim((string) config('admin.email'));

        return $superAdminEmail !== '' && strcasecmp(trim($email), $superAdminEmail) === 0;
    }

    /**
     * Append a frontend-friendly admin flag.
     *
     * @return bool
     */
    public function getIsSuperAdminAttribute(): bool
    {
        return $this->isSuperAdmin();
    }

    /**
     * Set the password attribute (hash the password).
     *
     * @param string $value
     * @return void
     */
    /**
     * One spelling for an email address.
     *
     * Phones capitalise the first letter of a form field, and PostgreSQL sees
     * "Rahim@example.com" and "rahim@example.com" as two different people.
     */
    public static function normaliseEmail(?string $email): string
    {
        return mb_strtolower(trim((string) $email));
    }

    public function setEmailAttribute($value)
    {
        $this->attributes['email'] = self::normaliseEmail($value);
    }

    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = bcrypt($value);
    }

    /**
     * Get all payments for this user.
     *
     * @return HasMany
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Get absolute profile photo URL.
     *
     * @return string|null
     */
    public function getProfilePhotoUrlAttribute(): ?string
    {
        if (!$this->profile_photo_path) {
            return null;
        }

        $url = Storage::disk('public')->url($this->profile_photo_path);
        if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
            return $url;
        }

        $requestBaseUrl = request()?->getSchemeAndHttpHost();
        $baseUrl = rtrim((string) ($requestBaseUrl ?: config('app.url')), '/');
        if ($baseUrl === '') {
            return $url;
        }

        return $baseUrl . $url;
    }
}
