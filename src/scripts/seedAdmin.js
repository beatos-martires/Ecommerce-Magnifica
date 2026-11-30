import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import {
  connectDB,
} from "../config/db.js";

import {
  UserModel,
} from "../models/user.model.js";

dotenv.config({
  override: true,
});

const seedAdmin = async () => {
  try {
    await connectDB();

    const fullName =
      process.env.ADMIN_NAME;

    const email =
      process.env.ADMIN_EMAIL;

    const password =
      process.env.ADMIN_PASSWORD;

    if (
      !fullName ||
      !email ||
      !password
    ) {
      throw new Error(
        "Faltan ADMIN_NAME, ADMIN_EMAIL o ADMIN_PASSWORD en .env"
      );
    }

    const normalizedEmail =
      email.toLowerCase().trim();

    const existingAdmin =
      await UserModel.findOne({
        email: normalizedEmail,
      });

    if (existingAdmin) {
      console.log(
        "El administrador ya existe"
      );

      return;
    }

    const passwordHash =
      await bcrypt.hash(
        password,
        12
      );

    await UserModel.create({
      fullName,

      email:
        normalizedEmail,

      passwordHash,

      role:
        "admin",

      diocese:
        "",

      parish:
        "",

      community:
        "",

      active:
        true,
    });

    console.log(
      "Administrador creado correctamente"
    );

    console.log(
      `Correo: ${normalizedEmail}`
    );
  } catch (error) {
    console.error(
      "Error al crear administrador:"
    );

    console.error(
      error.message
    );
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();