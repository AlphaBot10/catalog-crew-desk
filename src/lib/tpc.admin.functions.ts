import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const uuid = z.uuid();

const productInput = z.object({
  id: uuid.nullish(),
  category_id: uuid.nullish(),
  slug: z.string().trim().min(1).max(150),
  name: z.string().trim().min(2).max(200),
  name_ne: z.string().trim().min(1).max(200),
  description: z.string().trim().max(4000).default(""),
  description_ne: z.string().trim().max(4000).default(""),
  price: z.number().nonnegative().nullish(),
  stock: z.number().int().min(0).max(100000).default(0),
  image_url: z.string().trim().max(600).default(""),
  gallery_urls:z.array(z.url().max(600)).max(10).default([]),
  specifications: z.record(z.string(), z.string()).default({}),
  specifications_ne: z.record(z.string(), z.string()).default({}),
  published: z.boolean().default(false),
});

const categoryInput = z.object({
  id: uuid.nullish(),
  slug: z.string().trim().min(1).max(150),
  name: z.string().trim().min(2).max(200),
  name_ne: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).default(""),
  description_ne: z.string().trim().max(2000).default(""),
  image_url: z.string().trim().max(600).default(""),
  featured: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(999).default(0),
});

const serviceInput = z.object({
  id: uuid.nullish(),
  slug: z.string().trim().min(1).max(150),
  name: z.string().trim().min(2).max(200),
  name_ne: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).default(""),
  description_ne: z.string().trim().max(2000).default(""),
  sort_order: z.number().int().min(0).max(999).default(0),
});

const contentInput = z.object({
  id: uuid.nullish(),
  slug: z.string().trim().min(1).max(150),
  title: z.string().trim().min(2).max(200),
  title_ne: z.string().trim().min(1).max(200),
  body: z.string().trim().max(8000).default(""),
  body_ne: z.string().trim().max(8000).default(""),
});

const statusInput = z.object({
  id: uuid,
  status: z.enum(["new", "in_progress", "done", "cancelled"]),
});

export const getStaffContext = createServerFn({ method: "GET" }).handler(async () => {
  const { db } = await import("./tpc.server");
  const { getRequestHeader } = await import("@tanstack/react-start/server");
  const token = getRequestHeader("Authorization")?.replace(/^Bearer /, "");
  if (!token) throw new Error("Please sign in.");
  const client = db(false, token);
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) throw new Error("Please sign in.");
  const [role, profile] = await Promise.all([
    client.from("user_roles").select("role,permissions").eq("user_id", data.user.id).maybeSingle(),
    client.from("profiles").select("name,display_name,active").eq("id", data.user.id).maybeSingle(),
  ]);
  if (!role.data || !profile.data?.active) throw new Error("You do not have permission.");
  return {
    userId: data.user.id,
    email: data.user.email ?? "",
    name: profile.data.name ?? "",
    displayName: profile.data.display_name ?? "",
    role: role.data.role,
    permissions: role.data.permissions ?? [],
  };
});

export const listProducts = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("catalog");
  const { data, error } = await client.from("products").select("*").ilike("name",`%${filter.q.replace(/[%_]/g,"")}%`).order("name").order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Equipment could not be loaded.");
  return data ?? [];
});

export const saveProduct = createServerFn({ method: "POST" })
  .inputValidator((d) => productInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("catalog");
    const { id, ...row } = data;
    const payload = {
      ...row,
      category_id: row.category_id ?? null,
      price: row.price ?? null,
    };
    const { error } = id
      ? await client.from("products").update(payload).eq("id", id)
      : await client.from("products").insert({ ...payload, id: crypto.randomUUID() });
    if (error) throw new Error("Equipment could not be saved.");
    return { ok: true, id: id ?? null };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: uuid }).parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("catalog");
    const { error } = await client.from("products").delete().eq("id", data.id);
    if (error) throw new Error("Equipment could not be deleted.");
    return { ok: true };
  });

export const listCategories = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("catalog");
  const { data, error } = await client
    .from("categories")
    .select("*").ilike("name",`%${filter.q.replace(/[%_]/g,"")}%`)
    .order("sort_order")
    .order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Categories could not be loaded.");
  return data ?? [];
});

