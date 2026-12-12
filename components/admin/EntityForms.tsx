"use client";

import { useRef, useState, useTransition } from "react";
import { Modal } from "./Modal";
import { Icon } from "@/components/Icon";
import {
  MAX_CATALOG_IMAGE_BYTES,
  MAX_PRODUCT_GALLERY_IMAGE_BYTES,
  MAX_PRODUCT_GALLERY_IMAGES,
  MAX_SOURCE_IMAGE_BYTES,
} from "@/lib/image";
import {
  saveMenuItem,
  saveProduct,
  saveRider,
  saveVendor,
} from "@/app/actions/admin";
import type { MenuItem, Product, Rider, Vendor } from "@/lib/types";

async function compressAdminImage(
  file: File,
  maxBytes = MAX_CATALOG_IMAGE_BYTES,
): Promise<{ ok: true; dataUrl: string; blob: Blob } | { ok: false; error: string }> {
  if (
    ![
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/heic",
      "image/heif",
    ].includes(file.type)
  ) {
    return {
      ok: false,
      error: "Choose a JPG, PNG, WebP, or iPhone HEIC image.",
    };
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    return { ok: false, error: "Original images must be 20 MB or smaller." };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("decode failed"));
      element.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
      return { ok: false, error: "This browser could not prepare the image. Try another browser." };
    }

    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    let width = Math.max(1, Math.round(image.naturalWidth * scale));
    let height = Math.max(1, Math.round(image.naturalHeight * scale));

    const encode = (mime: string, quality?: number): string | null => {
      try {
        const data = canvas.toDataURL(mime, quality);
        return data.startsWith(`data:${mime};base64,`) ? data : null;
      } catch {
        return null;
      }
    };
    const byteLength = (dataUrl: string) =>
      Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);

    for (let attempt = 0; attempt < 12; attempt += 1) {
      canvas.width = width;
      canvas.height = height;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);

      const quality = Math.max(0.4, 0.82 - attempt * 0.04);
      // WebP is preferred; JPEG covers browsers that cannot encode WebP;
      // PNG is a last resort so no browser is left with no usable format.
      const dataUrl =
        encode("image/webp", quality) ??
        encode("image/jpeg", quality) ??
        encode("image/png");
      if (!dataUrl) {
        return {
          ok: false,
          error:
            "This image could not be compressed. Try a JPG or PNG photo instead.",
        };
      }
      if (byteLength(dataUrl) <= maxBytes) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        return { ok: true, dataUrl, blob };
      }

      width = Math.max(1, Math.floor(width * 0.82));
      height = Math.max(1, Math.floor(height * 0.82));
    }

    return { ok: false, error: "This image is too detailed to fit. Choose a smaller image." };
  } catch {
    return { ok: false, error: "This image could not be opened. Choose another image and try again." };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}


async function uploadImageBlob(blob: Blob, filename: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const form = new FormData();
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/jpeg" ? "jpg" : "webp";
  form.append("file", blob, filename.replace(/\.[^.]+$/, "") + "." + ext);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; error?: string } | null;
  if (!res.ok || !data?.ok || !data.url) {
    return { ok: false, error: data?.error || "Image upload failed. Try again." };
  }
  return { ok: true, url: data.url };
}
function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="error-banner" role="alert">
      <Icon name="alert" size={16} /> {message}
    </div>
  );
}

