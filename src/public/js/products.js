document.addEventListener( "DOMContentLoaded", () => {
    const message =
      document.getElementById(
        "products-message"
      );

    const buttons =
      document.querySelectorAll(
        ".add-to-cart"
      );

    buttons.forEach((button) => {
      button.addEventListener(
        "click",
        async () => {
          const productId =
            button.dataset.productId;

          const originalText =
            button.textContent;

          button.disabled = true;
          button.textContent =
            "Agregando...";

          try {
            await window.CartClient
              .addProduct(productId);

            message.textContent = "Producto agregado al carrito.";

            message.className = "message success-message";
          } catch (error) {
            console.error(error);

            message.textContent = error.message;

            message.className = "message error-message";
          } finally {
            button.disabled = false;

            button.textContent =
              originalText;
          }
        }
      );
    });

    //Actualizacion de la pagina 

    const socket = io();

    socket.on(
      "productsUpdated",
      () => {
        window.location.reload();
      }
    );
  }
);