export const saveCategory = createServerFn({ method: "POST" })
  .inputValidator((d) => categoryInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("catalog");
    const { id, ...row } = data;
    const { error } = id
      ? await client.from("categories").update(row).eq("id", id)
      : await client.from("categories").insert({ ...row, id: crypto.randomUUID() });
    if (error) throw new Error("Category could not be saved.");
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: uuid }).parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("catalog");
    const { error } = await client.from("categories").delete().eq("id", data.id);
    if (error) throw new Error("Category could not be deleted.");
    return { ok: true };
  });

export const listServices = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("content");
  const { data, error } = await client
    .from("services")
    .select("*").ilike("name",`%${filter.q.replace(/[%_]/g,"")}%`)
    .order("sort_order")
    .order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Services could not be loaded.");
  return data ?? [];
});

export const saveService = createServerFn({ method: "POST" })
  .inputValidator((d) => serviceInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("content");
    const { id, ...row } = data;
    const { error } = id
      ? await client.from("services").update(row).eq("id", id)
      : await client.from("services").insert({ ...row, id: crypto.randomUUID() });
    if (error) throw new Error("Service could not be saved.");
    return { ok: true };
  });

export const deleteService = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: uuid }).parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("content");
    const { error } = await client.from("services").delete().eq("id", data.id);
    if (error) throw new Error("Service could not be deleted.");
    return { ok: true };
  });

export const listContent = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("content");
  const { data, error } = await client.from("site_content").select("*").ilike("title",`%${filter.q.replace(/[%_]/g,"")}%`).order("slug").order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Website content could not be loaded.");
  return data ?? [];
});

export const saveContent = createServerFn({ method: "POST" })
  .inputValidator((d) => contentInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("content");
    const { id, ...row } = data;
    const { error } = id
      ? await client.from("site_content").update(row).eq("id", id)
      : await client.from("site_content").insert({ ...row, id: crypto.randomUUID() });
    if (error) throw new Error("Website content could not be saved.");
    return { ok: true };
  });

export const listOrders = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("orders");
  const { data, error } = await client.from("orders").select("*").order("created_at", { ascending: false }).order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Orders could not be loaded.");
  return data ?? [];
});

export const updateOrderStatus = createServerFn({ method: "POST" })
  .inputValidator((d) => statusInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("orders");
    const { error } = await client.from("orders").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Order status could not be saved.");
    return { ok: true };
  });

export const listInquiries = createServerFn({ method: "GET" }).inputValidator((d)=>z.object({page:z.number().int().min(1).max(10000).default(1),q:z.string().max(100).default("")}).parse(d)).handler(async ({data:filter}) => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("inquiries");
  const { data, error } = await client
    .from("contact_submissions")
    .select("*")
    .order("created_at", { ascending: false }).order("id").range((filter.page-1)*25,filter.page*25);
  if (error) throw new Error("Inquiries could not be loaded.");
  return data ?? [];
});

export const updateInquiryStatus = createServerFn({ method: "POST" })
  .inputValidator((d) => statusInput.parse(d))
  .handler(async ({ data }) => {
    const { requirePermission } = await import("./tpc.server");
    const { client } = await requirePermission("inquiries");
    const { error } = await client
      .from("contact_submissions")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error("Inquiry status could not be saved.");
    return { ok: true };
  });

export const listStaff = createServerFn({ method: "GET" }).handler(async () => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("staff");
  const [roles, profiles] = await Promise.all([
    client.from("user_roles").select("user_id,role,permissions"),
    client.from("profiles").select("id,name,display_name,active"),
  ]);
  if (roles.error || profiles.error) throw new Error("Staff accounts could not be loaded.");
  const byId = new Map((profiles.data ?? []).map((p) => [p.id, p]));
  return (roles.data ?? []).flatMap((r) => {
    const profile = byId.get(r.user_id);
    if (!profile) return [];
    return [
      {
        id: profile.id,
        name: profile.name ?? "",
        display_name: profile.display_name ?? "",
        active: profile.active,
        role: r.role,
        permissions: r.permissions ?? [],
      },
    ];
  });
});

export const dashboardCounts = createServerFn({ method: "GET" }).handler(async () => {
  const { requirePermission } = await import("./tpc.server");
  const { client } = await requirePermission("account");
  const [products, orders, inquiries] = await Promise.all([
    client.from("products").select("id", { count: "exact", head: true }),
    client.from("orders").select("id", { count: "exact", head: true }),
    client.from("contact_submissions").select("id", { count: "exact", head: true }),
  ]);
  return {
    products: products.count ?? 0,
    orders: orders.count ?? 0,
    inquiries: inquiries.count ?? 0,
  };
});