export function VendorFormButton({ vendor }: { vendor?: Vendor }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [preview, setPreview] = useState<string | null>(null);
  const [removeCurrent, setRemoveCurrent] = useState(false);
  const [uploading, setUploading] = useState(false);

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      setPreview(null);
      return;
    }
    setUploading(true);
    const prepared = await compressAdminImage(file);
    if (!prepared.ok) {
      setError(prepared.error);
      event.currentTarget.value = "";
      setPreview(null);
      setUploading(false);
      return;
    }
    const uploaded = await uploadImageBlob(prepared.blob, file.name);
    if (!uploaded.ok) {
      setError(uploaded.error);
      event.currentTarget.value = "";
      setPreview(null);
      setUploading(false);
      return;
    }
    setError("");
    setPreview(uploaded.url);
    setRemoveCurrent(false);
    setUploading(false);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        let image = vendor?.image ?? null;
        if (preview) {
          image = preview;
        } else if (removeCurrent) {
          image = null;
        }

        const result = await saveVendor({
          id: vendor?.id,
          name: String(data.get("name") ?? ""),
          cuisine: String(data.get("cuisine") ?? ""),
          eta: String(data.get("eta") ?? ""),
          emoji: String(data.get("emoji") ?? ""),
          image: image ?? "",
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setOpen(false);
        window.location.reload();
      } catch (error) {
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError("Something went wrong. Please refresh and try again.");
      }
    });
  };

  const currentImage = !removeCurrent ? vendor?.image : null;
  const shownImage = preview ?? currentImage ?? null;

  return (
    <>
      <button
        type="button"
        className={vendor ? "btn btn-sm btn-ghost" : "btn btn-primary btn-sm"}
        onClick={() => { setError(""); setPreview(null); setRemoveCurrent(false); setOpen(true); }}
      >
        {vendor ? "Edit" : "+ Add vendor"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={vendor ? "Edit vendor" : "Add vendor"}
        subtitle="Restaurants customers can order from"
      >
        <form onSubmit={submit} className="modal-form">
          <div className="field">
            <label htmlFor="v-name">Restaurant name</label>
            <input id="v-name" name="name" className="input" defaultValue={vendor?.name ?? ""} required />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="v-cuisine">Cuisine</label>
              <input id="v-cuisine" name="cuisine" className="input" defaultValue={vendor?.cuisine ?? ""} placeholder="Local, Fast food?" required />
            </div>
            <div className="field">
              <label htmlFor="v-eta">Delivery time (min)</label>
              <input id="v-eta" name="eta" className="input" defaultValue={vendor?.eta ?? "25-35"} placeholder="25-35" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="v-emoji">Icon (emoji)</label>
            <input id="v-emoji" name="emoji" className="input" defaultValue={vendor?.emoji ?? "???"} maxLength={4} />
          </div>
          <div className="field">
            <label htmlFor="v-image">Restaurant image</label>
            <input id="v-image" name="imageFile" className="input" type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif" onChange={onFileChange} />
            {shownImage ? (
              <div className="admin-image-preview-wrap">
                <img src={shownImage} alt={vendor?.name ?? "Restaurant preview"} className="admin-image-preview" />
                {preview ? <span className="hint">New photo selected</span> : null}
              </div>
            ) : null}
            {vendor?.image && !preview ? (
              <label className="checkbox-label">
                <input type="checkbox" checked={removeCurrent} onChange={(e) => setRemoveCurrent(e.target.checked)} /> Remove current image
              </label>
            ) : null}
            <span className="hint">JPG, PNG, WebP, or iPhone HEIC up to 20 MB. Resized and compressed automatically.</span>
          </div>
          <FormError message={error} />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={pending || uploading}>{uploading ? "Uploading?" : pending ? "Saving?" : "Save vendor"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export function MenuItemFormButton({ vendorId, item }: { vendorId: string; item?: MenuItem }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        const result = await saveMenuItem({
          id: item?.id,
          vendorId,
          name: String(data.get("name") ?? ""),
          description: String(data.get("description") ?? ""),
          price: Number(data.get("price") ?? 0),
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setOpen(false);
        window.location.reload();
      } catch (error) {
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError("Something went wrong. Please refresh and try again.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className={item ? "icon-btn" : "btn btn-primary btn-sm"}
        onClick={() => { setError(""); setOpen(true); }}
        aria-label={item ? `Edit ${item.name}` : "Add menu item"}
      >
        {item ? <Icon name="edit" size={16} /> : "+ Add item"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={item ? "Edit menu item" : "Add menu item"}
        subtitle="Changes appear in the customer app immediately"
      >
        <form onSubmit={submit} className="modal-form">
          <div className="field">
            <label htmlFor="mi-name">Item name</label>
            <input id="mi-name" name="name" className="input" defaultValue={item?.name ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="mi-desc">Description</label>
            <input id="mi-desc" name="description" className="input" defaultValue={item?.description ?? ""} placeholder="Short description" />
          </div>
          <div className="field">
            <label htmlFor="mi-price">Price (NGN) <span style={{ color: "var(--muted)", fontWeight: 500 }}>(0 = price on request)</span></label>
            <input id="mi-price" name="price" className="input" type="number" min="0" step="1" defaultValue={item?.price ?? 0} />
          </div>
          <FormError message={error} />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save item"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export function ProductFormButton({ product }: { product?: Product }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>(() => {
    const existing = product?.images?.length
      ? product.images
      : product?.image
        ? [product.image]
        : [];
    return existing.slice(0, MAX_PRODUCT_GALLERY_IMAGES);
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categories = ["Smart TVs", "Fridges & Freezers", "Washing Machines", "Air Conditioners", "Others"];

  const addPhotos = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!files.length) return;

    setError("");
    setUploading(true);
    const next = [...images];
    for (const file of files) {
      if (next.length >= MAX_PRODUCT_GALLERY_IMAGES) {
        setError(`You can add up to ${MAX_PRODUCT_GALLERY_IMAGES} photos.`);
        break;
      }
      const prepared = await compressAdminImage(file, MAX_PRODUCT_GALLERY_IMAGE_BYTES);
      if (!prepared.ok) {
        setError(prepared.error);
        break;
      }
      const uploaded = await uploadImageBlob(prepared.blob, file.name);
      if (!uploaded.ok) {
        setError(uploaded.error);
        break;
      }
      next.push(uploaded.url);
    }
    setImages(next);
    setUploading(false);
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (uploading) return;
    const data = new FormData(event.currentTarget);
    setError("");
startTransition(async () => {
      try {
        const result = await saveProduct({
          id: product?.id,
          name: String(data.get("name") ?? ""),
          category: String(data.get("category") ?? "Others"),
          price: Number(data.get("price") ?? 0),
          stock: Number(data.get("stock") ?? 0),
          emoji: String(data.get("emoji") ?? "📦"),
          image: images[0] ?? null,
          images,
          description: String(data.get("description") ?? ""),
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setOpen(false);
        window.location.reload();
      } catch (error) {
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError("Something went wrong. Please refresh and try again.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className={product ? "btn btn-sm btn-ghost" : "btn btn-primary btn-sm"}
        onClick={() => { setError(""); setOpen(true); }}
      >
        {product ? "Edit" : "+ Add product"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={product ? "Edit product" : "Add product"}
        subtitle="Appliance catalogue"
      >
        <form onSubmit={submit} className="modal-form">
          <div className="field">
            <label htmlFor="p-name">Product name</label>
            <input id="p-name" name="name" className="input" defaultValue={product?.name ?? ""} required />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="p-cat">Category</label>
              <select id="p-cat" name="category" className="input" defaultValue={product?.category ?? "Others"}>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="p-emoji">Icon (emoji)</label>
              <input id="p-emoji" name="emoji" className="input" defaultValue={product?.emoji ?? "📦"} maxLength={4} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-image">Appliance photos</label>
            <input
              ref={fileInputRef}
              id="p-image"
              className="input"
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif"
              onChange={addPhotos}
              disabled={uploading || images.length >= MAX_PRODUCT_GALLERY_IMAGES}
            />
            {images.length ? (
              <div className="admin-gallery">
                {images.map((src, index) => (
                  <div className="admin-gallery-item" key={`${index}-${src.slice(-12)}`}>
                    <img src={src} alt={`${product?.name ?? "Appliance"} ${index + 1}`} className="admin-image-preview" />
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost danger"
                      onClick={() => setImages((current) => current.filter((_, i) => i !== index))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            <span className="hint">
              Up to {MAX_PRODUCT_GALLERY_IMAGES} photos. JPG, PNG, WebP or iPhone HEIC up to 20 MB each. Compressed automatically.
            </span>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="p-price">Price (₦)</label>
              <input id="p-price" name="price" className="input" type="number" min="1" step="1" defaultValue={product?.price ?? 50000} required />
            </div>
            <div className="field">
              <label htmlFor="p-stock">Stock</label>
              <input id="p-stock" name="stock" className="input" type="number" min="0" step="1" defaultValue={product?.stock ?? 1} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-desc">Description</label>
            <textarea id="p-desc" name="description" className="input" rows={2} defaultValue={product?.description ?? ""} />
          </div>
          <FormError message={error} />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={pending || uploading}>
              {uploading ? "Adding photos…" : pending ? "Saving…" : "Save product"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export function RiderFormButton({ rider }: { rider?: Rider }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
startTransition(async () => {
      try {
        const result = await saveRider({
          id: rider?.id,
          name: String(data.get("name") ?? ""),
          phone: String(data.get("phone") ?? ""),
          vehicle: String(data.get("vehicle") ?? "Motorbike"),
          status: String(data.get("status") ?? "available"),
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        setOpen(false);
        window.location.reload();
      } catch (error) {
        const message = String(error instanceof Error ? error.message : error);
        if (
          message.includes("Failed to find Server Action") ||
          message.includes("was not found on the server") ||
          message.includes("older or newer deployment")
        ) {
          window.location.reload();
          return;
        }
        setError("Something went wrong. Please refresh and try again.");
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className={rider ? "btn btn-sm btn-ghost" : "btn btn-primary btn-sm"}
        onClick={() => { setError(""); setOpen(true); }}
      >
        {rider ? "Edit" : "+ Add rider"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={rider ? "Edit rider" : "Add rider"}
        subtitle="Your delivery team"
      >
        <form onSubmit={submit} className="modal-form">
          <div className="field">
            <label htmlFor="r-name">Name</label>
            <input id="r-name" name="name" className="input" defaultValue={rider?.name ?? ""} required />
          </div>
          <div className="field">
            <label htmlFor="r-phone">Phone</label>
            <input id="r-phone" name="phone" className="input" inputMode="tel" defaultValue={rider?.phone ?? ""} required />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="r-vehicle">Vehicle</label>
              <select id="r-vehicle" name="vehicle" className="input" defaultValue={rider?.vehicle ?? "Motorbike"}>
                {["Motorbike", "Car", "Tricycle", "Van"].map((vehicle) => (
                  <option key={vehicle}>{vehicle}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="r-status">Availability</label>
              <select id="r-status" name="status" className="input" defaultValue={rider?.status ?? "available"}>
                {["available", "busy", "offline"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
          <FormError message={error} />
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save rider"}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
