document.addEventListener(
  "DOMContentLoaded", () => {
    const productSection =
      document.querySelector(
        "[data-product-id]"
      );

    const productId =
      productSection?.dataset.productId;

    const button =
      document.getElementById(
        "add-product-button"
      );

    const message =
      document.getElementById(
        "product-message"
      );

    button?.addEventListener(
      "click", async () => {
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

    const socket = io();

    socket.on(
      "productsUpdated",
      (event) => {
        const changedProductId = event.product?._id
            ? String(event.product._id)
            : event.productId
              ? String(event.productId)
              : null;

        if (
          changedProductId !== productId ) {
          return;
        }

        if (event.action === "deleted") {
          window.location.href =
            "/products";

          return;
        }

        window.location.reload();
      }
    );
  }
);