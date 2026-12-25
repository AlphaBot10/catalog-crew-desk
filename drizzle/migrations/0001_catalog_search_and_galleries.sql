ALTER TABLE public.products ADD COLUMN IF NOT EXISTS gallery_urls text[] NOT NULL DEFAULT '{}';
CREATE OR REPLACE FUNCTION public.search_catalog(term text DEFAULT '', category_slug text DEFAULT '', in_stock boolean DEFAULT false, sort_by text DEFAULT 'name') RETURNS SETOF public.products LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
 SELECT p.* FROM public.products p LEFT JOIN public.categories c ON c.id=p.category_id
 WHERE p.published AND (category_slug='' OR c.slug=category_slug) AND (NOT in_stock OR p.stock>0)
 AND (term='' OR strpos(lower(concat_ws(' ',p.name,p.name_ne,p.slug,p.description,p.description_ne,p.specifications::text,p.specifications_ne::text)),lower(term))>0)
 ORDER BY CASE WHEN sort_by='relevance' THEN CASE WHEN lower(p.name)=lower(term) THEN 0 WHEN strpos(lower(p.name),lower(term))>0 THEN 1 WHEN strpos(lower(p.slug),lower(term))>0 THEN 2 ELSE 3 END END,
 CASE WHEN sort_by='price' THEN p.price END ASC NULLS LAST,
 CASE WHEN sort_by='price_desc' THEN p.price END DESC NULLS LAST, p.name,p.id;
$$;
REVOKE ALL ON FUNCTION public.search_catalog(text,text,boolean,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.search_catalog(text,text,boolean,text) TO anon,authenticated,service_role;