import type { Metadata } from "next";
import { STORE_NAME } from "@/lib/format";

export const metadata: Metadata = { title: "À propos", description: `${STORE_NAME} : pièces détachées automobiles neuves et d'occasion au Sénégal.` };

export default function AProposPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl font-extrabold">À propos de {STORE_NAME}</h1>
      <p className="text-zinc-300">
        {STORE_NAME} vend des pièces détachées automobiles neuves et d&apos;occasion au Sénégal :
        moteur, freinage, suspension, pneus et jantes, intérieur.
      </p>
      <p className="text-zinc-300">
        Chaque pièce du catalogue indique sa référence, son état, son prix en francs CFA,
        la quantité disponible et les véhicules compatibles. Vous pouvez commander en ligne
        ou nous écrire directement sur WhatsApp : la confirmation se fait toujours avec un humain,
        par WhatsApp ou téléphone.
      </p>
      <p className="text-zinc-400">Adresse, horaires et informations légales de l&apos;atelier : à compléter avant l&apos;ouverture officielle.</p>
    </div>
  );
}
