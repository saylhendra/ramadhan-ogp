-- Aman dijalankan berulang kali.
create table if not exists events (
	id text primary key,
	title text not null,
	grp text not null check (grp in ('menyambut', 'ibadah', 'berbagi', 'idulfitri')),
	summary text not null,
	start_date date not null,
	end_date date not null,
	alt_date date,
	time_text text not null,
	start_time text not null default '',
	end_time text not null default '',
	place text not null,
	audience text not null,
	pending text not null default '',
	contact_label text not null default '',
	contact_message text not null default '',
	published boolean not null default true,
	version integer not null default 1,
	updated_at timestamptz not null default now(),
	updated_by text not null default 'awal',
	check (end_date >= start_date),
	check (alt_date is null or (alt_date > start_date and end_date = start_date))
);
-- Ditambahkan belakangan; database lama mendapat kolom ini saat migrasi dijalankan ulang.
alter table events add column if not exists detail text not null default '';

-- Satu baris: pengaturan umum situs.
create table if not exists settings (
	id integer primary key default 1 check (id = 1),
	data jsonb not null,
	version integer not null default 1,
	updated_at timestamptz not null default now(),
	updated_by text not null default 'awal'
);

-- Kode masuk. Email orang yang bukan admin tidak disimpan, hanya sidik HMAC-nya untuk pembatasan.
create table if not exists login_codes (
	id uuid primary key,
	email text,
	email_hash text not null,
	ip_hash text not null,
	code_hash text not null,
	attempts integer not null default 0,
	used boolean not null default false,
	created_at timestamptz not null default now(),
	expires_at timestamptz not null
);
create index if not exists login_codes_email_idx on login_codes (email_hash, created_at);
create index if not exists login_codes_ip_idx on login_codes (ip_hash, created_at);

create table if not exists sessions (
	token_hash text primary key,
	email text not null,
	created_at timestamptz not null default now(),
	expires_at timestamptz not null
);

create table if not exists history (
	id bigint generated always as identity primary key,
	at timestamptz not null default now(),
	email text not null,
	action text not null,
	label text not null,
	before jsonb,
	after jsonb
);
