import dotenv from "dotenv";
import mongoose from "mongoose";

import {
  connectDB,
} from "../config/db.js";

import {
  EventModel,
} from "../models/event.model.js";

dotenv.config({
  override: true,
});

const seedEvent = async () => {
  try {
    await connectDB();

    const eventName =
      "Encuentro Regional NOA";

    const existingEvent =
      await EventModel.findOne({
        name: eventName,
      });

    if (existingEvent) {
      existingEvent.active = true;
      existingEvent.registrationOpen = true;

      await existingEvent.save();

      console.log(
        "El evento ya existía y fue actualizado"
      );

      console.log(
        `ID: ${existingEvent._id}`
      );

      return;
    }

    const event =
      await EventModel.create({
        name: eventName,

        description:
          "Preinscripción para el Encuentro Regional NOA",

        registrationOpen: true,

        active: true,
      });

    console.log(
      "Evento creado correctamente"
    );

    console.log(
      `Evento: ${event.name}`
    );

    console.log(
      `ID: ${event._id}`
    );
  } catch (error) {
    console.error(
      "Error al crear el evento:"
    );

    console.error(
      error.message
    );
  } finally {
    await mongoose.connection.close();
  }
};

seedEvent();