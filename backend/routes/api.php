<?php

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Validator;

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function publicUser(User $user): array
{
    return [
        'id'          => $user->id,
        'name'        => $user->name,
        'email'       => $user->email,
        'role'        => $user->role,
        'title'       => $user->title,
        'bio'         => $user->bio,
        'skills'      => json_decode($user->skills   ?: '[]', true),
        'portfolio'   => json_decode($user->portfolio ?: '[]', true),
        'hourly_rate' => $user->hourly_rate,
        'rating'      => (float) $user->rating,
        'initials'    => collect(explode(' ', $user->name))
                            ->filter()
                            ->map(fn($p) => strtoupper(mb_substr($p, 0, 1)))
                            ->take(2)
                            ->implode(''),
    ];
}

function notifyUser(?int $userId, string $title, string $body): void
{
    DB::table('marketplace_notifications')->insert([
        'user_id'    => $userId,
        'title'      => $title,
        'body'       => $body,
        'created_at' => now(),
        'updated_at' => now(),
    ]);
}

/* ─────────────────────────────────────────────
   HEALTH CHECK
───────────────────────────────────────────── */
Route::get('/health', fn () => response()->json([
    'status'  => 'ok',
    'message' => 'SkillBridge API running',
    'app'     => config('app.name'),
]));

/* ─────────────────────────────────────────────
   AUTH
───────────────────────────────────────────── */
Route::post('/register', function (Request $request) {
    $v = Validator::make($request->all(), [
        'name'        => ['required', 'string', 'max:80'],
        'email'       => ['required', 'email', 'max:120', 'unique:users,email'],
        'password'    => ['required', 'string', 'min:6'],
        'role'        => ['required', 'in:client,freelancer,admin'],
        'title'       => ['nullable', 'string', 'max:120'],
        'bio'         => ['nullable', 'string', 'max:800'],
        'skills'      => ['nullable', 'array'],
        'portfolio'   => ['nullable', 'array'],
        'hourly_rate' => ['nullable', 'integer', 'min:0'],
    ]);
    if ($v->fails()) {
        return response()->json(['message' => $v->errors()->first()], 422);
    }
    $d    = $v->validated();
    $user = User::create([
        'name'        => $d['name'],
        'email'       => $d['email'],
        'password'    => Hash::make($d['password']),
        'role'        => $d['role'],
        'title'       => $d['title'] ?? ($d['role'] === 'client' ? 'Hiring Client' : 'Freelancer'),
        'bio'         => $d['bio'] ?? null,
        'skills'      => json_encode($d['skills'] ?? []),
        'portfolio'   => json_encode($d['portfolio'] ?? []),
        'hourly_rate' => $d['hourly_rate'] ?? null,
    ]);
    $token = $user->createToken('api')->plainTextToken;
    notifyUser($user->id, 'Welcome to SkillBridge', 'Your account is ready. Start exploring!');
    return response()->json(['message' => 'Account created.', 'user' => publicUser($user), 'token' => $token], 201);
});

Route::post('/login', function (Request $request) {
    $v = Validator::make($request->all(), [
        'email'    => ['required', 'email'],
        'password' => ['required', 'string'],
    ]);
    if ($v->fails()) {
        return response()->json(['message' => 'Enter a valid email and password.'], 422);
    }
    $user = User::where('email', $request->email)->first();
    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json(['message' => 'Invalid login credentials.'], 401);
    }
    $user->tokens()->delete(); // revoke old tokens
    $token = $user->createToken('api')->plainTextToken;
    return response()->json(['message' => 'Logged in.', 'user' => publicUser($user), 'token' => $token]);
});

Route::middleware('auth:sanctum')->post('/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();
    return response()->json(['message' => 'Logged out.']);
});

Route::middleware('auth:sanctum')->get('/me', function (Request $request) {
    return response()->json(['user' => publicUser($request->user())]);
});

