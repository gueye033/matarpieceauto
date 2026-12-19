/**
 * Catalogue de démarrage : vraies pièces courantes de voitures françaises.
 * Les prix sont des prix d'appel à ajuster par le vendeur dans l'admin
 * (prix, stock et photos réels de l'atelier) avant l'ouverture commerciale.
 * Lancement production : node prisma/seed.mjs (dans le conteneur app)
 * Idempotent : relançable sans doublon ; les anciennes pièces [EXEMPLE]
 * sont masquées (statut INDISPONIBLE) pour ne plus apparaître en boutique.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function main() {
  const categories = [
    { name: "Moteur", slug: "moteur" },
    { name: "Freinage", slug: "freinage" },
    { name: "Suspension", slug: "suspension" },
    { name: "Pneus et jantes", slug: "pneus-jantes" },
    { name: "Intérieur", slug: "interieur" },
  ];
  for (const c of categories)
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });

  const vehicles = {
    Peugeot: ["208", "308", "3008"],
    Renault: ["Clio", "Mégane", "Captur"],
    "Citroën": ["C3", "C4"],
    Dacia: ["Duster", "Sandero"],
    Toyota: ["Corolla", "RAV4", "Hilux"],
    Hyundai: ["Accent", "Tucson"],
    Mercedes: ["Classe C", "Classe E"],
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
      priceFcfa: 65000, condition: "OCCASION", stock: 2,
      category: "interieur", image: "/images/pieces/phare-208.jpg",
      compat: [{ model: "Peugeot 208", yearFrom: 2012, yearTo: 2019 }],
    },
    {
      name: "Alternateur Renault Clio IV 1.5 dCi",
      slug: "alternateur-renault-clio-iv-15-dci",
      sku: "ALT-CLI-002",
      description:
        "Alternateur reconditionné et testé au banc pour Clio IV 1.5 dCi. Poulie débrayable neuve, garantie atelier 3 mois.",
      priceFcfa: 75000, condition: "OCCASION", stock: 3,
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
      priceFcfa: 85000, condition: "NEUF", stock: 4,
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
      category: "freinage", image: "/images/pieces/plaquettes-3008.jpg",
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
      priceFcfa: 145000, condition: "NEUF", stock: 2,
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
      priceFcfa: 40000, condition: "OCCASION", stock: 3,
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
      priceFcfa: 90000, condition: "NEUF", stock: 4,
      category: "pneus-jantes", image: "/images/pieces/jante-duster.jpg",
      compat: [
        { model: "Dacia Duster", yearFrom: 2010, yearTo: 2023 },
        { model: "Renault Captur", yearFrom: 2013, yearTo: 2019 },
      ],
    },
  ];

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
  console.log("Seed terminé : 8 pièces voitures françaises, anciennes pièces d'exemple masquées.");
}

main().finally(() => prisma.$disconnect());
