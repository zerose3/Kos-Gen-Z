-- KOS GEN Z: pembaruan 3 (fitur Pengeluaran dan Laporan untuk pemilik)
-- Jalankan SEKALI di Supabase > SQL Editor.
create table expenses(id serial primary key, expense_date date not null, category text not null check(category in('Listrik','Air','Perawatan','Gaji Penjaga','Lainnya')), description text not null, amount int not null check(amount>0), created_at timestamptz default now());
alter table expenses enable row level security;
create policy p_exp on expenses for all using(is_owner()) with check(is_owner());
