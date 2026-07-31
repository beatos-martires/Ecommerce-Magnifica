import { CartModel } from "../../models/cart.model.js";

class CartMongoDAO {
  /**
   * Crear un carrito vacío.
   */
  async create() {
    return CartModel.create({
      products: [],
    });
  }

  /**
   * Obtener un carrito por ID.
   *
   * populate reemplaza el ID del producto
   * por la información completa del producto.
   */
  async getById(id) {
    return CartModel.findById(id)
      .populate("products.product")
      .lean();
  }

  /**
   * Agregar un producto al carrito.
   *
   * Si el producto ya existe, incrementa
   * la cantidad en una unidad.
   */
  async addProduct(cartId, productId) {
    const cart = await CartModel.findById(cartId);

    if (!cart) {
      return null;
    }

    const existingProduct = cart.products.find(
      (item) =>
        item.product.toString() === productId
    );

    if (existingProduct) {
      existingProduct.quantity += 1;
    } else {
      cart.products.push({
        product: productId,
        quantity: 1,
      });
    }

    await cart.save();
    await cart.populate("products.product");

    return cart;
  }

  /**
   * Eliminar un producto específico
   * del carrito.
   */
  async removeProduct(cartId, productId) {
    return CartModel.findByIdAndUpdate(
      cartId,
      {
        $pull: {
          products: {
            product: productId,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("products.product")
      .lean();
  }

  /**
   * Reemplazar todos los productos
   * existentes en el carrito.
   */
  async updateAllProducts(cartId, products) {
    return CartModel.findByIdAndUpdate(
      cartId,
      {
        products,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("products.product")
      .lean();
  }

  /**
   * Modificar únicamente la cantidad
   * de un producto del carrito.
   */
  async updateProductQuantity(
    cartId,
    productId,
    quantity
  ) {
    return CartModel.findOneAndUpdate(
      {
        _id: cartId,
        "products.product": productId,
      },
      {
        $set: {
          "products.$.quantity": quantity,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("products.product")
      .lean();
  }

  /**
   * Vaciar completamente el carrito,
   * pero conservar el carrito en MongoDB.
   */
  async clearCart(cartId) {
    return CartModel.findByIdAndUpdate(
      cartId,
      {
        products: [],
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("products.product")
      .lean();
  }
}

export const cartMongoDAO = new CartMongoDAO();