create function add_block(p_start timestamp,p_end timestamp,p_reason text) returns void language plpgsql as $$
begin
  perform pg_advisory_xact_lock(269135);
  insert into blocks(starts,ends,reason) values (p_start at time zone 'America/Sao_Paulo',p_end at time zone 'America/Sao_Paulo',p_reason);
end $$;
create function save_course_date(p_id int,p_course int,p_start timestamp,p_capacity int,p_published boolean)
returns void language plpgsql as $$
begin
  perform pg_advisory_xact_lock(269135);
  if p_id is null then
    if p_start is null or (p_start at time zone 'America/Sao_Paulo')<=now() then raise exception 'Informe uma data futura.'; end if;
    insert into course_dates(course_id,starts,capacity,published) values(p_course,p_start at time zone 'America/Sao_Paulo',p_capacity,p_published);
  else
    if not p_published and exists(select 1 from bookings where course_date_id=p_id and status in ('pending','confirmed')) then
      raise exception 'Reagende ou cancele as inscrições antes de retirar a publicação.';
    end if;
    update course_dates set capacity=p_capacity,published=p_published where id=p_id and course_id=p_course;
  end if;
end $$;
create function change_gallery(p_image text,p_remove boolean) returns void language sql as $$
  update settings set gallery=case when p_remove then array_remove(gallery,p_image) else array_append(gallery,p_image) end where id=1
$$;
revoke execute on function add_block(timestamp,timestamp,text),save_course_date(int,int,timestamp,int,boolean),change_gallery(text,boolean) from public,anon,authenticated;
grant execute on function add_block(timestamp,timestamp,text),save_course_date(int,int,timestamp,int,boolean),change_gallery(text,boolean),
  available_slots(int,date),public_courses(),book(int,int,timestamptz,text,text,boolean),change_booking(int,booking_status,timestamp,int) to service_role;
grant select,insert,update,delete on administrators,settings,services,variants,courses,hours,blocks,course_dates,bookings to service_role;
grant usage,select on all sequences in schema public to service_role;
grant execute on function lock_calendar(),free_time(timestamptz,timestamptz,int,int),in_hours(timestamptz,timestamptz),validate_course_date(),validate_block() to service_role;
