import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const horaireSchema = new Schema(
  {
    filiereId: { type: Schema.Types.ObjectId, ref: "Filiere", required: true },
    fichier: { type: String, required: true },
    dateDebut: { type: Date, required: true },
    dateFin: { type: Date, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["actif", "archiver"],
      default: "actif",
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

horaireSchema.index({ status: 1, filiereId: 1, createdAt: -1 });

export type HoraireDoc = InferSchemaType<typeof horaireSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Horaire: Model<HoraireDoc> =
  mongoose.models.Horaire ?? mongoose.model<HoraireDoc>("Horaire", horaireSchema);

export default Horaire;
