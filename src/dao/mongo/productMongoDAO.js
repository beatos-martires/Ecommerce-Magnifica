import { ProductModel } from "../../models/product.model.js";

/**
 * Evita que caracteres especiales alteren
 * una búsqueda con expresiones regulares.
 */
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class ProductMongoDAO {
  /**
   * Obtener productos con:
   * - paginación
   * - filtro
   * - orden por precio
   */
  async getAll({
    limit = 10,
    page = 1,
    query,
    sort,
  } = {}) {
    const filter = {};

    if (
      query !== undefined &&
      query !== null &&
      String(query).trim() !== ""
    ) {
      const originalQuery = String(query).trim();
      const normalizedQuery = originalQuery.toLowerCase();

      // Productos disponibles
      if (
        ["true", "available", "disponible"].includes(
          normalizedQuery
        )
      ) {
        filter.status = true;
        filter.stock = { $gt: 0 };
      }

      // Productos no disponibles
      else if (
        [
          "false",
          "unavailable",
          "no-disponible",
          "sin-stock",
        ].includes(normalizedQuery)
      ) {
        filter.$or = [
          { status: false },
          { stock: { $lte: 0 } },
        ];
      }

      // Si no es disponibilidad, se interpreta como categoría
      else {
        filter.category = {
          $regex: `^${escapeRegex(originalQuery)}$`,
          $options: "i",
        };
      }
    }

    const sortOptions = {};

    if (sort === "asc") {
      sortOptions.price = 1;
    }

    if (sort === "desc") {
      sortOptions.price = -1;
    }

    const totalDocs = await ProductModel.countDocuments(filter);
    const totalPages = Math.ceil(totalDocs / limit);

    const products = await ProductModel.find(filter)
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return {
      products,
      totalDocs,
      totalPages,
    };
  }

  async getById(id) {
    return ProductModel.findById(id).lean();
  }

  async create(productData) {
    return ProductModel.create(productData);
  }

  async updateById(id, productData) {
    const updateData = { ...productData };

    // La consigna prohíbe modificar el ID
    delete updateData._id;
    delete updateData.id;

    return ProductModel.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );
  }

  async deleteById(id) {
    return ProductModel.findByIdAndDelete(id);
  }
}

export const productMongoDAO = new ProductMongoDAO();