"use client";
import { useRouter } from "next/navigation";

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button className="text-red-400 underline" onClick={async () => {
      if (!confirm("Masquer cette pièce du catalogue ? (l'historique des commandes est conservé)")) return;
      await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      router.refresh();
    }}>Masquer</button>
  );
}