/* ─────────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────────── */
Route::middleware('auth:sanctum')->get('/dashboard', function (Request $request) {
    $user = $request->user();

    $jobs = DB::table('marketplace_jobs')
        ->join('users', 'users.id', '=', 'marketplace_jobs.client_id')
        ->select('marketplace_jobs.*', 'users.name as client_name', 'users.rating as client_rating')
        ->when($user->role === 'client', fn($q) => $q->where('marketplace_jobs.client_id', $user->id))
        ->latest('marketplace_jobs.created_at')
        ->get()
        ->map(fn($j) => [
            ...((array) $j),
            'skills'         => json_decode($j->skills, true),
            'proposal_count' => DB::table('proposals')->where('job_id', $j->id)->count(),
        ]);

    $proposals = DB::table('proposals')
        ->join('marketplace_jobs', 'marketplace_jobs.id', '=', 'proposals.job_id')
        ->join('users', 'users.id', '=', 'proposals.freelancer_id')
        ->select('proposals.*', 'marketplace_jobs.title as job_title', 'users.name as freelancer_name', 'users.rating')
        ->when($user->role === 'freelancer', fn($q) => $q->where('proposals.freelancer_id', $user->id))
        ->when($user->role === 'client',     fn($q) => $q->where('marketplace_jobs.client_id', $user->id))
        ->latest('proposals.created_at')
        ->get();

    $contracts = DB::table('contracts')
        ->join('marketplace_jobs', 'marketplace_jobs.id', '=', 'contracts.job_id')
        ->join('users as clients',     'clients.id',     '=', 'contracts.client_id')
        ->join('users as freelancers', 'freelancers.id', '=', 'contracts.freelancer_id')
        ->select('contracts.*', 'marketplace_jobs.title as job_title', 'clients.name as client_name', 'freelancers.name as freelancer_name')
        ->when($user->role === 'client',     fn($q) => $q->where('contracts.client_id', $user->id))
        ->when($user->role === 'freelancer', fn($q) => $q->where('contracts.freelancer_id', $user->id))
        ->latest('contracts.created_at')
        ->get();

    return response()->json([
        'user'          => publicUser($user),
        'jobs'          => $jobs,
        'proposals'     => $proposals,
        'contracts'     => $contracts,
        'messages'      => DB::table('messages')->latest()->limit(100)->get(),
        'transactions'  => DB::table('transactions')->latest()->get(),
        'reviews'       => DB::table('reviews')->latest()->get(),
        'notifications' => DB::table('marketplace_notifications')
            ->where(fn($q) => $q->whereNull('user_id')->orWhere('user_id', $user->id))
            ->whereNull('read_at')
            ->latest()->get(),
        'users' => $user->role === 'admin'
            ? User::latest()->get()->map(fn($u) => publicUser($u))
            : [],
    ]);
});

/* ─────────────────────────────────────────────
   JOBS
───────────────────────────────────────────── */
Route::get('/jobs', function (Request $request) {
    $jobs = DB::table('marketplace_jobs')
        ->join('users', 'users.id', '=', 'marketplace_jobs.client_id')
        ->select('marketplace_jobs.*', 'users.name as client_name')
        ->when($request->status, fn($q, $s) => $q->where('marketplace_jobs.status', $s))
        ->when($request->q, fn($q, $s) => $q->where(fn($q2) =>
            $q2->where('marketplace_jobs.title', 'like', "%$s%")
               ->orWhere('marketplace_jobs.description', 'like', "%$s%")
               ->orWhere('marketplace_jobs.skills', 'like', "%$s%")))
        ->latest('marketplace_jobs.created_at')
        ->get()
        ->map(fn($j) => [
            ...((array) $j),
            'skills'         => json_decode($j->skills, true),
            'proposal_count' => DB::table('proposals')->where('job_id', $j->id)->count(),
        ]);
    return response()->json(['jobs' => $jobs]);
});

Route::get('/jobs/{id}', function (int $id) {
    $j = DB::table('marketplace_jobs')
        ->join('users', 'users.id', '=', 'marketplace_jobs.client_id')
        ->select('marketplace_jobs.*', 'users.name as client_name')
        ->where('marketplace_jobs.id', $id)
        ->first();
    if (!$j) return response()->json(['message' => 'Job not found.'], 404);
    return response()->json(['job' => [
        ...((array) $j),
        'skills'         => json_decode($j->skills, true),
        'proposal_count' => DB::table('proposals')->where('job_id', $id)->count(),
    ]]);
});

