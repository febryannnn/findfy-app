<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FindfyTest extends TestCase
{
    use RefreshDatabase;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->category = Category::create(['name' => 'Dompet', 'slug' => 'dompet', 'icon' => 'wallet']);
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => 'admin'])->save();

        return $user;
    }

    private function payload(array $override = []): array
    {
        return [
            'type' => 'found',
            'category_id' => $this->category->id,
            'title' => 'Dompet cokelat',
            'description' => 'Dompet kulit warna cokelat tua.',
            'location' => 'Perpustakaan',
            'occurred_on' => now()->toDateString(),
            'secret_detail' => 'Ada foto 3x4',
            ...$override,
        ];
    }

    private function item(User $owner, string $type = 'found'): Item
    {
        return $owner->items()->create($this->payload(['type' => $type]));
    }

    public function test_register_always_creates_regular_user_and_token_works(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Rina',
            'email' => 'rina@example.test',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
            'role' => 'admin',
        ])->assertCreated()->assertJsonPath('user.role', 'user');

        $this->withToken($response->json('token'))->getJson('/api/me')->assertOk()->assertJsonPath('data.email', 'rina@example.test');
    }

    public function test_login_rejects_wrong_password_and_logout_revokes_token(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'salah'])->assertUnprocessable();

        $token = $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk()->json('token');
        $this->withToken($token)->postJson('/api/logout')->assertNoContent();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_guest_cannot_read_items(): void
    {
        $this->getJson('/api/items')->assertUnauthorized();
        $this->getJson('/api/public/stats')->assertOk();
    }

    public function test_user_can_create_update_and_delete_own_item_with_photo(): void
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->create());

        $id = $this->post('/api/items', $this->payload(['image' => UploadedFile::fake()->image('a.jpg')]), ['Accept' => 'application/json'])
            ->assertCreated()->json('data.id');
        $path = Item::find($id)->image_path;
        Storage::disk('public')->assertExists($path);

        $update = $this->payload(['title' => 'Dompet hitam']);
        unset($update['type']);
        $this->putJson("/api/items/$id", $update)->assertOk()->assertJsonPath('data.title', 'Dompet hitam');

        $this->deleteJson("/api/items/$id")->assertNoContent();
        Storage::disk('public')->assertMissing($path);
    }

    public function test_item_validation(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/items', $this->payload([
            'title' => 'a',
            'description' => 'pendek',
            'occurred_on' => now()->addDay()->toDateString(),
        ]))->assertUnprocessable()->assertJsonValidationErrors(['title', 'description', 'occurred_on']);
    }

    public function test_other_user_cannot_edit_item_or_see_private_fields(): void
    {
        $item = $this->item(User::factory()->create(['phone' => '0812']));
        Sanctum::actingAs(User::factory()->create());

        $this->getJson("/api/items/{$item->id}")
            ->assertOk()
            ->assertJsonMissingPath('data.secret_detail')
            ->assertJsonPath('data.reporter.phone', null);

        $update = $this->payload();
        unset($update['type']);
        $this->putJson("/api/items/{$item->id}", $update)->assertForbidden();
        $this->deleteJson("/api/items/{$item->id}")->assertForbidden();
    }

    public function test_search_and_filter(): void
    {
        $user = User::factory()->create();
        $this->item($user);
        $user->items()->create($this->payload(['type' => 'lost', 'title' => 'Kunci motor']));
        Sanctum::actingAs($user);

        $this->getJson('/api/items?q=Kunci')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/items?type=found')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/items?status=returned')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_claim_flow_from_submission_to_handover(): void
    {
        $finder = User::factory()->create(['phone' => '0812']);
        [$owner, $other] = User::factory()->count(2)->create();
        $item = $this->item($finder);
        $proof = ['proof' => 'Di dalamnya ada pas foto 3x4 saya.'];

        Sanctum::actingAs($finder);
        $this->postJson("/api/items/{$item->id}/claims", $proof)->assertUnprocessable();

        Sanctum::actingAs($owner);
        $claimId = $this->postJson("/api/items/{$item->id}/claims", $proof)->assertCreated()->json('data.id');
        $this->postJson("/api/items/{$item->id}/claims", $proof)->assertUnprocessable();
        $this->patchJson("/api/claims/$claimId", ['status' => 'approved'])->assertForbidden();

        Sanctum::actingAs($other);
        $otherId = $this->postJson("/api/items/{$item->id}/claims", $proof)->assertCreated()->json('data.id');

        Sanctum::actingAs($this->admin());
        $this->patchJson("/api/claims/$claimId", ['status' => 'completed'])->assertUnprocessable();
        $this->patchJson("/api/claims/$claimId", ['status' => 'approved'])->assertOk();
        $this->assertDatabaseHas('claims', ['id' => $otherId, 'status' => 'rejected']);
        $this->assertSame('claimed', $item->fresh()->status);

        Sanctum::actingAs($owner);
        $this->getJson("/api/items/{$item->id}")->assertJsonPath('data.reporter.phone', '0812');

        Sanctum::actingAs($finder);
        $this->deleteJson("/api/items/{$item->id}")->assertForbidden();

        Sanctum::actingAs($this->admin());
        $this->patchJson("/api/claims/$claimId", ['status' => 'completed'])->assertOk();
        $this->assertSame('returned', $item->fresh()->status);
    }

    public function test_lost_item_cannot_be_claimed_but_can_be_resolved_by_owner(): void
    {
        $owner = User::factory()->create();
        $item = $this->item($owner, 'lost');

        Sanctum::actingAs(User::factory()->create());
        $this->postJson("/api/items/{$item->id}/claims", ['proof' => str_repeat('a', 30)])->assertUnprocessable();
        $this->postJson("/api/items/{$item->id}/resolve")->assertForbidden();

        Sanctum::actingAs($owner);
        $this->postJson("/api/items/{$item->id}/resolve")->assertOk()->assertJsonPath('data.status', 'returned');
    }

    public function test_only_admin_manages_categories_and_used_category_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->postJson('/api/categories', ['name' => 'Tas', 'icon' => 'bag'])->assertForbidden();

        $this->item($user);
        Sanctum::actingAs($this->admin());
        $id = $this->postJson('/api/categories', ['name' => 'Tas', 'icon' => 'bag'])->assertCreated()->json('data.id');
        $this->putJson("/api/categories/$id", ['name' => 'Tas Ransel', 'icon' => 'bag'])->assertOk();
        $this->deleteJson("/api/categories/$id")->assertNoContent();
        $this->deleteJson("/api/categories/{$this->category->id}")->assertUnprocessable();
    }

    public function test_admin_changes_roles_but_not_their_own(): void
    {
        $admin = $this->admin();
        $user = User::factory()->create();
        Sanctum::actingAs($admin);

        $this->patchJson("/api/users/{$user->id}", ['role' => 'admin'])->assertOk()->assertJsonPath('data.role', 'admin');
        $this->patchJson("/api/users/{$admin->id}", ['role' => 'user'])->assertUnprocessable();
    }

    public function test_dashboard_and_pdf_report(): void
    {
        $user = User::factory()->create();
        $this->item($user);
        Sanctum::actingAs($user);

        $this->getJson('/api/dashboard')->assertOk()->assertJsonPath('totals.found', 1)->assertJsonCount(6, 'monthly');

        $response = $this->get('/api/reports/items.pdf?type=found');
        $response->assertOk()->assertHeader('content-type', 'application/pdf');
        $this->assertStringStartsWith('%PDF', $response->getContent());
    }

    public function test_photos_go_to_the_configured_uploads_disk(): void
    {
        config(['filesystems.uploads' => 's3']);
        Storage::fake('s3');
        Sanctum::actingAs(User::factory()->create());

        $id = $this->post('/api/items', $this->payload(['image' => UploadedFile::fake()->image('a.jpg')]), ['Accept' => 'application/json'])
            ->assertCreated()->json('data.id');
        $path = Item::find($id)->image_path;
        Storage::disk('s3')->assertExists($path);

        $this->deleteJson("/api/items/$id")->assertNoContent();
        Storage::disk('s3')->assertMissing($path);
    }

    public function test_production_seeder_creates_one_admin_and_no_demo_data(): void
    {
        config(['findfy.admin_email' => 'boss@example.test', 'findfy.admin_password' => 'a-long-test-password']);

        $this->seed(\Database\Seeders\ProductionSeeder::class);
        $this->seed(\Database\Seeders\ProductionSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseHas('users', ['email' => 'boss@example.test', 'role' => 'admin']);
        $this->assertDatabaseCount('items', 0);
    }
}
