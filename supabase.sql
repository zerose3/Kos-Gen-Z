-- KOS GEN Z v2: jalankan seluruh file ini di Supabase > SQL Editor (cukup sekali)
create table profiles(id uuid primary key references auth.users(id) on delete cascade, role text not null default 'tenant' check(role in('owner','tenant')), full_name text default '', rules_accepted_at timestamptz);
create table rooms(id serial primary key, room_no text unique not null check(room_no ~ '^[A-C][0-9]{2}$'), type text not null check(type in('Standar','Deluxe')), description text, facilities text, price int not null check(price>0), status text not null default 'Tersedia' check(status in('Tersedia','Dipesan','Terisi','Perbaikan')), photos text[] not null default '{}', created_at timestamptz default now());
create table tenants(id serial primary key, user_id uuid unique not null references auth.users(id) on delete cascade, nik char(16) unique not null check(nik ~ '^[0-9]{16}$'), name text not null, gender char(1) not null check(gender in('L','P')), phone text not null check(phone ~ '^08[0-9]{8,11}$'), email text, address text not null, occupation text not null, emergency_name text not null, emergency_phone text not null check(emergency_phone ~ '^08[0-9]{8,11}$'));
create table stays(id serial primary key, tenant_id int not null references tenants(id) on delete cascade, room_id int references rooms(id) on delete set null, move_in date not null, move_out date, status text not null default 'Menunggu' check(status in('Menunggu','Aktif','Selesai','Ditolak','Dibatalkan')), created_at timestamptz default now());
create unique index one_open_stay_per_tenant on stays(tenant_id) where status in('Menunggu','Aktif');
create unique index one_open_stay_per_room on stays(room_id) where status in('Menunggu','Aktif');
create table bills(id serial primary key, tenant_id int not null references tenants(id) on delete cascade, period text not null check(period ~ '^[0-9]{4}-[0-9]{2}$'), amount int not null check(amount>0), due_date date not null, note text, paid_at date, method text check(method in('Transfer Bank','Tunai')), paid_amount int, proof_path text, status text not null default 'Belum Bayar' check(status in('Belum Bayar','Menunggu Verifikasi','Lunas')), unique(tenant_id,period));
create table complaints(id serial primary key, tenant_id int not null references tenants(id) on delete cascade, type text not null check(type in('Keluhan','Informasi')), message text not null, attachment_path text, status text not null default 'Baru' check(status in('Baru','Diproses','Selesai')), response text, responded_at timestamptz, created_at timestamptz default now());
create table announcements(id serial primary key, title text not null, body text not null, created_at timestamptz default now());

