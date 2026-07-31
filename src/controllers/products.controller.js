import mongoose from "mongoose";

import {
  productMongoDAO,
} from "../dao/mongo/ProductMongoDAO.js";

/**
 * Construye el enlace para la página anterior
 * o la página siguiente.
 */
const createPageLink = (req, targetPage) => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(req.query)) {
    if (
      key !== "page" &&
      value !== undefined &&
      value !== null
    ) {
      params.set(key, String(value));
    }
  }

  params.set("page", String(targetPage));

  return (
    `${req.protocol}://${req.get("host")}` +
    `${req.baseUrl}?${params.toString()}`
  );
};

/**
 * GET /api/products
 */
export const getProducts = async (req, res, next) => {
  try {
    const limit = Number(req.query.limit ?? 10);
    const page = Number(req.query.page ?? 1);

    const query = req.query.query;
    const sort = req.query.sort
      ? String(req.query.sort).toLowerCase()
      : undefined;

    if (!Number.isInteger(limit) || limit <= 0) {
      return res.status(400).json({
        status: "error",
        message:
          "El parámetro limit debe ser un número entero mayor que 0",
      });
    }

    if (!Number.isInteger(page) || page <= 0) {
      return res.status(400).json({
        status: "error",
        message:
          "El parámetro page debe ser un número entero mayor que 0",
      });
    }

    if (sort && !["asc", "desc"].includes(sort)) {
      return res.status(400).json({
        status: "error",
        message: "El parámetro sort debe ser asc o desc",
      });
    }

    const result = await productMongoDAO.getAll({
      limit,
      page,
      query,
      sort,
    });

    const hasPrevPage =
      page > 1 && result.totalPages > 0;

    const hasNextPage =
      page < result.totalPages;

    return res.status(200).json({
      status: "success",
      payload: result.products,
      totalPages: result.totalPages,

      prevPage: hasPrevPage
        ? page - 1
        : null,

      nextPage: hasNextPage
        ? page + 1
        : null,

      page,
      hasPrevPage,
      hasNextPage,

      prevLink: hasPrevPage
        ? createPageLink(req, page - 1)
        : null,

      nextLink: hasNextPage
        ? createPageLink(req, page + 1)
        : null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/products/:pid
 */
export const getProductById = async (
  req,
  res,
  next
) => {
  try {
    const { pid } = req.params;

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    const product = await productMongoDAO.getById(pid);

    if (!product) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    return res.status(200).json({
      status: "success",
      payload: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/products
 */
export const createProduct = async (
  req,
  res,
  next
) => {
  try {
    const product = await productMongoDAO.create(
      req.body
    );

    const io = req.app.get("io");

    io?.emit("productsUpdated", {
      action: "created",
      product,
    });

    return res.status(201).json({
      status: "success",
      message: "Producto creado correctamente",
      payload: product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/products/:pid
 */
export const updateProduct = async (
  req,
  res,
  next
) => {
  try {
    const { pid } = req.params;

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    const updatedProduct =
      await productMongoDAO.updateById(
        pid,
        req.body
      );

    if (!updatedProduct) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    const io = req.app.get("io");

    io?.emit("productsUpdated", {
      action: "updated",
      product: updatedProduct,
    });

    return res.status(200).json({
      status: "success",
      message: "Producto actualizado correctamente",
      payload: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/products/:pid
 */
export const deleteProduct = async (
  req,
  res,
  next
) => {
  try {
    const { pid } = req.params;

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    const deletedProduct =
      await productMongoDAO.deleteById(pid);

    if (!deletedProduct) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    const io = req.app.get("io");

    io?.emit("productsUpdated", {
      action: "deleted",
      productId: pid,
    });

    return res.status(200).json({
      status: "success",
      message: "Producto eliminado correctamente",
      payload: deletedProduct,
    });
  } catch (error) {
    next(error);
  }
};