-- Sets the starting admin PIN to 1234 (stored as a bcrypt hash, never plain text)
-- You'll be able to change this PIN from inside the admin panel later.
insert into admin_pin (id, pin_hash)
values (1, '$2b$12$kDwbWpOZhRJKj1.EFILljOd1giyWxrApLANmON2wA9EloQWpvRKK2')
on conflict (id) do update set pin_hash = excluded.pin_hash;