create function public.is_owner() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='owner') $$;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,role,full_name) values(new.id,'tenant',coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name','')); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table profiles enable row level security; alter table rooms enable row level security; alter table tenants enable row level security; alter table bills enable row level security; alter table complaints enable row level security; alter table announcements enable row level security;
create policy p_prof on profiles for select using(id=auth.uid() or is_owner());
create policy p_room_r on rooms for select using(true);
create policy p_room_w on rooms for all using(is_owner()) with check(is_owner());
create policy p_ten_r on tenants for select using(user_id=auth.uid() or is_owner());
create policy p_ten_w on tenants for all using(is_owner()) with check(is_owner());
alter table stays enable row level security;
create policy p_stay_r on stays for select using(is_owner() or tenant_id in(select id from tenants where user_id=auth.uid()));
create policy p_stay_w on stays for all using(is_owner()) with check(is_owner());
create policy p_bill_r on bills for select using(is_owner() or tenant_id in(select id from tenants where user_id=auth.uid()));
create policy p_bill_w on bills for all using(is_owner()) with check(is_owner());
create policy p_cmp_r on complaints for select using(is_owner() or tenant_id in(select id from tenants where user_id=auth.uid()));
create policy p_cmp_i on complaints for insert with check(tenant_id in(select id from tenants where user_id=auth.uid()));
create policy p_cmp_u on complaints for update using(is_owner()) with check(is_owner());
create policy p_ann_r on announcements for select using(auth.uid() is not null);
create policy p_ann_w on announcements for all using(is_owner()) with check(is_owner());

create function public.book_room(p_nik text,p_name text,p_gender text,p_phone text,p_email text,p_address text,p_occupation text,p_emergency_name text,p_emergency_phone text,p_room_id int,p_move_in date) returns int language plpgsql security definer set search_path=public as $$
declare v_t int; v_s int;
begin
 if auth.uid() is null then raise exception 'Belum login'; end if;
 perform 1 from rooms where id=p_room_id and status='Tersedia' for update;
 if not found then raise exception 'Kamar sudah tidak tersedia'; end if;
 insert into tenants(user_id,nik,name,gender,phone,email,address,occupation,emergency_name,emergency_phone) values(auth.uid(),p_nik,p_name,p_gender,p_phone,p_email,p_address,p_occupation,p_emergency_name,p_emergency_phone)
 on conflict(user_id) do update set nik=excluded.nik,name=excluded.name,gender=excluded.gender,phone=excluded.phone,address=excluded.address,occupation=excluded.occupation,emergency_name=excluded.emergency_name,emergency_phone=excluded.emergency_phone
 returning id into v_t;
 insert into stays(tenant_id,room_id,move_in,status) values(v_t,p_room_id,p_move_in,'Menunggu') returning id into v_s;
 update rooms set status='Dipesan' where id=p_room_id;
 update profiles set full_name=p_name where id=auth.uid();
 return v_s;
end $$;
create function public.cancel_booking(p_stay int) returns void language plpgsql security definer set search_path=public as $$
declare v_room int;
begin
 select room_id into v_room from stays where id=p_stay and status='Menunggu' and tenant_id in(select id from tenants where user_id=auth.uid());
 if not found then raise exception 'Pemesanan tidak ditemukan'; end if;
 update stays set status='Dibatalkan' where id=p_stay;
 update rooms set status='Tersedia' where id=v_room and status='Dipesan';
end $$;
create function public.review_stay(p_stay int,p_approve boolean) returns void language plpgsql security definer set search_path=public as $$
declare v_room int;
begin
 if not is_owner() then raise exception 'Hanya pemilik'; end if;
 select room_id into v_room from stays where id=p_stay and status='Menunggu';
 if not found then raise exception 'Pemesanan tidak ditemukan'; end if;
 if p_approve then update stays set status='Aktif' where id=p_stay; update rooms set status='Terisi' where id=v_room;
 else update stays set status='Ditolak' where id=p_stay; update rooms set status='Tersedia' where id=v_room and status='Dipesan'; end if;
end $$;
create function public.accept_rules() returns void language sql security definer set search_path=public as $$ update profiles set rules_accepted_at=now() where id=auth.uid() $$;
create function public.submit_payment(p_bill int,p_method text,p_date date,p_amount int,p_path text) returns void language plpgsql security definer set search_path=public as $$
begin
 update bills set status='Menunggu Verifikasi',method=p_method,paid_at=p_date,paid_amount=p_amount,proof_path=p_path where id=p_bill and status='Belum Bayar' and tenant_id in(select id from tenants where user_id=auth.uid());
 if not found then raise exception 'Tagihan tidak ditemukan'; end if;
end $$;

insert into storage.buckets(id,name,public) values('room-photos','room-photos',true),('payment-proofs','payment-proofs',false),('complaint-attachments','complaint-attachments',false) on conflict do nothing;
create policy s_room_w on storage.objects for all to authenticated using(bucket_id='room-photos' and public.is_owner()) with check(bucket_id='room-photos' and public.is_owner());
create policy s_room_r on storage.objects for select using(bucket_id='room-photos');
create policy s_pay_i on storage.objects for insert to authenticated with check(bucket_id in('payment-proofs','complaint-attachments') and (storage.foldername(name))[1]=auth.uid()::text);
create policy s_pay_r on storage.objects for select to authenticated using(bucket_id in('payment-proofs','complaint-attachments') and ((storage.foldername(name))[1]=auth.uid()::text or public.is_owner()));

insert into rooms(room_no,type,description,facilities,price,status) values
('A01','Standar','Kamar nyaman untuk mahasiswa dan pekerja.','Kasur, lemari, kipas, meja belajar',800000,'Tersedia'),('A02','Standar','Kamar nyaman untuk mahasiswa dan pekerja.','Kasur, lemari, kipas, meja belajar',800000,'Tersedia'),('A03','Standar','Kamar nyaman untuk mahasiswa dan pekerja.','Kasur, lemari, kipas, meja belajar',800000,'Tersedia'),
('B01','Deluxe','Kamar luas dengan kamar mandi dalam.','AC, kamar mandi dalam, WiFi, lemari, meja kerja',1200000,'Tersedia'),('B02','Deluxe','Kamar luas dengan kamar mandi dalam.','AC, kamar mandi dalam, WiFi, lemari, meja kerja',1200000,'Tersedia'),('B03','Deluxe','Kamar luas dengan kamar mandi dalam.','AC, kamar mandi dalam, WiFi, lemari, meja kerja',1200000,'Perbaikan'),
('C01','Standar','Kamar dekat area parkir.','Kasur, lemari, kipas',850000,'Tersedia'),('C02','Deluxe','Kamar luas dengan kamar mandi dalam.','AC, kamar mandi dalam, WiFi, lemari',1200000,'Tersedia');
insert into announcements(title,body) values('Jam tenang malam','Mulai pukul 22.00 mohon kecilkan suara musik dan obrolan.'),('Pembayaran sewa','Jatuh tempo setiap tanggal 5. Kirim bukti bayar lewat menu Pembayaran.');

-- Jadikan akun pemilik (ganti emailnya setelah membuat user di Authentication > Users):
-- update public.profiles set role='owner', full_name='Pemilik Kos' where id=(select id from auth.users where email='owner@contoh.com');

-- Data diri penyewa dan penempatan kamar oleh pemilik
create function public.save_profile(p_nik text,p_name text,p_gender text,p_phone text,p_email text,p_address text,p_occupation text,p_emergency_name text,p_emergency_phone text) returns int language plpgsql security definer set search_path=public as $$
declare v int;
begin
 if auth.uid() is null then raise exception 'Belum login'; end if;
 insert into tenants(user_id,nik,name,gender,phone,email,address,occupation,emergency_name,emergency_phone) values(auth.uid(),p_nik,p_name,p_gender,p_phone,p_email,p_address,p_occupation,p_emergency_name,p_emergency_phone)
 on conflict(user_id) do update set nik=excluded.nik,name=excluded.name,gender=excluded.gender,phone=excluded.phone,address=excluded.address,occupation=excluded.occupation,emergency_name=excluded.emergency_name,emergency_phone=excluded.emergency_phone
 returning id into v;
 update profiles set full_name=p_name where id=auth.uid();
 return v;
end $$;
create function public.assign_room(p_tenant int,p_room int,p_move_in date) returns int language plpgsql security definer set search_path=public as $$
declare v int;
begin
 if not is_owner() then raise exception 'Hanya pemilik'; end if;
 perform 1 from rooms where id=p_room and status='Tersedia' for update;
 if not found then raise exception 'Kamar tidak tersedia'; end if;
 insert into stays(tenant_id,room_id,move_in,status) values(p_tenant,p_room,p_move_in,'Aktif') returning id into v;
 update rooms set status='Terisi' where id=p_room;
 return v;
end $$;

-- Pengeluaran dan Laporan
create table expenses(id serial primary key, expense_date date not null, category text not null check(category in('Listrik','Air','Perawatan','Gaji Penjaga','Lainnya')), description text not null, amount int not null check(amount>0), created_at timestamptz default now());
alter table expenses enable row level security;
create policy p_exp on expenses for all using(is_owner()) with check(is_owner());
