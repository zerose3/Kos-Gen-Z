-- KOS GEN Z: pembaruan database (pemesanan kamar, riwayat tinggal, login Google)
-- Jalankan SEKALI di Supabase > SQL Editor pada proyek yang sudah memakai versi sebelumnya.
begin;
alter table rooms drop constraint if exists rooms_status_check;
alter table rooms add constraint rooms_status_check check(status in('Tersedia','Dipesan','Terisi','Perbaikan'));
create table stays(id serial primary key, tenant_id int not null references tenants(id) on delete cascade, room_id int references rooms(id) on delete set null, move_in date not null, move_out date, status text not null default 'Menunggu' check(status in('Menunggu','Aktif','Selesai','Ditolak','Dibatalkan')), created_at timestamptz default now());
create unique index one_open_stay_per_tenant on stays(tenant_id) where status in('Menunggu','Aktif');
create unique index one_open_stay_per_room on stays(room_id) where status in('Menunggu','Aktif');
insert into stays(tenant_id,room_id,move_in,move_out,status)
 select id,room_id,move_in,move_out,case when status='Aktif' then 'Aktif' else 'Selesai' end from tenants;
alter table tenants drop column room_id, drop column move_in, drop column move_out, drop column status;
alter table stays enable row level security;
create policy p_stay_r on stays for select using(is_owner() or tenant_id in(select id from tenants where user_id=auth.uid()));
create policy p_stay_w on stays for all using(is_owner()) with check(is_owner());
drop function if exists public.register_tenant(text,text,text,text,text,text,text,text,text,int,date);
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
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,role,full_name) values(new.id,'tenant',coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name','')); return new; end $$;
commit;
