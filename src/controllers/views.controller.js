import mongoose from "mongoose";
import {productMongoDAO,} from "../dao/mongo/ProductMongoDAO.js";
import {cartMongoDAO,} from "../dao/mongo/CartMongoDAO.js";

//Cambio de moneda

const formatCurrency = (value) => {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
};

//Conection de productos

const createProductsLink = (req, targetPage) => {
  const params = new URLSearchParams();

  const { limit, query, sort } = req.query;

  if (limit) {
    params.set("limit", limit);
  }

  if (query) {
    params.set("query", query);
  }

  if (sort) {
    params.set("sort", sort);
  }

  params.set("page", String(targetPage));

  return `/products?${params.toString()}`;
};

// Obtener datos

export const renderHome = async (req,res,nex) => {
  try {
    return res.render("home", {
      title: "Magnífica",
    });
  } catch (error) {
    next(error);
  }
};

// Obtener productos

export const renderProducts = async (req,res,next) => {
  try {
    const requestedLimit = Number(
      req.query.limit ?? 10
    );

    const requestedPage = Number(
      req.query.page ?? 1
    );

    const limit = [5, 10, 20].includes(
      requestedLimit
    )
      ? requestedLimit
      : 10;

    const page =
      Number.isInteger(requestedPage) &&
      requestedPage > 0
        ? requestedPage
        : 1;

    const query =
      typeof req.query.query === "string" &&
      req.query.query.trim() !== ""
        ? req.query.query.trim()
        : undefined;

    const requestedSort =
      typeof req.query.sort === "string"
        ? req.query.sort.toLowerCase()
        : undefined;

    const sort = ["asc", "desc"].includes(
      requestedSort
    )
      ? requestedSort
      : undefined;

    const result = await productMongoDAO.getAll({
      limit,
      page,
      query,
      sort,
    });

    const products = result.products.map(
  (product) => ({
    ...product,

    id: product._id.toString(),

    mainImage:
      Array.isArray(product.thumbnails) &&
      product.thumbnails.length > 0
        ? product.thumbnails[0]
        : null,

    formattedPrice: formatCurrency(
      product.price
    ),

    available:
      product.status === true &&
      product.stock > 0,
  })
);

    const hasPrevPage =
      page > 1 && result.totalPages > 0;

    const hasNextPage =
      page < result.totalPages;

    return res.render("products", {
      title: "Productos religiosos",
      script: "/js/products.js",

      products,

      totalProducts: result.totalDocs,

      page,

      totalPages:
        result.totalPages > 0
          ? result.totalPages
          : 1,

      hasPrevPage,
      hasNextPage,

      prevLink: hasPrevPage
        ? createProductsLink(req, page - 1)
        : null,

      nextLink: hasNextPage
        ? createProductsLink(req, page + 1)
        : null,

      queryValue: query ?? "",

      limit5: limit === 5,
      limit10: limit === 10,
      limit20: limit === 20,

      sortAsc: sort === "asc",
      sortDesc: sort === "desc",
    });
  } catch (error) {
    next(error);
  }
};

//Obtener productos por ID

export const renderProductDetail = async (req,res,next) => {
  try {
    const { pid } = req.params;

    if (!mongoose.isValidObjectId(pid)) {
      return res.status(400).render("error", {
        title: "Producto no válido",
        message: "El identificador del producto no es válido.",
      });
    }

    const product =
      await productMongoDAO.getById(pid);

    if (!product) {
      return res.status(404).render("error", {
        title: "Producto no encontrado",
        message: "El producto solicitado no existe.",
      });
    }

    const viewProduct = {
  ...product,

  id: product._id.toString(),

  mainImage:
    Array.isArray(product.thumbnails) &&
    product.thumbnails.length > 0
      ? product.thumbnails[0]
      : null,

  formattedPrice: formatCurrency(
    product.price
  ),

  available:
    product.status === true &&
    product.stock > 0,
};

    return res.render("product-detail", {
      title: product.title,
      script: "/js/product-detail.js",
      product: viewProduct,
    });
  } catch (error) {
    next(error);
  }
};


export const renderCart = async (req,res,next) => {
  try {
    const { cid } = req.params;

    if (!mongoose.isValidObjectId(cid)) {
      return res.status(400).render("error", {
        title: "Carrito no válido",
        message:"El identificador del carrito no es válido.",
      });
    }

    const cart =
      await cartMongoDAO.getById(cid);

    if (!cart) {
      return res.status(404).render("error", {
        title: "Carrito no encontrado",
        message:"El carrito solicitado no existe.",
      });
    }

    const items = cart.products
      .filter((item) => item.product)
      .map((item) => {
        const subtotal =
          item.product.price *
          item.quantity;

        return {
          productId:
            item.product._id.toString(),

          title: item.product.title,

          description:
            item.product.description,

          quantity: item.quantity,

          stock: item.product.stock,

          priceFormatted: formatCurrency(
            item.product.price
          ),

          subtotalFormatted:
            formatCurrency(subtotal),

          subtotal,
        };
      });

    const total = items.reduce(
      (accumulator, item) =>
        accumulator + item.subtotal,
      0
    );

    return res.render("cart", {
      title: "Mi carrito",
      script: "/js/cart.js",

      cartId: cid,
      items,

      hasProducts: items.length > 0,

      totalFormatted:
        formatCurrency(total),
    });
  } catch (error) {
    next(error);
  }
};