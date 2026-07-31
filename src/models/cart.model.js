import mongoose from "mongoose";

const cartProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: [1, "La cantidad debe ser mayor que 0"],
    },
  },
  {
    _id: false,
  }
);

const cartSchema = new mongoose.Schema(
  {
    products: {
      type: [cartProductSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "carts",
  }
);

export const CartModel = mongoose.model(
  "Cart",
  cartSchema
);