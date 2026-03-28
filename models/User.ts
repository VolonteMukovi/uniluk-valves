import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    nom: { type: String, required: true, trim: true },
    matricule: { type: String, sparse: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "secretaire", "etudiant"],
      required: true,
    },
    filiereId: { type: Schema.Types.ObjectId, ref: "Filiere", default: null },
    domainesIds: [{ type: Schema.Types.ObjectId, ref: "Domaine" }],
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: mongoose.Types.ObjectId };

const User: Model<UserDoc> =
  mongoose.models.User ?? mongoose.model<UserDoc>("User", userSchema);

export default User;
