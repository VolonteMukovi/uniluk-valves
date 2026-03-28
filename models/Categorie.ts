import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const categorieSchema = new Schema(
  {
    nom: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
  },
  { timestamps: false }
);

export type CategorieDoc = InferSchemaType<typeof categorieSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Categorie: Model<CategorieDoc> =
  mongoose.models.Categorie ??
  mongoose.model<CategorieDoc>("Categorie", categorieSchema);

export default Categorie;
