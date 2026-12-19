"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type FormProduct = {
  id?: string; name: string; sku: string; description: string; priceFcfa: number;
  condition: string; stock: number; lowStockAlert: number; status: string; categoryId: string;
  imageUrls: string[];
  compatibilities: { modelId: string; yearFrom: number | null; yearTo: number | null }[];
};

export function ProductForm({ initial, categories, models }: {
  initial: FormProduct;
  categories: { id: string; name: string }[];
  models: { id: string; label: string }[];
}) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(initial.imageUrls);
  const [compats, setCompats] = useState(initial.compatibilities);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(files: FileList | null) {
    if (!files) return;
    setUploading(true); setError("");
    for (const file of [...files]) {
      const fd = new FormData(); fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Upload impossible."); break; }
      setImages((prev) => [...prev, data.url]);
    }
    setUploading(false);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get("name"), sku: fd.get("sku"), description: fd.get("description") || "",
      priceFcfa: Number(fd.get("priceFcfa")), condition: fd.get("condition"),
      stock: Number(fd.get("stock")), lowStockAlert: Number(fd.get("lowStockAlert")),
      status: fd.get("status"), categoryId: fd.get("categoryId"),
      imageUrls: images,
      compatibilities: compats.filter((c) => c.modelId),
    };
    const url = initial.id ? `/api/admin/products/${initial.id}` : "/api/admin/products";
    const res = await fetch(url, {
      method: initial.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || "Enregistrement impossible."); return; }
    router.push("/admin/produits"); router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:grid-cols-2">
      <div><label className="label" htmlFor="name">Nom de la pièce *</label><input id="name" name="name" required defaultValue={initial.name} className="field" /></div>
      <div><label className="label" htmlFor="sku">Référence (SKU) *</label><input id="sku" name="sku" required defaultValue={initial.sku} className="field" /></div>
      <div><label className="label" htmlFor="priceFcfa">Prix (FCFA) *</label><input id="priceFcfa" name="priceFcfa" type="number" min={0} required defaultValue={initial.priceFcfa} className="field" /></div>
      <div><label className="label" htmlFor="categoryId">Catégorie *</label>
        <select id="categoryId" name="categoryId" required defaultValue={initial.categoryId} className="field">
          <option value="">Choisir…</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select></div>
      <div><label className="label" htmlFor="condition">État</label>
        <select id="condition" name="condition" defaultValue={initial.condition} className="field">
          <option value="NEUF">Neuf</option><option value="OCCASION">Occasion</option></select></div>
      <div><label className="label" htmlFor="status">Statut</label>
        <select id="status" name="status" defaultValue={initial.status} className="field">
          <option value="DISPONIBLE">Disponible</option><option value="EPUISE">Épuisé</option><option value="INDISPONIBLE">Indisponible (masqué)</option></select></div>
      <div><label className="label" htmlFor="stock">Quantité en stock</label><input id="stock" name="stock" type="number" min={0} required defaultValue={initial.stock} className="field" /></div>
      <div><label className="label" htmlFor="lowStockAlert">Alerte stock faible à partir de</label><input id="lowStockAlert" name="lowStockAlert" type="number" min={0} defaultValue={initial.lowStockAlert} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={4} defaultValue={initial.description} className="field" /></div>

      <fieldset className="space-y-3 sm:col-span-2">
        <legend className="label">Photos (la première est l&apos;image principale)</legend>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple
          onChange={(e) => upload(e.target.files)} className="block text-sm" aria-label="Ajouter des photos" />
        {uploading && <p className="text-sm text-zinc-400">Envoi des photos…</p>}
        <div className="flex flex-wrap gap-3">
          {images.map((url, i) => (
            <figure key={`${url}-${i}`} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="h-24 w-24 rounded-xl object-cover" />
              <button type="button" aria-label="Retirer la photo"
                onClick={() => setImages(images.filter((_, j) => j !== i))}
                className="absolute -right-2 -top-2 rounded-full bg-red-500 px-2 text-white">×</button>
              {i === 0 && <figcaption className="text-center text-xs text-amber-300">Principale</figcaption>}
            </figure>
          ))}
        </div>
        <div className="flex gap-2">
          <input id="imageUrl" placeholder="…ou coller une URL d'image https://…" className="field" aria-label="URL d'image" />
          <button type="button" className="btn-ghost shrink-0" onClick={() => {
            const el = document.getElementById("imageUrl") as HTMLInputElement;
            if (el.value.trim()) { setImages([...images, el.value.trim()]); el.value = ""; }
          }}>Ajouter l&apos;URL</button>
        </div>
      </fieldset>

      <fieldset className="space-y-3 sm:col-span-2">
        <legend className="label">Compatibilités véhicules</legend>
        {compats.map((c, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <select value={c.modelId} aria-label="Modèle" className="field w-auto flex-1"
              onChange={(e) => setCompats(compats.map((x, j) => j === i ? { ...x, modelId: e.target.value } : x))}>
              <option value="">Choisir un modèle…</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            <input type="number" placeholder="Année début" value={c.yearFrom ?? ""} aria-label="Année début" className="field w-32"
              onChange={(e) => setCompats(compats.map((x, j) => j === i ? { ...x, yearFrom: e.target.value ? Number(e.target.value) : null } : x))} />
            <input type="number" placeholder="Année fin" value={c.yearTo ?? ""} aria-label="Année fin" className="field w-32"
              onChange={(e) => setCompats(compats.map((x, j) => j === i ? { ...x, yearTo: e.target.value ? Number(e.target.value) : null } : x))} />
            <button type="button" className="text-red-400" onClick={() => setCompats(compats.filter((_, j) => j !== i))}>Retirer</button>
          </div>
        ))}
        <button type="button" className="btn-ghost" onClick={() => setCompats([...compats, { modelId: "", yearFrom: null, yearTo: null }])}>
          + Ajouter une compatibilité
        </button>
      </fieldset>

      {error && <p className="rounded-xl bg-red-500/10 p-3 text-red-300 sm:col-span-2">{error}</p>}
      <button className="btn-gold sm:col-span-2">{initial.id ? "Enregistrer les modifications" : "Créer la pièce"}</button>
    </form>
  );
}
