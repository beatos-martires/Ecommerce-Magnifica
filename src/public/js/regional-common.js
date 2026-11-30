document.addEventListener(
  "DOMContentLoaded",
  () => {

    const logoutButton =
      document.getElementById(
        "logout-button"
      );


    logoutButton
      ?.addEventListener(
        "click",
        async () => {

          try {

            await fetch(
              "/api/auth/logout",
              {
                method:
                  "POST",
              }
            );

          } finally {

            window.location.href =
              "/regional/login";

          }

        }
      );

  }
);