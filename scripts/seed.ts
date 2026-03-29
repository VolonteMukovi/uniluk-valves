/**
 * Initialise un jeu de données minimal + un compte admin.
 * Usage : définir MONGODB_URI (ex. dans .env.local) puis `npm run seed`
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

import { connectDB } from "../lib/mongodb";
import User from "../models/User";
import Domaine from "../models/Domaine";
import Filiere from "../models/Filiere";
import Categorie from "../models/Categorie";

async function main() {
  if (!process.env.MONGODB_URI?.trim()) {
    console.error("Missing MONGODB_URI (définir dans .env.local ou .env)");
    process.exit(1);
  }
  const db = await connectDB();
  if (!db) {
    console.error("Connexion MongoDB impossible (MONGODB_URI vide ou refusé).");
    process.exit(1);
  }

  const d1 = await Domaine.findOneAndUpdate(
    { nom: "Sciences et Technologies" },
    {
      nom: "Sciences et Technologies",
      description: "Domaine ST",
    },
    { upsert: true, new: true }
  );

  const d2 = await Domaine.findOneAndUpdate(
    { nom: "Sciences de la Santé" },
    {
      nom: "Sciences de la Santé",
      description: "Domaine santé",
    },
    { upsert: true, new: true }
  );

  const f1 = await Filiere.findOneAndUpdate(
    { code: "INFO" },
    {
      nom: "Informatique",
      code: "INFO",
      domaineId: d1._id,
      responsableId: null,
    },
    { upsert: true, new: true }
  );

  await Filiere.findOneAndUpdate(
    { code: "MED" },
    {
      nom: "Médecine",
      code: "MED",
      domaineId: d2._id,
      responsableId: null,
    },
    { upsert: true, new: true }
  );

  await Categorie.findOneAndUpdate(
    { nom: "Recherche" },
    { nom: "Recherche", description: "Articles de recherche" },
    { upsert: true, new: true }
  );

  const email = "admin@uniluk.local";
  const existing = await User.findOne({ email });
  if (!existing) {
    const hash = await bcrypt.hash("Admin123!", 10);
    await User.create({
      nom: "Administrateur UNILUK",
      matricule: "ADM-001",
      email,
      password: hash,
      role: "admin",
      filiereId: null,
      domainesIds: [],
    });
    console.log("Created admin:", email, "/ Admin123!");
  } else {
    console.log("Admin already exists:", email);
  }

  console.log("Seed OK. Filière exemple:", f1.code);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
