import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const publicationSchema = new Schema(
  {
    titre: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    images: [{ type: String }],
    type: {
      type: String,
      enum: ["communication", "scientifique"],
      required: true,
    },
    categorieId: { type: Schema.Types.ObjectId, ref: "Categorie", default: null },
    auteurId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    filiereId: { type: Schema.Types.ObjectId, ref: "Filiere", default: null },
    status: {
      type: String,
      enum: ["actif", "archiver"],
      default: "actif",
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

publicationSchema.index({ status: 1, type: 1, createdAt: -1 });

export type PublicationDoc = InferSchemaType<typeof publicationSchema> & {
  _id: mongoose.Types.ObjectId;
};

const Publication: Model<PublicationDoc> =
  mongoose.models.Publication ??
  mongoose.model<PublicationDoc>("Publication", publicationSchema);

export default Publication;
