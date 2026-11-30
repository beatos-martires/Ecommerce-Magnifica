document.addEventListener(
  "DOMContentLoaded",
  () => {

    const form =
      document.getElementById(
        "login-form"
      );

    const message =
      document.getElementById(
        "login-message"
      );


    form.addEventListener(
      "submit",
      async (event) => {

        event.preventDefault();


        const email =
          document
            .getElementById(
              "email"
            )
            .value
            .trim();


        const password =
          document
            .getElementById(
              "password"
            )
            .value;


        message.textContent =
          "Ingresando...";


        try {

          const response =
            await fetch(
              "/api/auth/login",
              {
                method:
                  "POST",

                headers: {
                  "Content-Type":
                    "application/json",
                },

                body:
                  JSON.stringify({
                    email,
                    password,
                  }),
              }
            );


          const data =
            await response.json();


          if (!response.ok) {
            throw new Error(
              data.message ||
              "No se pudo iniciar sesión"
            );
          }


          window.location.href =
            "/regional";

        } catch (error) {

          message.textContent =
            error.message;

          message.className =
            "message error-message";
        }

      }
    );

  }
);