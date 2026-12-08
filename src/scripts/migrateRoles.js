import dotenv from "dotenv";
import mongoose from "mongoose";

import {
  connectDB,
} from "../config/db.js";

import {
  UserModel,
} from "../models/user.model.js";


dotenv.config({
  override: true,
});


const migrateRoles = async () => {

  try {

    await connectDB();


    const result =
      await UserModel.updateMany(
        {
          role: "responsable",
        },
        {
          $set: {
            role: "delegado",
          },
        }
      );


    console.log(
      `Usuarios migrados: ${result.modifiedCount}`
    );


  } catch (error) {

    console.error(
      error.message
    );

  } finally {

    await mongoose.connection.close();

  }

};


migrateRoles();