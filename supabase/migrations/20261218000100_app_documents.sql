-- Document-backed application tables keep the existing nested product/order
-- payloads intact while the API is moved from MongoDB to Supabase Postgres.
create table if not exists public.app_documents (
  collection text not null check (collection in ('admins', 'admin_settings', 'categories', 'customers', 'master_products', 'orders', 'shop_settings')),
  id text not null,
  document jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

create index if not exists app_documents_collection_created_idx on public.app_documents (collection, created_at desc);
create index if not exists app_documents_document_gin_idx on public.app_documents using gin (document jsonb_path_ops);
create unique index if not exists app_documents_admin_email_uq on public.app_documents ((document->>'email')) where collection = 'admins';
create unique index if not exists app_documents_admin_username_uq on public.app_documents ((document->>'username')) where collection = 'admins';
create unique index if not exists app_documents_customer_email_uq on public.app_documents ((document->>'email')) where collection = 'customers' and coalesce(document->>'email', '') <> '';
create unique index if not exists app_documents_customer_id_uq on public.app_documents ((document->>'customerId')) where collection = 'customers';
create unique index if not exists app_documents_category_id_uq on public.app_documents ((document->>'categoryId')) where collection = 'categories';
create unique index if not exists app_documents_product_id_uq on public.app_documents ((document->>'productId')) where collection = 'master_products';
create unique index if not exists app_documents_product_uuid_uq on public.app_documents ((document->>'uuid')) where collection = 'master_products';
create unique index if not exists app_documents_product_sku_uq on public.app_documents ((document->>'sku')) where collection = 'master_products';
create unique index if not exists app_documents_product_slug_uq on public.app_documents ((document->>'slug')) where collection = 'master_products';
create unique index if not exists app_documents_product_barcode_uq on public.app_documents ((document->>'barcode')) where collection = 'master_products' and coalesce(document->>'barcode', '') <> '';
create unique index if not exists app_documents_order_id_uq on public.app_documents ((document->>'orderId')) where collection = 'orders';
create unique index if not exists app_documents_settings_type_uq on public.app_documents ((document->>'type')) where collection = 'admin_settings';
create unique index if not exists app_documents_shop_singleton_uq on public.app_documents ((document->>'singleton')) where collection = 'shop_settings';

alter table public.app_documents enable row level security;
revoke all on public.app_documents from anon, authenticated;
grant all on public.app_documents to service_role;

create or replace function public.app_document_value(p_document jsonb, p_path text)
returns jsonb language sql immutable parallel safe as $$
  select case when p_path = '_id' then p_document->'_id'
              else p_document #> string_to_array(p_path, '.') end
$$;

create or replace function public.app_expr_value(p_document jsonb, p_expression jsonb)
returns jsonb language plpgsql immutable parallel safe as $$
declare
  v_operator text;
  v_arguments jsonb;
  v_left jsonb;
  v_right jsonb;
  v_condition jsonb;
  v_length integer;
begin
  if jsonb_typeof(p_expression) = 'string' and left(p_expression #>> '{}', 1) = '$' then
    return public.app_document_value(p_document, substring(p_expression #>> '{}' from 2));
  end if;
  if jsonb_typeof(p_expression) <> 'object' then return p_expression; end if;

  select key, value into v_operator, v_arguments from jsonb_each(p_expression) limit 1;
  if v_operator = '$cond' then
    v_length := jsonb_array_length(v_arguments);
    if v_length <> 3 then raise exception 'Invalid $cond expression'; end if;
    v_condition := public.app_expr_value(p_document, v_arguments->0);
    return public.app_expr_value(p_document, case when v_condition = 'true'::jsonb then v_arguments->1 else v_arguments->2 end);
  elsif v_operator = '$and' then
    select coalesce(bool_and(public.app_expr_value(p_document, item.value) = 'true'::jsonb), true)
      into v_condition from jsonb_array_elements(v_arguments) as item(value);
    return to_jsonb(v_condition);
  elsif v_operator in ('$gt', '$gte', '$lt', '$lte') then
    v_left := public.app_expr_value(p_document, v_arguments->0);
    v_right := public.app_expr_value(p_document, v_arguments->1);
    if v_left is null or v_right is null then return 'false'::jsonb; end if;
    if jsonb_typeof(v_left) = 'number' and jsonb_typeof(v_right) = 'number' then
      return to_jsonb(case v_operator
        when '$gt' then (v_left #>> '{}')::numeric > (v_right #>> '{}')::numeric
        when '$gte' then (v_left #>> '{}')::numeric >= (v_right #>> '{}')::numeric
        when '$lt' then (v_left #>> '{}')::numeric < (v_right #>> '{}')::numeric
        else (v_left #>> '{}')::numeric <= (v_right #>> '{}')::numeric end);
    end if;
    return to_jsonb(case v_operator
      when '$gt' then (v_left #>> '{}') > (v_right #>> '{}')
      when '$gte' then (v_left #>> '{}') >= (v_right #>> '{}')
      when '$lt' then (v_left #>> '{}') < (v_right #>> '{}')
      else (v_left #>> '{}') <= (v_right #>> '{}') end);
  end if;
  return p_expression;
end
$$;

create or replace function public.app_document_matches(p_document jsonb, p_filter jsonb)
returns boolean language plpgsql immutable parallel safe as $$
declare
  v_key text;
  v_expected jsonb;
  v_actual jsonb;
  v_op text;
  v_operand jsonb;
  v_item jsonb;
  v_path text[];
  v_result boolean;
  v_numeric_actual numeric;
  v_numeric_expected numeric;
begin
  if p_filter is null or p_filter = '{}'::jsonb then return true; end if;
  for v_key, v_expected in select key, value from jsonb_each(p_filter) loop
    if v_key = '$expr' then
      if public.app_expr_value(p_document, v_expected) is distinct from 'true'::jsonb then return false; end if;
      continue;
    elsif v_key = '$or' then
      select coalesce(bool_or(public.app_document_matches(p_document, clause.value)), false) into v_result from jsonb_array_elements(v_expected) as clause(value);
      if not v_result then return false; end if;
      continue;
    elsif v_key = '$and' then
      select coalesce(bool_and(public.app_document_matches(p_document, clause.value)), true) into v_result from jsonb_array_elements(v_expected) as clause(value);
      if not v_result then return false; end if;
      continue;
    end if;

    v_path := string_to_array(v_key, '.');
    v_actual := case when v_key = '_id' then p_document->'_id' else p_document #> v_path end;
    if jsonb_typeof(v_expected) = 'object' and exists (select 1 from jsonb_object_keys(v_expected) as operators(key) where left(key, 1) = '$') then
      for v_op, v_operand in select key, value from jsonb_each(v_expected) loop
        if v_op = '$options' then continue; end if;
        if v_op = '$in' then
          if not exists (select 1 from jsonb_array_elements(v_operand) as item(value) where item.value = v_actual or (jsonb_typeof(v_actual) = 'array' and v_actual @> jsonb_build_array(item.value))) then return false; end if;
        elsif v_op = '$nin' then
          if exists (select 1 from jsonb_array_elements(v_operand) as item(value) where item.value = v_actual or (jsonb_typeof(v_actual) = 'array' and v_actual @> jsonb_build_array(item.value))) then return false; end if;
        elsif v_op = '$ne' then
          if v_actual = v_operand then return false; end if;
        elsif v_op = '$exists' then
          if (v_actual is not null) <> (v_operand = 'true'::jsonb) then return false; end if;
        elsif v_op = '$regex' then
          if v_actual is null or coalesce(v_actual #>> '{}', '') !~* (v_operand #>> '{}') then return false; end if;
        elsif v_op in ('$gt', '$gte', '$lt', '$lte') then
          if v_actual is null then return false; end if;
          if jsonb_typeof(v_actual) = 'number' and jsonb_typeof(v_operand) = 'number' then
            v_numeric_actual := (v_actual #>> '{}')::numeric;
            v_numeric_expected := (v_operand #>> '{}')::numeric;
            if (v_op = '$gt' and v_numeric_actual <= v_numeric_expected) or
               (v_op = '$gte' and v_numeric_actual < v_numeric_expected) or
               (v_op = '$lt' and v_numeric_actual >= v_numeric_expected) or
               (v_op = '$lte' and v_numeric_actual > v_numeric_expected) then return false; end if;
          elsif (v_op = '$gt' and (v_actual #>> '{}') <= (v_operand #>> '{}')) or
                (v_op = '$gte' and (v_actual #>> '{}') < (v_operand #>> '{}')) or
                (v_op = '$lt' and (v_actual #>> '{}') >= (v_operand #>> '{}')) or
                (v_op = '$lte' and (v_actual #>> '{}') > (v_operand #>> '{}')) then return false;
          end if;
        else
          raise exception 'Unsupported document filter operator: %', v_op;
        end if;
      end loop;
    elsif v_actual is distinct from v_expected and not (jsonb_typeof(v_actual) = 'array' and v_actual @> jsonb_build_array(v_expected)) then
      return false;
    end if;
  end loop;
  return true;
end
$$;

create or replace function public.query_app_documents(
  p_collection text,
  p_filter jsonb default '{}'::jsonb,
  p_sort jsonb default '{}'::jsonb,
  p_offset integer default 0,
  p_limit integer default 100
)
returns table(id text, document jsonb, created_at timestamptz, updated_at timestamptz)
language plpgsql stable security invoker set search_path = public, pg_temp as $$
declare
  v_order text := '';
  v_key text;
  v_direction jsonb;
begin
  for v_key, v_direction in select key, value from jsonb_each(coalesce(p_sort, '{}'::jsonb)) loop
    v_order := v_order || case when v_order = '' then '' else ', ' end ||
      format('case when jsonb_typeof(document #> string_to_array(%L, ''.'')) = ''number'' then (document #>> string_to_array(%L, ''.''))::numeric end %s nulls last, (document #>> string_to_array(%L, ''.'')) %s nulls last',
        v_key, v_key,
        case when v_direction::text in ('-1', '"desc"', '"DESC"') then 'desc' else 'asc' end,
        v_key,
        case when v_direction::text in ('-1', '"desc"', '"DESC"') then 'desc' else 'asc' end);
  end loop;
  if v_order = '' then v_order := 'created_at desc'; end if;
  return query execute format(
    'select d.id, d.document, d.created_at, d.updated_at from public.app_documents d where d.collection = $1 and public.app_document_matches(d.document, $2) order by %s offset $3 limit $4',
    v_order
  ) using p_collection, coalesce(p_filter, '{}'::jsonb), greatest(p_offset, 0), least(greatest(p_limit, 0), 1000);
end
$$;

create or replace function public.count_app_documents(p_collection text, p_filter jsonb default '{}'::jsonb)
returns bigint language sql stable security invoker set search_path = public, pg_temp as $$
  select count(*) from public.app_documents d where d.collection = p_collection and public.app_document_matches(d.document, coalesce(p_filter, '{}'::jsonb))
$$;

revoke all on function public.query_app_documents(text, jsonb, jsonb, integer, integer) from public, anon, authenticated;
revoke all on function public.count_app_documents(text, jsonb) from public, anon, authenticated;
grant execute on function public.query_app_documents(text, jsonb, jsonb, integer, integer) to service_role;
grant execute on function public.count_app_documents(text, jsonb) to service_role;
