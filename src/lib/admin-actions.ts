"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  collections,
  messages,
  newsletterSubscribers,
  orders,
  products,
  reviews,
  stores,
} from "@/db/schema";
import {
  clearAdminSession,
  isAdminConfigured,
  requireAdmin,
  setAdminSession,
  verifyAdminCredentials,
} from "@/lib/admin-auth";
import { sendAdminLoginAlert } from "@/lib/mail";

export type ActionState = { error: string } | null;

function revalidateStorefront() {
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  revalidatePath("/new-arrivals");
  revalidatePath("/best-sellers");
  revalidatePath("/sale");
  revalidatePath("/collections");
  revalidatePath("/stores");
}

function str(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function bool(form: FormData, key: string) {
  const value = form.get(key);
  return value === "on" || value === "true" || value === "1";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function parseImages(raw: string) {
  return raw
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseIntOrNull(raw: string) {
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  return Math.round(n);
}

function isUniqueError(error: unknown) {
  // Drizzle wraps the Postgres error in `cause`; 23505 is a unique constraint violation.
  const cause = error instanceof Error ? error.cause : null;
  return typeof cause === "object" && cause !== null && "code" in cause && cause.code === "23505";
}

export async function loginAdmin(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isAdminConfigured()) {
    return { error: "Admin credentials are not configured on the server." };
  }
  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const next = str(formData, "next") || "/admin";
  if (!verifyAdminCredentials(email, password)) {
    return { error: "Invalid email or password." };
  }
  const loginEmail = email.trim().toLowerCase();
  await setAdminSession(loginEmail);

  const requestHeaders = await headers();
  const forwardedFor = requestHeaders.get("x-forwarded-for") ?? requestHeaders.get("x-real-ip") ?? "";
  await sendAdminLoginAlert({
    email: loginEmail,
    ip: forwardedFor.split(",")[0]?.trim() || "unknown",
    userAgent: requestHeaders.get("user-agent") ?? "unknown",
  });

  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAdmin() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function createProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const description = str(formData, "description");
  const category = str(formData, "category");
  const collectionSlug = str(formData, "collectionSlug");
  const slug = slugify(str(formData, "slug") || name);
  const pricePkr = parseIntOrNull(str(formData, "pricePkr"));
  const compareAtPkr = parseIntOrNull(str(formData, "compareAtPkr"));
  const images = parseImages(str(formData, "images"));

  if (!name || !slug || !description || !category || !collectionSlug) {
    return { error: "Name, slug, description, category and collection are required." };
  }
  if (pricePkr == null || pricePkr < 0) return { error: "Enter a valid price in PKR." };
  if (images.length === 0) return { error: "Add at least one image URL." };

  let id: number | undefined;
  try {
    const [row] = await db
      .insert(products)
      .values({
        name,
        slug,
        description,
        category,
        collectionSlug,
        pricePkr,
        compareAtPkr,
        images,
        isBestSeller: bool(formData, "isBestSeller"),
        isNew: bool(formData, "isNew"),
        isSale: bool(formData, "isSale"),
        inStock: bool(formData, "inStock"),
      })
      .returning({ id: products.id });
    id = row?.id;
  } catch (error) {
    if (isUniqueError(error)) return { error: "That slug is already in use." };
    return { error: "Could not create the product." };
  }
  revalidateStorefront();
  revalidatePath("/admin/products");
  redirect(`/admin/products/${id}?saved=1`);
}

export async function updateProduct(
  id: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const description = str(formData, "description");
  const category = str(formData, "category");
  const collectionSlug = str(formData, "collectionSlug");
  const slug = slugify(str(formData, "slug") || name);
  const pricePkr = parseIntOrNull(str(formData, "pricePkr"));
  const compareAtPkr = parseIntOrNull(str(formData, "compareAtPkr"));
  const images = parseImages(str(formData, "images"));

  if (!name || !slug || !description || !category || !collectionSlug) {
    return { error: "Name, slug, description, category and collection are required." };
  }
  if (pricePkr == null || pricePkr < 0) return { error: "Enter a valid price in PKR." };
  if (images.length === 0) return { error: "Add at least one image URL." };

  try {
    const updated = await db
      .update(products)
      .set({
        name,
        slug,
        description,
        category,
        collectionSlug,
        pricePkr,
        compareAtPkr,
        images,
        isBestSeller: bool(formData, "isBestSeller"),
        isNew: bool(formData, "isNew"),
        isSale: bool(formData, "isSale"),
        inStock: bool(formData, "inStock"),
      })
      .where(eq(products.id, id))
      .returning({ id: products.id });
    if (updated.length === 0) return { error: "Product not found." };
  } catch (error) {
    if (isUniqueError(error)) return { error: "That slug is already in use." };
    return { error: "Could not update the product." };
  }
  revalidateStorefront();
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${id}`);
  revalidatePath(`/products/${slug}`);
  redirect(`/admin/products/${id}?saved=1`);
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, id));
  revalidateStorefront();
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

export async function toggleProductFlag(
  id: number,
  field: "isBestSeller" | "isNew" | "isSale" | "inStock",
) {
  await requireAdmin();
  const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  if (!row) return;
  await db
    .update(products)
    .set({ [field]: !row[field] })
    .where(eq(products.id, id));
  revalidateStorefront();
  revalidatePath("/admin/products");
}

export async function createCollection(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const description = str(formData, "description");
  const image = str(formData, "image");
  const slug = slugify(str(formData, "slug") || name);
  if (!name || !slug || !description || !image) {
    return { error: "All collection fields are required." };
  }
  let newId: number | undefined;
  try {
    const [row] = await db
      .insert(collections)
      .values({ name, slug, description, image })
      .returning({ id: collections.id });
    newId = row?.id;
  } catch (error) {
    if (isUniqueError(error)) return { error: "That slug is already in use." };
    return { error: "Could not create the collection." };
  }
  revalidateStorefront();
  revalidatePath("/admin/collections");
  redirect(`/admin/collections/${newId}?saved=1`);
}

export async function updateCollection(
  id: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const description = str(formData, "description");
  const image = str(formData, "image");
  const slug = slugify(str(formData, "slug") || name);
  if (!name || !slug || !description || !image) {
    return { error: "All collection fields are required." };
  }
  try {
    const updated = await db
      .update(collections)
      .set({ name, slug, description, image })
      .where(eq(collections.id, id))
      .returning({ id: collections.id });
    if (updated.length === 0) return { error: "Collection not found." };
  } catch (error) {
    if (isUniqueError(error)) return { error: "That slug is already in use." };
    return { error: "Could not update the collection." };
  }
  revalidateStorefront();
  revalidatePath("/admin/collections");
  revalidatePath(`/collections/${slug}`);
  redirect(`/admin/collections/${id}?saved=1`);
}

export async function deleteCollection(id: number) {
  await requireAdmin();
  await db.delete(collections).where(eq(collections.id, id));
  revalidateStorefront();
  revalidatePath("/admin/collections");
  redirect("/admin/collections?deleted=1");
}

export async function updateOrderStatus(id: number, formData: FormData) {
  await requireAdmin();
  const status = str(formData, "status");
  const allowed = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) return;
  await db.update(orders).set({ status }).where(eq(orders.id, id));
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}
export async function cancelOrder(id: number) {
  await requireAdmin();

  await db
    .update(orders)
    .set({ status: "cancelled" })
    .where(eq(orders.id, id));

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

export async function createReview(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const quote = str(formData, "quote");
  const productName = str(formData, "productName");
  const image = str(formData, "image");
  const rating = parseIntOrNull(str(formData, "rating")) ?? 5;
  if (!name || !quote || !productName || !image) return { error: "All review fields are required." };
  if (rating < 1 || rating > 5) return { error: "Rating must be between 1 and 5." };
  try {
    await db.insert(reviews).values({
      name,
      quote,
      productName,
      image,
      rating,
      verified: bool(formData, "verified"),
    });
  } catch {
    return { error: "Could not save the review." };
  }
  revalidateStorefront();
  revalidatePath("/admin/reviews");
  redirect("/admin/reviews?saved=1");
}

export async function updateReview(
  id: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const name = str(formData, "name");
  const quote = str(formData, "quote");
  const productName = str(formData, "productName");
  const image = str(formData, "image");
  const rating = parseIntOrNull(str(formData, "rating")) ?? 5;
  if (!name || !quote || !productName || !image) return { error: "All review fields are required." };
  if (rating < 1 || rating > 5) return { error: "Rating must be between 1 and 5." };
  try {
    const updated = await db
      .update(reviews)
      .set({
        name,
        quote,
        productName,
        image,
        rating,
        verified: bool(formData, "verified"),
      })
      .where(eq(reviews.id, id))
      .returning({ id: reviews.id });
    if (updated.length === 0) return { error: "Review not found." };
  } catch {
    return { error: "Could not update the review." };
  }
  revalidateStorefront();
  revalidatePath("/admin/reviews");
  redirect(`/admin/reviews/${id}?saved=1`);
}

export async function deleteReview(id: number) {
  await requireAdmin();
  await db.delete(reviews).where(eq(reviews.id, id));
  revalidateStorefront();
  revalidatePath("/admin/reviews");
  redirect("/admin/reviews?deleted=1");
}

export async function createStore(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const city = str(formData, "city");
  const address = str(formData, "address");
  const hours = str(formData, "hours");
  const phone = str(formData, "phone");
  const image = str(formData, "image");
  const mapsUrl = str(formData, "mapsUrl");
  if (!city || !address || !hours || !phone || !image || !mapsUrl) {
    return { error: "All store fields are required." };
  }
  try {
    const [row] = await db
      .insert(stores)
      .values({ city, address, hours, phone, image, mapsUrl })
      .returning({ id: stores.id });
    revalidateStorefront();
    revalidatePath("/admin/stores");
    redirect(`/admin/stores/${row?.id}?saved=1`);
  } catch {
    return { error: "Could not create the store." };
  }
}

export async function updateStore(
  id: number,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const city = str(formData, "city");
  const address = str(formData, "address");
  const hours = str(formData, "hours");
  const phone = str(formData, "phone");
  const image = str(formData, "image");
  const mapsUrl = str(formData, "mapsUrl");
  if (!city || !address || !hours || !phone || !image || !mapsUrl) {
    return { error: "All store fields are required." };
  }
  try {
    const updated = await db
      .update(stores)
      .set({ city, address, hours, phone, image, mapsUrl })
      .where(eq(stores.id, id))
      .returning({ id: stores.id });
    if (updated.length === 0) return { error: "Store not found." };
  } catch {
    return { error: "Could not update the store." };
  }
  revalidateStorefront();
  revalidatePath("/admin/stores");
  revalidatePath("/stores");
  redirect(`/admin/stores/${id}?saved=1`);
}

export async function deleteStore(id: number) {
  await requireAdmin();
  await db.delete(stores).where(eq(stores.id, id));
  revalidateStorefront();
  revalidatePath("/admin/stores");
  redirect("/admin/stores?deleted=1");
}

export async function deleteSubscriber(id: number) {
  await requireAdmin();
  await db.delete(newsletterSubscribers).where(eq(newsletterSubscribers.id, id));
  revalidatePath("/admin/subscribers");
  redirect("/admin/subscribers?deleted=1");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await db.delete(messages).where(eq(messages.id, id));
  revalidatePath("/admin/messages");
  redirect("/admin/messages?deleted=1");
}
