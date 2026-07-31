import mongoose from "mongoose";
import { cartMongoDAO, } from "../dao/mongo/CartMongoDAO.js";
import {productMongoDAO,} from "../dao/mongo/ProductMongoDAO.js";

//Obtener producto por ID

const getProductId = (item) => {
  if (!item?.product) {
    return null;
  }

  if (item.product._id) {
    return item.product._id.toString();
  }

  return item.product.toString();
};

//Carrito vacio

export const createCart = async (req, res, next) => {
  try {
    const cart = await cartMongoDAO.create();

    return res.status(201).json({
      status: "success",
      message: "Carrito creado correctamente",
      payload: cart,
    });
  } catch (error) {
    next(error);
  }
};

// Detalles de los productos en el carrito

export const getCartById = async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    const cart = await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    return res.status(200).json({
      status: "success",
      payload: cart,
    });
  } catch (error) {
    next(error);
  }
};

// Agregar un producto

export const addProductToCart = async (req, res, next) => {
  try {
    const { cid, pid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    const cartExists =
      await cartMongoDAO.getById(cid);

    if (!cartExists) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const productExists =
      await productMongoDAO.getById(pid);

    if (!productExists) {
      return res.status(404).json({
        status: "error",
        message: "Producto no encontrado",
      });
    }

    const updatedCart =
      await cartMongoDAO.addProduct(cid, pid);

    return res.status(200).json({
      status: "success",
      message: "Producto agregado al carrito",
      payload: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};

// Eliminar producto

export const removeProductFromCart = async (req, res, next) => {
  try {
    const { cid, pid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    const cart = await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const productIsInCart = cart.products.some(
      (item) => getProductId(item) === pid
    );

    if (!productIsInCart) {
      return res.status(404).json({
        status: "error",
        message:
          "El producto no se encuentra en el carrito",
      });
    }

    const updatedCart =
      await cartMongoDAO.removeProduct(cid, pid);

    return res.status(200).json({
      status: "success",
      message: "Producto eliminado del carrito correctamente",
      payload: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};

// Modificar productos

export const updateCartProducts = async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    const cart = await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const receivedProducts = Array.isArray(req.body)
      ? req.body
      : req.body.products;

    if (!Array.isArray(receivedProducts)) {
      return res.status(400).json({
        status: "error",
        message: "Se debe enviar un arreglo llamado products",
      });
    }

    const normalizedProducts = [];

    for (const item of receivedProducts) {
      const productId =
        typeof item?.product === "object"
          ? item.product?._id
          : item?.product;

      const quantity = Number(item?.quantity);

      if (!mongoose.isValidObjectId(productId)) {
        return res.status(400).json({
          status: "error",
          message: "Uno de los productos tiene un ID no válido",
        });
      }

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          status: "error",
          message: "Todas las cantidades deben ser números enteros mayores que 0",
        });
      }

      normalizedProducts.push({
        product: productId,
        quantity,
      });
    }

    const productIds = normalizedProducts.map(
      (item) => item.product.toString()
    );

    const uniqueProductIds = new Set(productIds);

    if (uniqueProductIds.size !== productIds.length) {
      return res.status(400).json({
        status: "error",
        message:"No se puede repetir un producto",
      });
    }

    for (const item of normalizedProducts) {
      const productExists =
        await productMongoDAO.getById(item.product);

      if (!productExists) {
        return res.status(404).json({
          status: "error",
          message: `No existe el producto ${item.product}`,
        });
      }
    }

    const updatedCart =
      await cartMongoDAO.updateAllProducts(cid, normalizedProducts);

    return res.status(200).json({
      status: "success",
      message: "Productos del carrito actualizados correctamente",
      payload: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};

// Modicar la cantidad de un producto

export const updateProductQuantity = async (req, res, next) => {
  try {
    const { cid, pid } = req.params;
    const quantity = Number(req.body.quantity);

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del producto no es válido",
      });
    }

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        status: "error",
        message: "La cantidad debe ser un número entero mayor que 0",
      });
    }

    const cart = await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const productIsInCart = cart.products.some(
      (item) => getProductId(item) === pid
    );

    if (!productIsInCart) {
      return res.status(404).json({
        status: "error",
        message: "El producto no se encuentra en el carrito",
      });
    }

    const updatedCart =
      await cartMongoDAO.updateProductQuantity(cid, pid, quantity);

    return res.status(200).json({
      status: "success",
      message:
        "Cantidad actualizada correctamente",
      payload: updatedCart,
    });
  } catch (error) {
    next(error);
  }
};

// Vaciar el carrito

export const clearCart = async (req, res, next) => {
  try {
    const { cid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).json({
        status: "error",
        message: "El ID del carrito no es válido",
      });
    }

    const cart = await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).json({
        status: "error",
        message: "Carrito no encontrado",
      });
    }

    const clearedCart =
      await cartMongoDAO.clearCart(cid);

    return res.status(200).json({
      status: "success",
      message: "Carrito vaciado correctamente",
      payload: clearedCart,
    });
  } catch (error) {
    next(error);
  }
};