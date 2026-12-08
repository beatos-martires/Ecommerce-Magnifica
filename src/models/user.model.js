import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "El correo electrónico es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
    type: String,

    enum: [
    "admin",
    "delegado",
    "responsable_area",
    "logistica",
    ],

    default: "delegado",
    },

    area: {
    type: String,

    enum: [
    "animacion",
    "comunicacion",
    "espiritualidad",
    "formacion",
    "tesoreria",
    "secretaria",
    "equipo_erj",
    null,
    ],

    default: null,
    },

    diocese: {
      type: String,
      trim: true,
      default: "",
    },

    parish: {
      type: String,
      trim: true,
      default: "",
    },

    community: {
      type: String,
      trim: true,
      default: "",
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

export const UserModel = mongoose.model(
  "User",
  userSchema
);