Route::middleware('auth:sanctum')->post('/jobs', function (Request $request) {
    $v = Validator::make($request->all(), [
        'title'       => ['required', 'string', 'max:140'],
        'description' => ['required', 'string', 'max:2000'],
        'budget'      => ['required', 'integer', 'min:1'],
        'timeline'    => ['required', 'string', 'max:80'],
        'skills'      => ['required', 'array', 'min:1'],
    ]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    $d     = $v->validated();
    $jobId = DB::table('marketplace_jobs')->insertGetId([
        ...$d,
        'client_id'  => $request->user()->id,
        'skills'     => json_encode($d['skills']),
        'status'     => 'open',
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $job = DB::table('marketplace_jobs')
        ->join('users', 'users.id', '=', 'marketplace_jobs.client_id')
        ->select('marketplace_jobs.*', 'users.name as client_name')
        ->where('marketplace_jobs.id', $jobId)
        ->first();

    notifyUser(null, 'New job posted', $d['title']);
    return response()->json(['message' => 'Job posted.', 'job_id' => $jobId, 'job' => array_merge((array) $job, ['skills' => $d['skills']])], 201);
});

/* ─────────────────────────────────────────────
   PROPOSALS
───────────────────────────────────────────── */
Route::get('/proposals', function (Request $request) {
    $proposals = DB::table('proposals')
        ->join('marketplace_jobs', 'marketplace_jobs.id', '=', 'proposals.job_id')
        ->join('users', 'users.id', '=', 'proposals.freelancer_id')
        ->select('proposals.*', 'marketplace_jobs.title as job_title', 'users.name as freelancer_name')
        ->latest('proposals.created_at')
        ->get();
    return response()->json(['proposals' => $proposals]);
});

Route::middleware('auth:sanctum')->post('/proposals', function (Request $request) {
    $v = Validator::make($request->all(), [
        'job_id'        => ['required', 'exists:marketplace_jobs,id'],
        'intro'         => ['required', 'string', 'max:2000'],
        'price'         => ['required', 'integer', 'min:1'],
        'timeline'      => ['required', 'string', 'max:80'],
        'milestone'     => ['nullable', 'string', 'max:255'],
        'portfolio_url' => ['nullable', 'string', 'max:255'],
    ]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    $proposalId = DB::table('proposals')->insertGetId([...$v->validated(), 'freelancer_id' => $request->user()->id, 'status' => 'submitted', 'created_at' => now(), 'updated_at' => now()]);
    $job = DB::table('marketplace_jobs')->find($request->job_id);
    notifyUser($job->client_id, 'New proposal received', 'A freelancer applied to: ' . $job->title);
    return response()->json(['message' => 'Proposal sent.', 'proposal_id' => $proposalId], 201);
});

/* ─────────────────────────────────────────────
   HIRE / CONTRACTS
───────────────────────────────────────────── */
Route::middleware('auth:sanctum')->post('/hire', function (Request $request) {
    $proposal = DB::table('proposals')->find($request->integer('proposal_id'));
    if (!$proposal) return response()->json(['message' => 'Proposal not found.'], 404);

    $job = DB::table('marketplace_jobs')->find($proposal->job_id);
    if ($job->client_id !== $request->user()->id) return response()->json(['message' => 'Unauthorized.'], 403);
    if ($job->status !== 'open') return response()->json(['message' => 'Job is no longer open.'], 400);
    $fee = (int) round($proposal->price * 0.1);

    $contractId = DB::table('contracts')->insertGetId([
        'job_id'        => $job->id,
        'client_id'     => $job->client_id,
        'freelancer_id' => $proposal->freelancer_id,
        'amount'        => $proposal->price,
        'platform_fee'  => $fee,
        'milestone'     => $proposal->milestone ?? 'First delivery',
        'status'        => 'escrow_funded',
        'created_at'    => now(),
        'updated_at'    => now(),
    ]);

    DB::table('marketplace_jobs')->where('id', $job->id)->update(['status' => 'hired', 'updated_at' => now()]);
    DB::table('proposals')->where('job_id', $job->id)->update(['status' => 'declined', 'updated_at' => now()]);
    DB::table('proposals')->where('id', $proposal->id)->update(['status' => 'accepted', 'updated_at' => now()]);
    DB::table('transactions')->insert([
        'contract_id' => $contractId,
        'user_id'     => $job->client_id,
        'type'        => 'escrow_hold',
        'amount'      => $proposal->price,
        'status'      => 'completed',
        'created_at'  => now(),
        'updated_at'  => now(),
    ]);

    notifyUser($proposal->freelancer_id, 'You were hired! 🎉', 'A client accepted your proposal for: ' . $job->title);
    return response()->json(['message' => 'Hired. Escrow funded.', 'contract_id' => $contractId], 201);
});

Route::middleware('auth:sanctum')->post('/contracts/{contract}/submit', function (Request $request, int $contract) {
    $row = DB::table('contracts')->find($contract);
    if (!$row || $row->freelancer_id !== $request->user()->id) return response()->json(['message' => 'Unauthorized or not found.'], 403);

    $v = Validator::make($request->all(), ['submission' => ['required', 'string', 'max:2000']]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    DB::table('contracts')->where('id', $contract)->update(['submission' => $request->submission, 'status' => 'submitted', 'updated_at' => now()]);
    notifyUser($row->client_id, 'Work submitted for review', 'Your freelancer submitted work. Review and approve to release payment.');
    return response()->json(['message' => 'Work submitted.']);
});

Route::middleware('auth:sanctum')->post('/contracts/{contract}/approve', function (Request $request, int $contract) {
    $row = DB::table('contracts')->find($contract);
    if (!$row || $row->client_id !== $request->user()->id) return response()->json(['message' => 'Unauthorized or not found.'], 403);

    DB::table('contracts')->where('id', $contract)->update(['status' => 'paid', 'updated_at' => now()]);
    DB::table('transactions')->insert([
        'contract_id' => $contract,
        'user_id'     => $row->freelancer_id,
        'type'        => 'payment_release',
        'amount'      => $row->amount - $row->platform_fee,
        'status'      => 'completed',
        'created_at'  => now(),
        'updated_at'  => now(),
    ]);
    notifyUser($row->freelancer_id, 'Payment released! 💰', 'The client approved your work. Payment is now in your account.');
    return response()->json(['message' => 'Payment released.']);
});

/* ─────────────────────────────────────────────
   MESSAGES
───────────────────────────────────────────── */
Route::middleware('auth:sanctum')->post('/messages', function (Request $request) {
    $v = Validator::make($request->all(), [
        'contract_id' => ['nullable', 'exists:contracts,id'],
        'receiver_id' => ['required', 'exists:users,id'],
        'body'        => ['required', 'string', 'max:2000'],
    ]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    $id = DB::table('messages')->insertGetId([...$v->validated(), 'sender_id' => $request->user()->id, 'created_at' => now(), 'updated_at' => now()]);
    notifyUser($request->receiver_id, 'New message', $request->body);
    return response()->json(['message' => 'Sent.', 'message_id' => $id], 201);
});

/* ─────────────────────────────────────────────
   REVIEWS
───────────────────────────────────────────── */
Route::middleware('auth:sanctum')->post('/reviews', function (Request $request) {
    $v = Validator::make($request->all(), [
        'contract_id'  => ['required', 'exists:contracts,id'],
        'reviewee_id'  => ['required', 'exists:users,id'],
        'rating'       => ['required', 'integer', 'min:1', 'max:5'],
        'comment'      => ['required', 'string', 'max:800'],
    ]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    DB::table('reviews')->insert([...$v->validated(), 'reviewer_id' => $request->user()->id, 'created_at' => now(), 'updated_at' => now()]);
    $avg = DB::table('reviews')->where('reviewee_id', $request->reviewee_id)->avg('rating') ?: 5;
    User::where('id', $request->reviewee_id)->update(['rating' => round($avg, 2)]);
    return response()->json(['message' => 'Review saved.'], 201);
});

/* ─────────────────────────────────────────────
   NOTIFICATIONS
───────────────────────────────────────────── */
Route::middleware('auth:sanctum')->get('/notifications', function (Request $request) {
    $notes = DB::table('marketplace_notifications')
        ->where(fn($q) => $q->whereNull('user_id')->orWhere('user_id', $request->user()->id))
        ->latest()->limit(30)->get();
    return response()->json(['notifications' => $notes]);
});

Route::middleware('auth:sanctum')->post('/notifications/read-all', function (Request $request) {
    DB::table('marketplace_notifications')
        ->where('user_id', $request->user()->id)
        ->whereNull('read_at')
        ->update(['read_at' => now()]);
    return response()->json(['message' => 'Marked read.']);
});

/* ─────────────────────────────────────────────
   PROFILE
───────────────────────────────────────────── */
Route::get('/users/{id}', function (int $id) {
    $user = User::find($id);
    if (!$user) return response()->json(['message' => 'User not found.'], 404);
    return response()->json(['user' => publicUser($user)]);
});

Route::middleware('auth:sanctum')->put('/profile', function (Request $request) {
    $user = $request->user();
    $v = Validator::make($request->all(), [
        'name'        => ['sometimes', 'string', 'max:80'],
        'title'       => ['nullable', 'string', 'max:120'],
        'bio'         => ['nullable', 'string', 'max:800'],
        'skills'      => ['nullable', 'array'],
        'hourly_rate' => ['nullable', 'integer', 'min:0'],
    ]);
    if ($v->fails()) return response()->json(['message' => $v->errors()->first()], 422);

    $d = $v->validated();
    if (isset($d['skills'])) $d['skills'] = json_encode($d['skills']);
    $user->update($d);
    return response()->json(['message' => 'Profile updated.', 'user' => publicUser($user->fresh())]);
});

/* ─────────────────────────────────────────────
   SEARCH
───────────────────────────────────────────── */
Route::get('/search', function (Request $request) {
    $q = $request->get('q', '');
    if (!$q) return response()->json(['jobs' => [], 'freelancers' => []]);

    $jobs = DB::table('marketplace_jobs')
        ->join('users', 'users.id', '=', 'marketplace_jobs.client_id')
        ->select('marketplace_jobs.*', 'users.name as client_name')
        ->where(fn($query) =>
            $query->where('marketplace_jobs.title', 'like', "%$q%")
                  ->orWhere('marketplace_jobs.description', 'like', "%$q%")
                  ->orWhere('marketplace_jobs.skills', 'like', "%$q%"))
        ->latest('marketplace_jobs.created_at')
        ->limit(20)->get()
        ->map(fn($j) => [...((array) $j), 'skills' => json_decode($j->skills, true)]);

    $freelancers = User::where('role', 'freelancer')
        ->where(fn($q2) => $q2->where('name', 'like', "%$q%")
                              ->orWhere('title', 'like', "%$q%")
                              ->orWhere('skills', 'like', "%$q%"))
        ->limit(20)->get()
        ->map(fn($u) => publicUser($u));

    return response()->json(['jobs' => $jobs, 'freelancers' => $freelancers]);
});

/* ─────────────────────────────────────────────
   SEED DEMO
───────────────────────────────────────────── */
Route::post('/seed-demo', function () {
    if (User::where('email', 'client@skillbridge.test')->exists()) {
        return response()->json(['message' => 'Demo data already exists. Login with client@skillbridge.test / password']);
    }

    $client = User::create([
        'name' => 'Priya Client', 'email' => 'client@skillbridge.test',
        'password' => Hash::make('password'), 'role' => 'client',
        'title' => 'Startup Founder', 'bio' => 'Hiring product builders for early-stage marketplace work.',
        'skills' => json_encode([]), 'portfolio' => json_encode([]),
    ]);
    $freelancer = User::create([
        'name' => 'Aarav Freelancer', 'email' => 'freelancer@skillbridge.test',
        'password' => Hash::make('password'), 'role' => 'freelancer',
        'title' => 'React & Laravel Developer', 'bio' => 'I build marketplaces, dashboards, and SaaS MVPs with clean code.',
        'skills' => json_encode(['React', 'Laravel', 'UI/UX', 'APIs', 'MySQL']),
        'portfolio' => json_encode(['https://example.com/marketplace', 'https://example.com/dashboard']),
        'hourly_rate' => 1800,
    ]);
    User::create([
        'name' => 'Admin User', 'email' => 'admin@skillbridge.test',
        'password' => Hash::make('password'), 'role' => 'admin',
        'title' => 'Marketplace Admin', 'skills' => json_encode([]), 'portfolio' => json_encode([]),
    ]);

    $jobId = DB::table('marketplace_jobs')->insertGetId([
        'client_id' => $client->id, 'status' => 'open',
        'title' => 'Need a React + Laravel developer for a marketplace website',
        'description' => 'Build job posting, proposals, contracts, real-time chat, and escrow-style payment screens using React and Laravel.',
        'budget' => 25000, 'timeline' => '12 days',
        'skills' => json_encode(['React', 'Laravel', 'Marketplace', 'MySQL']),
        'created_at' => now(), 'updated_at' => now(),
    ]);

    notifyUser($client->id, 'Welcome to SkillBridge!', 'Your client account is ready. Post jobs to get started.');
    notifyUser($freelancer->id, 'Welcome to SkillBridge!', 'Your freelancer profile is live. Browse jobs and send proposals.');

    return response()->json(['message' => 'Demo data created! Login with client@skillbridge.test / password']);
});
