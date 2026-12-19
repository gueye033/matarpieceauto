/**
 * Données de DÉMONSTRATION uniquement : ce ne sont PAS des pièces réelles en stock.
 * À remplacer par le vrai catalogue (admin ou import) avant l'ouverture de la boutique.
 * Lancement production : node prisma/seed.mjs (dans le conteneur app)
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
    Toyota: ["Corolla", "RAV4", "Hilux"],
    Peugeot: ["208", "308", "3008"],
    Renault: ["Clio", "Mégane", "Duster"],
    Hyundai: ["Accent", "Tucson"],
    Mercedes: ["Classe C", "Classe E"],
  };
  const modelIds = {};
  for (const [brand, models] of Object.entries(vehicles)) {
    const b = await prisma.vehicleBrand.upsert({
      where: { slug: brand.toLowerCase() },
      update: {},
      create: { name: brand, slug: brand.toLowerCase() },
    });
    for (const m of models) {
      const slug = m.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const model = await prisma.vehicleModel.upsert({
        where: { brandId_slug: { brandId: b.id, slug } },
        update: {},
        create: { name: m, slug, brandId: b.id },
      });
      modelIds[`${brand} ${m}`] = model.id;
    }
  }

  const cat = async (slug) =>
    (await prisma.category.findUniqueOrThrow({ where: { slug } })).id;

  const demo = [
    {
      name: "[EXEMPLE] Alternateur Toyota Corolla",
      slug: "exemple-alternateur-toyota-corolla",
      sku: "EX-ALT-001",
      description: "Pièce de démonstration à remplacer. Alternateur reconditionné, testé.",
      priceFcfa: 85000, condition: "OCCASION", stock: 3,
      category: "moteur", compat: [{ model: "Toyota Corolla", yearFrom: 2014, yearTo: 2019 }],
    },
    {
      name: "[EXEMPLE] Plaquettes de frein avant Peugeot 308",
      slug: "exemple-plaquettes-frein-peugeot-308",
      sku: "EX-FRE-002",
      description: "Pièce de démonstration à remplacer. Jeu de plaquettes neuves.",
      priceFcfa: 25000, condition: "NEUF", stock: 12,
      category: "freinage", compat: [{ model: "Peugeot 308", yearFrom: 2013, yearTo: 2021 }],
    },
    {
      name: "[EXEMPLE] Amortisseur avant Renault Duster",
      slug: "exemple-amortisseur-renault-duster",
      sku: "EX-SUS-003",
      description: "Pièce de démonstration à remplacer. Amortisseur neuf, vendu à l'unité.",
      priceFcfa: 45000, condition: "NEUF", stock: 1,
      category: "suspension", compat: [{ model: "Renault Duster", yearFrom: 2010, yearTo: 2017 }],
    },
    {
      name: "[EXEMPLE] Boîte de vitesses Hyundai Tucson",
      slug: "exemple-boite-vitesses-hyundai-tucson",
      sku: "EX-MOT-004",
      description: "Pièce de démonstration à remplacer. Boîte occasion contrôlée, garantie atelier à définir.",
      priceFcfa: 450000, condition: "OCCASION", stock: 1,
      category: "moteur", compat: [{ model: "Hyundai Tucson", yearFrom: 2015, yearTo: 2020 }],
    },
    {
      name: "[EXEMPLE] Phare avant Mercedes Classe C",
      slug: "exemple-phare-mercedes-classe-c",
      sku: "EX-INT-005",
      description: "Pièce de démonstration à remplacer. Phare occasion en bon état.",
      priceFcfa: 120000, condition: "OCCASION", stock: 2,
      category: "interieur", compat: [{ model: "Mercedes Classe C", yearFrom: 2014, yearTo: 2018 }],
    },
  ];

  for (const p of demo) {
    const product = await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        name: p.name, slug: p.slug, sku: p.sku, description: p.description,
        priceFcfa: p.priceFcfa, condition: p.condition, stock: p.stock,
        categoryId: await cat(p.category),
      },
    });
    for (const c of p.compat) {
      await prisma.productCompatibility.createMany({
        data: [{ productId: product.id, modelId: modelIds[c.model], yearFrom: c.yearFrom, yearTo: c.yearTo }],
        skipDuplicates: true,
      });
    }
    // Image d'illustration locale (photo de la catégorie), idempotent :
    // on ne crée l'image que si le produit n'en a encore aucune.
    const imageCount = await prisma.productImage.count({ where: { productId: product.id } });
    if (imageCount === 0) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: `/images/${p.category}.jpg`,
          alt: p.name.replace("[EXEMPLE] ", ""),
          isMain: true,
          sortOrder: 0,
        },
      });
    }
  }
  console.log("Seed de démonstration terminé (exemples à remplacer).");
}

main().finally(() => prisma.$disconnect());
