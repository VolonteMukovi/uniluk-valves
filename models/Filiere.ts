import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const filiereSchema = new Schema(
  {
    nom: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    domaineId: { type: Schema.Types.ObjectId, ref: "Domaine", required: true },
    responsableId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: false }
);

filiereSchema.index({ code: 1 }, { unique: true });

export type FiliereDoc = InferSchemaType<typeof filiereSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Filiere: Model<FiliereDoc> =
  mongoose.models.Filiere ?? mongoose.model<FiliereDoc>("Filiere", filiereSchema);

export default Filiere;
