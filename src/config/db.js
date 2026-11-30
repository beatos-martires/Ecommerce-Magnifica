import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI?.trim();

    if (!uri) {
      throw new Error("La variable MONGO_URI no está definida");
    }

    // Diagnóstico seguro: no muestra la contraseña
    const parsedUri = new URL(uri);

    console.log("Usuario leído:", decodeURIComponent(parsedUri.username));
    console.log("Servidor leído:", parsedUri.hostname);
    console.log("Base escrita en la URI:", parsedUri.pathname);
    console.log("Contiene signos < >:", /[<>]/.test(uri));

    await mongoose.connect(uri, {
      dbName: "regional_noa",
    });

    console.log("MongoDB Atlas conectado correctamente");
    console.log(`Base de datos: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("Error al conectar con MongoDB:");
    console.error(error.message);

    process.exit(1);
  }
};