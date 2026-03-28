import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const domaineSchema = new Schema(
  {
    nom: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
  },
  { timestamps: false }
);

export type DomaineDoc = InferSchemaType<typeof domaineSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Domaine: Model<DomaineDoc> =
  mongoose.models.Domaine ?? mongoose.model<DomaineDoc>("Domaine", domaineSchema);

export default Domaine;
