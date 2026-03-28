import { z } from "zod";

/** URL absolue ou fichier servi depuis /uploads/ */
export const fichierRefSchema = z
  .string()
  .min(1)
  .refine(
    (s) => /^https?:\/\//i.test(s) || s.startsWith("/uploads/"),
    "Fournissez une URL ou un fichier téléversé."
  );
