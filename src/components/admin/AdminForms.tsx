"use client";

import { useActionState } from "react";
import type { Collection, Product, Review, Store } from "@/lib/types";
import {
  createCollection,
  createProduct,
  createReview,
  createStore,
  loginAdmin,
  updateCollection,
  updateProduct,
  updateReview,
  updateStore,
  type ActionState,
} from "@/lib/admin-actions";

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  textarea,
  rows = 5,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium tracking-wide text-muted">{label}</span>
      {textarea ? (
        <textarea name={name} required={required} rows={rows} defaultValue={defaultValue ?? ""} className="field" />
      ) : (
        <input name={name} type={type} required={required} defaultValue={defaultValue ?? ""} className="field" />
      )}
    </label>
  );
}

function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm text-navy">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

function FormError({ state }: { state: ActionState }) {
  if (!state?.error) return null;
  return <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>;
}

export function ProductForm({
  product,
  collections,
}: {
  product?: Product;
  collections: Collection[];
}) {
  const action = product ? updateProduct.bind(null, product.id) : createProduct;
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="max-w-3xl space-y-4 rounded-xl border border-line bg-white p-6">
      <FormError state={state} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Product name" name="name" required defaultValue={product?.name} />
        <Field label="Slug" name="slug" defaultValue={product?.slug} />
        <Field label="Price (PKR)" name="pricePkr" type="number" required defaultValue={product?.pricePkr} />
        <Field label="Compare-at price (PKR)" name="compareAtPkr" type="number" defaultValue={product?.compareAtPkr} />
        <Field label="Category" name="category" required defaultValue={product?.category} />
        <label className="block">
          <span className="mb-1 block text-xs font-medium tracking-wide text-muted">Collection</span>
          <select name="collectionSlug" required defaultValue={product?.collectionSlug ?? ""} className="field">
            <option value="">Select collection</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Field label="Description" name="description" required textarea defaultValue={product?.description} />
      <Field
        label="Images (one URL per line)"
        name="images"
        required
        textarea
        rows={4}
        defaultValue={product?.images.join("\n")}
      />
      <div className="flex flex-wrap gap-5">
        <Check name="isBestSeller" label="Best seller" defaultChecked={product?.isBestSeller} />
        <Check name="isNew" label="New" defaultChecked={product?.isNew} />
        <Check name="isSale" label="Sale" defaultChecked={product?.isSale} />
        <Check name="inStock" label="In stock" defaultChecked={product ? product.inStock : true} />
      </div>
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "SAVING…" : product ? "SAVE PRODUCT" : "CREATE PRODUCT"}
      </button>
    </form>
  );
}

export function CollectionForm({ collection }: { collection?: Collection }) {
  const action = collection ? updateCollection.bind(null, collection.id) : createCollection;
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="max-w-2xl space-y-4 rounded-xl border border-line bg-white p-6">
      <FormError state={state} />
      <Field label="Name" name="name" required defaultValue={collection?.name} />
      <Field label="Slug" name="slug" defaultValue={collection?.slug} />
      <Field label="Description" name="description" required textarea defaultValue={collection?.description} />
      <Field label="Image URL" name="image" required defaultValue={collection?.image} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "SAVING…" : collection ? "SAVE COLLECTION" : "CREATE COLLECTION"}
      </button>
    </form>
  );
}

export function ReviewForm({ review }: { review?: Review }) {
  const action = review ? updateReview.bind(null, review.id) : createReview;
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="max-w-2xl space-y-4 rounded-xl border border-line bg-white p-6">
      <FormError state={state} />
      <Field label="Name" name="name" required defaultValue={review?.name} />
      <Field label="Product purchased" name="productName" required defaultValue={review?.productName} />
      <Field label="Rating (1–5)" name="rating" type="number" required defaultValue={review?.rating ?? 5} />
      <Field label="Quote" name="quote" required textarea defaultValue={review?.quote} />
      <Field label="Image URL" name="image" required defaultValue={review?.image} />
      <Check name="verified" label="Verified" defaultChecked={review ? review.verified : true} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "SAVING…" : review ? "SAVE REVIEW" : "ADD REVIEW"}
      </button>
    </form>
  );
}

export function StoreForm({ store }: { store?: Store }) {
  const action = store ? updateStore.bind(null, store.id) : createStore;
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="max-w-2xl space-y-4 rounded-xl border border-line bg-white p-6">
      <FormError state={state} />
      <Field label="City" name="city" required defaultValue={store?.city} />
      <Field label="Address" name="address" required defaultValue={store?.address} />
      <Field label="Hours" name="hours" required defaultValue={store?.hours} />
      <Field label="Phone" name="phone" required defaultValue={store?.phone} />
      <Field label="Image URL" name="image" required defaultValue={store?.image} />
      <Field label="Maps URL" name="mapsUrl" required defaultValue={store?.mapsUrl} />
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "SAVING…" : store ? "SAVE STORE" : "ADD STORE"}
      </button>
    </form>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(loginAdmin, null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <FormError state={state} />
      <Field label="Email" name="email" type="email" required />
      <Field label="Password" name="password" type="password" required />
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "SIGNING IN…" : "SIGN IN"}
      </button>
    </form>
  );
}
