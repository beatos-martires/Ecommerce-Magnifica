document.addEventListener(
  "DOMContentLoaded", () => {
    const cartSection =
      document.querySelector(
        "[data-cart-id]"
      );

    const cartId =
      cartSection?.dataset.cartId;

    const message =
      document.getElementById(
        "cart-message"
      );

    const showError = (error) => {
      console.error(error);

      message.textContent = error.message;

      message.className = "message error-message";
    };

    //Actualizar cantidad

    document
      .querySelectorAll(
        ".update-quantity"
      )
      .forEach((button) => {
        button.addEventListener(
          "click", async () => {
            const productId =
              button.dataset.productId;

            const input =
              document.getElementById(
                `quantity-${productId}`
              );

            const quantity = Number(input.value);

            try {
              await window.CartClient.requestJson(
                  `/api/carts/${cartId}/products/${productId}`,
                  {
                    method: "PUT",

                    body: JSON.stringify({
                      quantity,
                    }),
                  }
                );

              window.location.reload();
            } catch (error) {
              showError(error);
            }
          }
        );
      });

    //Eliminar un producto

    document
      .querySelectorAll(
        ".remove-product"
      )
      .forEach((button) => {
        button.addEventListener(
          "click", async () => {
            const productId =
              button.dataset.productId;

            try {
              await window.CartClient.requestJson(
                  `/api/carts/${cartId}/products/${productId}`,
                  {
                    method: "DELETE",
                  }
                );

              window.location.reload();
            } catch (error) {
              showError(error);
            }
          }
        );
      });

    //Vaciar el carrito

    const clearButton =
      document.getElementById(
        "clear-cart"
      );

    clearButton?.addEventListener(
      "click", async () => {
        try {
          await window.CartClient
            .requestJson(
              `/api/carts/${cartId}`,
              {
                method: "DELETE",
              }
            );

          window.location.reload();
        } catch (error) {
          showError(error);
        }
      }
    );

    // Actualización del carriro 

    const socket = io();

    socket.on(
      "productsUpdated", () => {
        window.location.reload();
      }
    );
  }
);