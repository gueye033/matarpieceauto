/**
 * Catalogue de démarrage : vraies pièces courantes de voitures françaises.
 * Les prix sont des prix d'appel à ajuster par le vendeur dans l'admin
 * (prix, stock et photos réels de l'atelier) avant l'ouverture commerciale.
 * Lancement production : node prisma/seed.mjs (dans le conteneur app)
 * Idempotent : relançable sans doublon ; les anciennes pièces [EXEMPLE]
 * sont masquées (statut INDISPONIBLE) pour ne plus apparaître en boutique.
 */
import { PrismaClient } from "@prisma/client";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PIECES_IMAGES } from "./pieces-images.mjs";

const prisma = new PrismaClient();

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function main() {
  // Photos des pièces réelles : écrites dans le volume uploads servi par le site.
  const uploadsDir = path.join(process.cwd(), "public", "uploads", "pieces");
  await mkdir(uploadsDir, { recursive: true });
  for (const [name, b64] of Object.entries(PIECES_IMAGES)) {
    await writeFile(path.join(uploadsDir, `${name}.jpg`), Buffer.from(b64, "base64"));
  }
  const categories = [
    { name: "Moteur", slug: "moteur" },
    { name: "Freinage", slug: "freinage" },
    { name: "Suspension", slug: "suspension" },
    { name: "Pneus et jantes", slug: "pneus-jantes" },
    { name: "Intérieur", slug: "interieur" },
    { name: "Filtres", slug: "filtres" },
    { name: "Éclairage et audio", slug: "eclairage-audio" },
    { name: "Huiles et liquides", slug: "huiles-liquides" },
  ];
  for (const c of categories)
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });

  const vehicles = {
    Peugeot: ["208", "307", "308", "3008", "405", "406", "408", "505"],
    Renault: ["Clio", "Mégane", "Captur"],
    "Citroën": ["C3", "C4"],
    Dacia: ["Duster", "Sandero"],
    Toyota: ["Corolla", "RAV4", "Hilux"],
    Hyundai: ["Accent", "Tucson"],
    Mercedes: ["Classe C", "Classe E", "190", "250"],
    Mitsubishi: ["Pajero", "L200"],
  };
  const modelIds = {};
  for (const [brand, models] of Object.entries(vehicles)) {
    const b = await prisma.vehicleBrand.upsert({
      where: { slug: slugify(brand) },
      update: {},
      create: { name: brand, slug: slugify(brand) },
    });
    for (const m of models) {
      const model = await prisma.vehicleModel.upsert({
        where: { brandId_slug: { brandId: b.id, slug: slugify(m) } },
        update: {},
        create: { name: m, slug: slugify(m), brandId: b.id },
      });
      modelIds[`${brand} ${m}`] = model.id;
    }
  }

  const cat = async (slug) =>
    (await prisma.category.findUniqueOrThrow({ where: { slug } })).id;

  // Anciennes pièces de démonstration : masquées de la boutique.
  await prisma.product.updateMany({
    where: { sku: { startsWith: "EX-" } },
    data: { status: "INDISPONIBLE" },
  });

  const pieces = [
    {
      name: "Phare avant gauche Peugeot 208",
      slug: "phare-avant-gauche-peugeot-208",
      sku: "PHA-208-001",
      description:
        "Phare avant gauche d'origine pour Peugeot 208 (2012-2019), occasion en bon état, fixations intactes, ampoules incluses. Vérifiez le côté et l'année avant commande.",
      priceFcfa: 60000, condition: "OCCASION", stock: 2,
      category: "interieur", image: "/images/pieces/phare-208.jpg",
      compat: [{ model: "Peugeot 208", yearFrom: 2012, yearTo: 2019 }],
    },
    {
      name: "Alternateur Renault Clio IV 1.5 dCi",
      slug: "alternateur-renault-clio-iv-15-dci",
      sku: "ALT-CLI-002",
      description:
        "Alternateur reconditionné et testé au banc pour Clio IV 1.5 dCi. Poulie débrayable neuve, garantie atelier 3 mois.",
      priceFcfa: 65000, condition: "OCCASION", stock: 3,
      category: "moteur", image: "/images/pieces/alternateur-clio.jpg",
      compat: [
        { model: "Renault Clio", yearFrom: 2012, yearTo: 2019 },
        { model: "Dacia Sandero", yearFrom: 2012, yearTo: 2020 },
      ],
    },
    {
      name: "Démarreur Peugeot 308 / Citroën C4 1.6 HDi",
      slug: "demarreur-peugeot-308-citroen-c4-16-hdi",
      sku: "DEM-308-003",
      description:
        "Démarreur neuf pour moteurs 1.6 HDi Peugeot 308 et Citroën C4. Lanceur et solénoïde neufs, prêt à poser.",
      priceFcfa: 75000, condition: "NEUF", stock: 4,
      category: "moteur", image: "/images/pieces/demarreur-308.jpg",
      compat: [
        { model: "Peugeot 308", yearFrom: 2013, yearTo: 2021 },
        { model: "Citroën C4", yearFrom: 2010, yearTo: 2018 },
      ],
    },
    {
      name: "Amortisseur arrière Renault Captur / Clio IV",
      slug: "amortisseur-arriere-renault-captur-clio-iv",
      sku: "AMO-CAP-004",
      description:
        "Amortisseur arrière neuf à gaz pour Renault Captur et Clio IV, vendu à l'unité. Remplacement par paire recommandé.",
      priceFcfa: 35000, condition: "NEUF", stock: 6,
      category: "suspension", image: "/images/pieces/amortisseur-captur.jpg",
      compat: [
        { model: "Renault Captur", yearFrom: 2013, yearTo: 2019 },
        { model: "Renault Clio", yearFrom: 2012, yearTo: 2019 },
      ],
    },
    {
      name: "Plaquettes de frein avant Peugeot 3008",
      slug: "plaquettes-frein-avant-peugeot-3008",
      sku: "PLA-3008-005",
      description:
        "Jeu de 4 plaquettes de frein avant neuves pour Peugeot 3008, avec témoins d'usure. Pose possible à l'atelier.",
      priceFcfa: 30000, condition: "NEUF", stock: 10,
      category: "freinage", image: "/uploads/pieces/plaquettes-3008.jpg",
      compat: [
        { model: "Peugeot 3008", yearFrom: 2016, yearTo: 2023 },
        { model: "Peugeot 308", yearFrom: 2013, yearTo: 2021 },
      ],
    },
    {
      name: "Kit embrayage Renault Mégane / Dacia Duster 1.5 dCi",
      slug: "kit-embrayage-renault-megane-dacia-duster-15-dci",
      sku: "EMB-MEG-006",
      description:
        "Kit embrayage neuf complet (disque, mécanisme, butée hydraulique) pour 1.5 dCi Renault Mégane et Dacia Duster.",
      priceFcfa: 130000, condition: "NEUF", stock: 2,
      category: "moteur", image: "/images/pieces/embrayage-megane.jpg",
      compat: [
        { model: "Renault Mégane", yearFrom: 2008, yearTo: 2016 },
        { model: "Dacia Duster", yearFrom: 2010, yearTo: 2017 },
      ],
    },
    {
      name: "Rétroviseur électrique droit Citroën C3 / Peugeot 208",
      slug: "retroviseur-electrique-droit-citroen-c3-peugeot-208",
      sku: "RET-C3-007",
      description:
        "Rétroviseur extérieur droit électrique, occasion en bon état, coque noire, glace sans rayure. Connectique vérifiée.",
      priceFcfa: 35000, condition: "OCCASION", stock: 3,
      category: "interieur", image: "/images/pieces/retroviseur-c3.jpg",
      compat: [
        { model: "Citroën C3", yearFrom: 2016, yearTo: 2023 },
        { model: "Peugeot 208", yearFrom: 2012, yearTo: 2019 },
      ],
    },
    {
      name: "Jante aluminium 17 pouces Dacia Duster",
      slug: "jante-aluminium-17-pouces-dacia-duster",
      sku: "JAN-DUS-008",
      description:
        "Jante aluminium 17 pouces pour Dacia Duster, neuve, vendue à l'unité. Équilibrage possible à l'atelier.",
      priceFcfa: 65000, condition: "NEUF", stock: 4,
      category: "pneus-jantes", image: "/images/pieces/jante-duster.jpg",
      compat: [
        { model: "Dacia Duster", yearFrom: 2010, yearTo: 2023 },
        { model: "Renault Captur", yearFrom: 2013, yearTo: 2019 },
      ],
    },
  ];

  // Pièces réelles vendues par l'atelier (liste fournie le 2026-12-19).
  // Prix d'appel à ajuster par le vendeur dans l'admin.
  const img = (n) => `/uploads/pieces/${n}.jpg`;
  pieces.push(
    { name: "Tirant de direction Peugeot 307 / 308", slug: "tirant-direction-peugeot-307-308", sku: "TIR-307-101",
      description: "Tirant (rotule axiale) de direction neuf pour Peugeot 307 et 308. Vendu à l'unité, parallélisme recommandé après pose.",
      priceFcfa: 15000, condition: "NEUF", stock: 8, category: "suspension", image: img("tirant-307-308"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }, { model: "Peugeot 308", yearFrom: 2007, yearTo: 2021 }] },
    { name: "Plaquettes de frein avant Peugeot 307 / 308", slug: "plaquettes-frein-avant-peugeot-307-308", sku: "PLA-307AV-102",
      description: "Jeu de 4 plaquettes de frein avant neuves pour Peugeot 307 et 308, avec témoins d'usure.",
      priceFcfa: 20000, condition: "NEUF", stock: 12, category: "freinage", image: img("plaquettes-avant-307-308"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }, { model: "Peugeot 308", yearFrom: 2007, yearTo: 2021 }] },
    { name: "Plaquettes de frein arrière Peugeot 307 / 308", slug: "plaquettes-frein-arriere-peugeot-307-308", sku: "PLA-307AR-103",
      description: "Jeu de 4 plaquettes de frein arrière neuves pour Peugeot 307 et 308.",
      priceFcfa: 15000, condition: "NEUF", stock: 12, category: "freinage", image: img("plaquettes-arriere-307-308"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }, { model: "Peugeot 308", yearFrom: 2007, yearTo: 2021 }] },
    { name: "Rotule de suspension Mercedes", slug: "rotule-suspension-mercedes", sku: "ROT-MER-104",
      description: "Rotule de suspension neuve pour Mercedes (190, 250 et modèles proches). Précisez le modèle et l'année en commandant.",
      priceFcfa: 20000, condition: "NEUF", stock: 6, category: "suspension", image: img("rotule-mercedes"),
      compat: [{ model: "Mercedes 190", yearFrom: 1982, yearTo: 1993 }, { model: "Mercedes 250", yearFrom: 1985, yearTo: 1995 }] },
    { name: "Rotule de suspension Peugeot 405", slug: "rotule-suspension-peugeot-405", sku: "ROT-405-105",
      description: "Rotule de suspension neuve pour Peugeot 405, vendue à l'unité avec écrou.",
      priceFcfa: 12000, condition: "NEUF", stock: 8, category: "suspension", image: img("rotule-405"),
      compat: [{ model: "Peugeot 405", yearFrom: 1987, yearTo: 1997 }] },
    { name: "Rotule de direction Peugeot 307", slug: "rotule-direction-peugeot-307", sku: "ROT-307-106",
      description: "Rotule de direction neuve pour Peugeot 307, vendue à l'unité. Parallélisme recommandé après pose.",
      priceFcfa: 12000, condition: "NEUF", stock: 8, category: "suspension", image: img("rotule-307"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }] },
    { name: "Rotule de suspension Peugeot 308", slug: "rotule-suspension-peugeot-308", sku: "ROT-308-107",
      description: "Rotule de suspension neuve pour Peugeot 308, vendue à l'unité avec écrou.",
      priceFcfa: 15000, condition: "NEUF", stock: 8, category: "suspension", image: img("rotule-308"),
      compat: [{ model: "Peugeot 308", yearFrom: 2007, yearTo: 2021 }] },
    { name: "Antibrouillard avant rond", slug: "antibrouillard-avant-rond", sku: "ANT-UNI-108",
      description: "Phare antibrouillard avant rond neuf, vendu à l'unité. Donnez la marque et le modèle de votre voiture pour vérifier la compatibilité.",
      priceFcfa: 25000, condition: "NEUF", stock: 6, category: "eclairage-audio", image: img("antibrouillard"), compat: [] },
    { name: "Autoradio Bluetooth", slug: "autoradio-bluetooth", sku: "RAD-UNI-109",
      description: "Autoradio 1 DIN avec Bluetooth, USB et radio FM. Pose possible à l'atelier.",
      priceFcfa: 35000, condition: "NEUF", stock: 4, category: "eclairage-audio", image: img("autoradio"), compat: [] },
    { name: "Croisillon moteur", slug: "croisillon-moteur", sku: "CRO-MOT-110",
      description: "Croisillon de transmission moteur neuf, avec circlips. Précisez le véhicule pour la bonne dimension.",
      priceFcfa: 15000, condition: "NEUF", stock: 6, category: "moteur", image: img("croisillon-moteur"), compat: [] },
    { name: "Croisillon dynamo", slug: "croisillon-dynamo", sku: "CRO-DYN-111",
      description: "Croisillon dynamo neuf. Précisez le véhicule pour la bonne dimension.",
      priceFcfa: 12000, condition: "NEUF", stock: 6, category: "moteur", image: img("croisillon-dynamo"), compat: [] },
    { name: "Joint de culasse Toyota", slug: "joint-culasse-toyota", sku: "JDC-TOY-112",
      description: "Joint de culasse neuf d'origine Toyota. Précisez le modèle et la motorisation en commandant.",
      priceFcfa: 25000, condition: "NEUF", stock: 5, category: "moteur", image: img("joint-culasse-toyota"),
      compat: [{ model: "Toyota Corolla", yearFrom: 1998, yearTo: 2018 }, { model: "Toyota Hilux", yearFrom: 1997, yearTo: 2015 }] },
    { name: "Joint de culasse Mitsubishi", slug: "joint-culasse-mitsubishi", sku: "JDC-MIT-113",
      description: "Joint de culasse neuf pour Mitsubishi (Pajero, L200). Précisez la motorisation en commandant.",
      priceFcfa: 30000, condition: "NEUF", stock: 5, category: "moteur", image: img("joint-culasse-mitsubishi"),
      compat: [{ model: "Mitsubishi Pajero", yearFrom: 1990, yearTo: 2006 }, { model: "Mitsubishi L200", yearFrom: 1996, yearTo: 2015 }] },
    { name: "Joint de culasse Peugeot 505", slug: "joint-culasse-peugeot-505", sku: "JDC-505-114",
      description: "Joint de culasse neuf pour Peugeot 505. Précisez la motorisation (essence ou diesel) en commandant.",
      priceFcfa: 25000, condition: "NEUF", stock: 5, category: "moteur", image: img("joint-culasse-505"),
      compat: [{ model: "Peugeot 505", yearFrom: 1979, yearTo: 1992 }] },
    { name: "Cartouche d'huile Mercedes", slug: "cartouche-huile-mercedes", sku: "CAR-MER-115",
      description: "Cartouche de filtre à huile neuve pour Mercedes, avec joint. Précisez le modèle en commandant.",
      priceFcfa: 10000, condition: "NEUF", stock: 15, category: "filtres", image: img("cartouche-huile-mercedes"),
      compat: [{ model: "Mercedes Classe C", yearFrom: 2000, yearTo: 2021 }, { model: "Mercedes Classe E", yearFrom: 2002, yearTo: 2023 }] },
    { name: "Cartouche d'huile Peugeot 307", slug: "cartouche-huile-peugeot-307", sku: "CAR-307-116",
      description: "Cartouche de filtre à huile neuve pour Peugeot 307, avec joint.",
      priceFcfa: 7500, condition: "NEUF", stock: 20, category: "filtres", image: img("cartouche-huile-307"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }] },
    { name: "Cartouche d'huile Peugeot 408", slug: "cartouche-huile-peugeot-408", sku: "CAR-408-117",
      description: "Cartouche de filtre à huile neuve pour Peugeot 408, avec joint.",
      priceFcfa: 8000, condition: "NEUF", stock: 15, category: "filtres", image: img("cartouche-huile-408"),
      compat: [{ model: "Peugeot 408", yearFrom: 2010, yearTo: 2022 }] },
    { name: "Cartouche d'huile Peugeot 406", slug: "cartouche-huile-peugeot-406", sku: "CAR-406-118",
      description: "Cartouche de filtre à huile neuve pour Peugeot 406, avec joint.",
      priceFcfa: 7500, condition: "NEUF", stock: 15, category: "filtres", image: img("cartouche-huile-406"),
      compat: [{ model: "Peugeot 406", yearFrom: 1995, yearTo: 2004 }] },
    { name: "Filtre à gazole DV6 (Peugeot / Citroën 1.6 HDi)", slug: "filtre-gazole-dv6", sku: "FIL-DV6-119",
      description: "Filtre à gazole complet neuf pour moteurs DV6 1.6 HDi Peugeot et Citroën (réf. 1901.99).",
      priceFcfa: 20000, condition: "NEUF", stock: 10, category: "filtres", image: img("filtre-gazole-dv6"),
      compat: [{ model: "Peugeot 307", yearFrom: 2003, yearTo: 2008 }, { model: "Peugeot 308", yearFrom: 2007, yearTo: 2015 }, { model: "Citroën C4", yearFrom: 2004, yearTo: 2018 }] },
    { name: "Filtre à gazole DV4 (Peugeot / Citroën 1.4 HDi)", slug: "filtre-gazole-dv4", sku: "FIL-DV4-120",
      description: "Filtre à gazole neuf pour moteurs DV4 1.4 HDi Peugeot et Citroën, avec joint.",
      priceFcfa: 18000, condition: "NEUF", stock: 10, category: "filtres", image: img("filtre-gazole-dv4"),
      compat: [{ model: "Peugeot 208", yearFrom: 2012, yearTo: 2019 }, { model: "Citroën C3", yearFrom: 2009, yearTo: 2016 }] },
    { name: "Phare avant Mercedes 190", slug: "phare-avant-mercedes-190", sku: "PHA-M190-121",
      description: "Phare avant neuf pour Mercedes 190, vendu à l'unité. Précisez le côté (gauche ou droit) en commandant.",
      priceFcfa: 60000, condition: "NEUF", stock: 4, category: "eclairage-audio", image: img("phare-mercedes-190"),
      compat: [{ model: "Mercedes 190", yearFrom: 1982, yearTo: 1993 }] },
    { name: "Phare avant Mercedes 250", slug: "phare-avant-mercedes-250", sku: "PHA-M250-122",
      description: "Phare avant neuf pour Mercedes 250, vendu à l'unité. Précisez le côté (gauche ou droit) en commandant.",
      priceFcfa: 60000, condition: "NEUF", stock: 4, category: "eclairage-audio", image: img("phare-mercedes-190"),
      compat: [{ model: "Mercedes 250", yearFrom: 1985, yearTo: 1995 }] },
    { name: "Patte moteur Mitsubishi", slug: "patte-moteur-mitsubishi", sku: "PAT-MIT-123",
      description: "Patte (support) moteur neuve pour Mitsubishi. Précisez le modèle en commandant.",
      priceFcfa: 25000, condition: "NEUF", stock: 5, category: "moteur", image: img("patte-moteur-mitsubishi"),
      compat: [{ model: "Mitsubishi Pajero", yearFrom: 1990, yearTo: 2006 }, { model: "Mitsubishi L200", yearFrom: 1996, yearTo: 2015 }] },
    { name: "Maître-cylindre d'embrayage Peugeot 307", slug: "maitre-cylindre-embrayage-peugeot-307", sku: "MCE-307-124",
      description: "Maître-cylindre d'embrayage neuf pour Peugeot 307, prêt à poser.",
      priceFcfa: 30000, condition: "NEUF", stock: 5, category: "moteur", image: img("maitre-cylindre-embrayage-307"),
      compat: [{ model: "Peugeot 307", yearFrom: 2001, yearTo: 2008 }] },
    { name: "Huile boîte automatique ATF 1L", slug: "huile-boite-automatique-atf-1l", sku: "HUI-ATF-125",
      description: "Huile synthétique pour boîte de vitesses automatique, bidon de 1 litre.",
      priceFcfa: 10000, condition: "NEUF", stock: 20, category: "huiles-liquides", image: img("huile-boite-automatique"), compat: [] },
    { name: "Liquide lave-glace 5L", slug: "liquide-lave-glace-5l", sku: "LAV-5L-126",
      description: "Liquide lave-glace prêt à l'emploi, bidon de 5 litres.",
      priceFcfa: 5000, condition: "NEUF", stock: 20, category: "huiles-liquides", image: img("liquide-lave-glace"), compat: [] },
  );

  for (const p of pieces) {
    const data = {
      name: p.name, slug: p.slug, description: p.description,
      priceFcfa: p.priceFcfa, condition: p.condition, stock: p.stock,
      status: p.stock > 0 ? "DISPONIBLE" : "EPUISE",
      categoryId: await cat(p.category),
    };
    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: data,
      create: { ...data, sku: p.sku },
    });
    for (const c of p.compat) {
      await prisma.productCompatibility.createMany({
        data: [{ productId: product.id, modelId: modelIds[c.model], yearFrom: c.yearFrom, yearTo: c.yearTo }],
        skipDuplicates: true,
      });
    }
    // Photo principale : créée ou mise à jour vers la vraie photo de la pièce.
    const main = await prisma.productImage.findFirst({
      where: { productId: product.id, isMain: true },
    });
    if (main) {
      await prisma.productImage.update({
        where: { id: main.id },
        data: { url: p.image, alt: p.name },
      });
    } else {
      await prisma.productImage.create({
        data: { productId: product.id, url: p.image, alt: p.name, isMain: true, sortOrder: 0 },
      });
    }
  }
  console.log(`Seed terminé : ${pieces.length} pièces, anciennes pièces d'exemple masquées.`);
}

main().finally(() => prisma.$disconnect());
