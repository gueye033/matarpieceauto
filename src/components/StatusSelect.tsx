"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function OrderStatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  return (
    <select value={value} aria-label="Statut de la commande" className="field w-auto"
      onChange={async (e) => {
        const next = e.target.value;
        if (next === "ANNULEE" && !confirm("Annuler cette commande ? Le stock sera remis.")) return;
        const res = await fetch(`/api/admin/orders/${id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: next }),
        });
        if (res.ok) { setValue(next); router.refresh(); }
      }}>
      <option value="EN_ATTENTE">En attente</option>
      <option value="CONFIRMEE">Confirmée</option>
      <option value="PREPAREE">Préparée</option>
      <option value="LIVREE">Livrée</option>
      <option value="ANNULEE">Annulée</option>
    </select>
  );
}

export function RequestStatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  return (
    <select value={value} aria-label="Statut de la demande" className="field w-auto"
      onChange={async (e) => {
        const next = e.target.value;
        const res = await fetch("/api/admin/requests", {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status: next }),
        });
        if (res.ok) { setValue(next); router.refresh(); }
      }}>
      <option value="NOUVELLE">Nouvelle</option>
      <option value="EN_COURS">En cours</option>
      <option value="TRAITEE">Traitée</option>
    </select>
  );
}
