const CART_STORAGE_KEY = "magnificaCartId";

// total de unidades del carrito

const calculateCartQuantity = (cart) => {
  if (!Array.isArray(cart?.products)) {
    return 0;
  }

  return cart.products.reduce(
    (total, item) =>
      total + Number(item.quantity ?? 0),
    0
  );
};

//numero del icono 

const updateCartCount = (cart) => {
  const counter =
    document.getElementById("cart-count");

  if (!counter) {
    return;
  }

  const quantity =
    calculateCartQuantity(cart);

  counter.textContent = String(quantity);
};

//Realiza una petición

const requestJson = async (
  url,
  options = {}
) => {
  const response = await fetch(url, {
    ...options,

    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const data = await response
    .json()
    .catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message ||
      "No se pudo completar la solicitud"
    );

    error.status = response.status;

    throw error;
  }

  return data;
};

//Actualiza el enlace del menú

const updateCartLink = (cartId) => {
  const cartLink =
    document.getElementById("cart-link");

  if (!cartLink || !cartId) {
    return;
  }

  cartLink.href = `/carts/${cartId}`;
};

//Crea un carrito en MongoDB

const createCart = async () => {
  const data = await requestJson(
    "/api/carts",
    {
      method: "POST",
    }
  );

  const cartId = data.payload._id;

  localStorage.setItem(
    CART_STORAGE_KEY,
    cartId
  );

  updateCartLink(cartId);
  updateCartCount(data.payload);

  return cartId;
};

//Devuelve el carrito almacenado

const getCartId = async () => {
  const savedCartId =
    localStorage.getItem(
      CART_STORAGE_KEY
    );

  if (savedCartId) {
    return savedCartId;
  }

  return createCart();
};

//Actualiza el contador
const refreshCartCount = async () => {
  const cartId =
    localStorage.getItem(
      CART_STORAGE_KEY
    );

  if (!cartId) {
    updateCartCount({
      products: [],
    });

    return;
  }

  try {
    const data = await requestJson(
      `/api/carts/${cartId}`
    );

    updateCartCount(data.payload);
  } catch (error) {
    if (error.status === 404) {
      localStorage.removeItem(
        CART_STORAGE_KEY
      );

      updateCartCount({
        products: [],
      });

      return;
    }

    console.error("No se pudo actualizar el contador:", error
    );
  }
};

//Agrega un producto al carrito

const addProduct = async (productId) => {
  let cartId = await getCartId();

  try {
    const data = await requestJson(
      `/api/carts/${cartId}/products/${productId}`,
      {
        method: "POST",
      }
    );

    updateCartCount(data.payload);

    return data;
  } catch (error) {
    
    //se crea un nuevo acrrito actualizado

    if (error.status === 404) {
      localStorage.removeItem(
        CART_STORAGE_KEY
      );

      cartId = await createCart();

      const data = await requestJson(
        `/api/carts/${cartId}/products/${productId}`,
        {
          method: "POST",
        }
      );

      updateCartCount(data.payload);

      return data;
    }

    throw error;
  }
};

document.addEventListener(
  "DOMContentLoaded", () => {
    const savedCartId =
      localStorage.getItem(
        CART_STORAGE_KEY
      );

        if (savedCartId) {
        updateCartLink(savedCartId);
      }

refreshCartCount();

    const cartLink =
      document.getElementById(
        "cart-link"
      );

    cartLink?.addEventListener( "click",
      async (event) => {
        const cartId =
          localStorage.getItem(
            CART_STORAGE_KEY
          );

        if (cartId) {
          return;
        }

        event.preventDefault();

        try {
          const newCartId =
            await createCart();

          window.location.href = `/carts/${newCartId}`;
        } catch (error) {
          console.error(error);

          alert("No se pudo crear el carrito.");
        }
      }
    );
  }
);

window.CartClient = {
  requestJson,
  createCart,
  getCartId,
  addProduct,
  refreshCartCount,
};