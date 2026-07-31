import dotenv from "dotenv";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import { ProductModel } from "../models/product.model.js";

dotenv.config({
  override: true,
});

const products = [
  {
    title: "Rosario de madera",
    description: "Rosario artesanal de cuentas de madera con crucifijo metálico.",
    code: "ROS-001",
    price: 8500,
    status: true,
    stock: 15,
    category: "Rosarios",
    thumbnails: ["/img/products/rosario-madera.png"],
  },
  {
    title: "Biblia católica",
    description:
      "Biblia católica para la oración, la lectura personal y la catequesis.",
    code: "BIB-001",
    price: 24500,
    status: true,
    stock: 10,
    category: "Biblias",
    thumbnails: ["/img/products/biblia.png"],
  },
  {
    title: "Crucifijo de San Benito",
    description:
      "Crucifijo metálico con la medalla de San Benito incorporada.",
    code: "CRU-001",
    price: 12500,
    status: true,
    stock: 12,
    category: "Cruces",
    thumbnails: ["/img/products/crucifijo.png"],
  },
  {
    title: "Medalla Milagrosa",
    description:
      "Medalla religiosa de la Virgen de la Medalla Milagrosa.",
    code: "MED-001",
    price: 6500,
    status: true,
    stock: 25,
    category: "Medallas",
    thumbnails: ["/img/products/medalla-milagrosa.png"],
  },
  {
    title: "Velas para la oración",
    description:
      "Juego de velas votivas para celebraciones y espacios de oración.",
    code: "VEL-001",
    price: 5500,
    status: true,
    stock: 30,
    category: "Velas",
    thumbnails: ["/img/products/velas.png"],
  },
  {
    title: "Cuadro del Sagrado Corazón",
    description:
      "Imagen devocional del Sagrado Corazón de Jesús para el hogar.",
    code: "CUA-001",
    price: 38000,
    status: true,
    stock: 7,
    category: "Cuadros",
    thumbnails: ["/img/products/cuadro-sagrado.png"],
  },
  {
    title: "Imagen de la Virgen María",
    description:
      "Imagen de la Virgen de la Medalla Milagrosa para la devoción familiar.",
    code: "IMA-001",
    price: 32000,
    status: true,
    stock: 8,
    category: "Imágenes",
    thumbnails: ["/img/products/imagen-maria.png"],
  },
  {
    title: "Imagen de San Benito",
    description:
      "Imagen religiosa de San Benito, patrono y padre del monacato occidental.",
    code: "IMA-002",
    price: 29000,
    status: true,
    stock: 6,
    category: "Imágenes",
    thumbnails: ["/img/products/imagen-benito.png"],
  },
  {
    title: "Biblia de estudio",
    description:
      "Biblia para estudio personal, grupos bíblicos y formación cristiana.",
    code: "BIB-002",
    price: 31500,
    status: true,
    stock: 9,
    category: "Biblias",
    thumbnails: ["/img/products/biblia-estudio.png"],
  },
  {
    title: "Rosario de cedro",
    description:
      "Rosario de madera de cedro, liviano y adecuado para el uso diario.",
    code: "ROS-002",
    price: 10500,
    status: true,
    stock: 18,
    category: "Rosarios",
    thumbnails: ["/img/products/rosario-cedro.png"],
  },
];

//Inserta o actualiza los productos

const seedProducts = async () => {
  try {
    await connectDB();

    const operations = products.map((product) => ({
      updateOne: {
        filter: {
          code: product.code,
        },

        update: {
          $set: product,
        },

        upsert: true,
      },
    }));

    const result = await ProductModel.bulkWrite(
      operations
    );

    console.log("Carga de productos finalizada");
    console.log(
      `Productos creados: ${result.upsertedCount}`
    );
    console.log(
      `Productos actualizados: ${result.modifiedCount}`
    );
  } catch (error) {
    console.error(
      "No se pudieron cargar los productos:"
    );

    console.error(error);
  } finally {
    await mongoose.connection.close();

    console.log(
      "Conexión con MongoDB finalizada"
    );
  }
};

seedProducts();