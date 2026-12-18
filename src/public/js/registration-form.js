/* =========================================================
   FORMULARIO DE INSCRIPCIÓN - ERJ NOA 2027

   Tipos de carga:
   - Encuentrista
   - Integrante de Área
   - Servidor
   ========================================================= */


document.addEventListener(
  "DOMContentLoaded",
  () => {

    /* =====================================================
       01. FORMULARIO
       ===================================================== */

    const form =
      document.getElementById(
        "registration-form"
      );


    if (!form) {
      return;
    }


    const messageBox =
      document.getElementById(
        "registration-form-message"
      ) ||
      document.getElementById(
        "form-message"
      );


    const submitButton =
      form.querySelector(
        'button[type="submit"]'
      );


    /* =====================================================
       02. CAMPOS ESPECIALES NUEVOS
       ===================================================== */

    const registrationArea =
      document.getElementById(
        "registrationArea"
      );


    const serverTask =
      document.getElementById(
        "serverTask"
      );


    /* =====================================================
       03. MODO CREAR / EDITAR
       ===================================================== */

    const mode =
      form.dataset.mode ||
      "create";


    const registrationId =
      form.dataset.registrationId ||
      form.dataset.id ||
      "";


    /* =====================================================
       04. FUNCIONES AUXILIARES
       ===================================================== */

    const getValue = (
      id
    ) => {

      const element =
        document.getElementById(
          id
        );


      return element
        ?.value
        ?.trim() || "";

    };


    const showMessage = (
      message,
      type = "error"
    ) => {

      if (!messageBox) {
        return;
      }


      messageBox.textContent =
        message;


      messageBox.classList.remove(
        "error-message",
        "success-message"
      );


      if (
        type ===
        "success"
      ) {

        messageBox.classList.add(
          "success-message"
        );

      } else {

        messageBox.classList.add(
          "error-message"
        );

      }

    };


    const clearMessage =
      () => {

        if (!messageBox) {
          return;
        }


        messageBox.textContent =
          "";


        messageBox.classList.remove(
          "error-message",
          "success-message"
        );

      };


    /* =====================================================
       05. DETERMINAR TIPO DE INSCRIPCIÓN
       ===================================================== */

    const getRegistrationType =
      () => {

        /*
         * Si existe el campo Área,
         * estamos cargando desde
         * Responsable de Área.
         */

        if (
          registrationArea
        ) {

          return "area";

        }


        /*
         * Si existe la tarea del servidor,
         * estamos cargando desde Logística.
         */

        if (
          serverTask
        ) {

          return "servidor";

        }


        /*
         * Delegado y Administrador
         * cargan encuentristas.
         */

        return "encuentrista";

      };


    /* =====================================================
       06. ADULTO RESPONSABLE PARA MENORES
       ===================================================== */

    const birthDateInput =
      document.getElementById(
        "birthDate"
      );


    const guardianSection =
      document.getElementById(
        "guardian-section"
      ) ||
      document.querySelector(
        ".guardian-section"
      );
      const minorAuthorizationNotice =
  document.getElementById(
    "minor-authorization-notice"
  );


    const calculateAge =
      (
        birthDate
      ) => {

        const birth =
          new Date(
            birthDate
          );


        const today =
          new Date();


        let age =
          today.getFullYear() -
          birth.getFullYear();


        const monthDifference =
          today.getMonth() -
          birth.getMonth();


        if (
          monthDifference < 0 ||
          (
            monthDifference === 0 &&
            today.getDate() <
            birth.getDate()
          )
        ) {

          age--;

        }


        return age;

      };


    const updateGuardianSection =
      () => {

        if (
          !birthDateInput ||
          !guardianSection
        ) {

          return;

        }


        if (
          !birthDateInput.value
        ) {

          guardianSection
            .classList.add(
              "hidden"
            );

          return;

        }


        const age =
          calculateAge(
            birthDateInput.value
          );


        if (
          age < 18
        ) {

          guardianSection
            .classList.remove(
              "hidden"
            );

            minorAuthorizationNotice
            ?.classList.remove(
            "hidden"
            );


        } else {

          guardianSection
            .classList.add(
              "hidden"
            );

           minorAuthorizationNotice
            ?.classList.add(
            "hidden"
            );

            if (
  !birthDateInput.value
) {

  guardianSection
    .classList.add(
      "hidden"
    );


  minorAuthorizationNotice
    ?.classList.add(
      "hidden"
    );

  return;

}
        }

      };


    birthDateInput
      ?.addEventListener(
        "change",
        updateGuardianSection
      );


    updateGuardianSection();


    /* =====================================================
       07. ENVÍO DEL FORMULARIO
       ===================================================== */

    form.addEventListener(
      "submit",
      async (
        event
      ) => {

        event.preventDefault();

        clearMessage();


        const registrationType =
          getRegistrationType();


        /* =================================================
           08. DATOS PERSONALES
           ================================================= */

        const personal = {

          fullName:
            getValue(
              "fullName"
            ),

          birthDate:
            getValue(
              "birthDate"
            ),

          dni:
            getValue(
              "dni"
            ),

          phone:
            getValue(
              "phone"
            ),

          email:
            getValue(
              "email"
            ),

          city:
            getValue(
              "city"
            ),

          province:
            getValue(
              "province"
            ),

        };


        /* =================================================
           09. DATOS PASTORALES
           ================================================= */

        const pastoral = {

          participationType:
            getValue(
              "participationType"
            ),

          diocese:
            getValue(
              "diocese"
            ),

          parish:
            getValue(
              "parish"
            ),

          community:
            getValue(
              "community"
            ),

        };


        /*
         * Si es servidor,
         * dejamos explícitamente
         * la participación como servidor.
         */

        if (
          registrationType ===
          "servidor"
        ) {

          pastoral.participationType =
            "servidor";

        }


        /* =================================================
           10. CONTACTO DE EMERGENCIA
           ================================================= */

        const emergencyContact = {

          fullName:
            getValue(
              "emergencyFullName"
            ),

          relationship:
            getValue(
              "emergencyRelationship"
            ),

          phone:
            getValue(
              "emergencyPhone"
            ),

        };


        /* =================================================
           11. DATOS DE SALUD
           ================================================= */

           const health = {

  conditions:
    getValue(
      "healthConditions"
    ),

  allergies:
    getValue(
      "allergies"
    ),

  accessibilityNeeds:
    getValue(
      "accessibilityNeeds"
    ),


  hasSpecialDiet:
    hasSpecialDiet
      ?.value === "si",


  specialDiet:
    hasSpecialDiet
      ?.value === "si"

      ? getValue(
          "specialDiet"
        )

      : "",


  medication:
    getValue(
      "medication"
    ),

  observations:
    getValue(
      "observations"
    ),

};

         /* =================================================   
            DIETA ESPECIAL                              
            ================================================= */

          const hasSpecialDiet =
  document.getElementById(
    "hasSpecialDiet"
  );


const specialDiet =
  document.getElementById(
    "specialDiet"
  );


const specialDietDetailField =
  document.getElementById(
    "specialDietDetailField"
  );

  const updateSpecialDiet =
  () => {

    if (
      !hasSpecialDiet ||
      !specialDietDetailField
    ) {
      return;
    }


    if (
      hasSpecialDiet.value ===
      "si"
    ) {

      specialDietDetailField
        .classList.remove(
          "hidden"
        );


      if (specialDiet) {

        specialDiet.required =
          true;

      }

    } else {

      specialDietDetailField
        .classList.add(
          "hidden"
        );


      if (specialDiet) {

        specialDiet.required =
          false;


        if (
          hasSpecialDiet.value ===
          "no"
        ) {

          specialDiet.value =
            "";

        }

      }

    }

  };

  hasSpecialDiet
  ?.addEventListener(
    "change",
    updateSpecialDiet
  );


updateSpecialDiet();


        /* =================================================
           12. ADULTO RESPONSABLE
           ================================================= */

        const guardian = {

          fullName:
            getValue(
              "guardianFullName"
            ),

          relationship:
            getValue(
              "guardianRelationship"
            ),

          phone:
            getValue(
              "guardianPhone"
            ),

        };


        /* =================================================
           13. DATOS DEL ÁREA
           ================================================= */

        let areaData = {};


        if (
          registrationType ===
          "area"
        ) {

          areaData = {

            area:
              registrationArea
                ?.value ||
              "",

          };

        }


        /* =================================================
           14. DATOS DEL SERVIDOR
           ================================================= */

        let serverData = {};


        if (
          registrationType ===
          "servidor"
        ) {

          serverData = {

            task:
              serverTask
                ?.value ||
              "",

          };

        }


        /* =================================================
           15. VALIDACIONES BÁSICAS
           ================================================= */

        if (
          !personal.fullName
        ) {

          showMessage(
            "Debe ingresar el nombre completo."
          );

          return;

        }


        if (
          !personal.birthDate
        ) {

          showMessage(
            "Debe ingresar la fecha de nacimiento."
          );

          return;

        }


        if (
          !personal.dni
        ) {

          showMessage(
            "Debe ingresar el DNI."
          );

          return;

        }


        if (
          !personal.phone
        ) {

          showMessage(
            "Debe ingresar el teléfono."
          );

          return;

        }


        if (
          !pastoral.diocese
        ) {

          showMessage(
            "Debe indicar la diócesis."
          );

          return;

        }


        /* =================================================
           16. VALIDAR ÁREA
           ================================================= */

        if (
          registrationType ===
            "area" &&
          !areaData.area
        ) {

          showMessage(
            "No se pudo identificar el área asignada a este acceso."
          );

          return;

        }


        /* =================================================
           17. VALIDAR SERVIDOR
           ================================================= */

        if (
          registrationType ===
            "servidor" &&
          !serverData.task
        ) {

          showMessage(
            "Debe seleccionar la tarea del servidor."
          );

          serverTask
            ?.focus();

          return;

        }


        /* =================================================
           18. VALIDAR CONTACTO DE EMERGENCIA
           ================================================= */

        if (
          !emergencyContact.fullName ||
          !emergencyContact.relationship ||
          !emergencyContact.phone
        ) {

          showMessage(
            "Debe completar el contacto de emergencia."
          );

          return;

        }


        /* =================================================
           19. VALIDAR MENOR DE EDAD
           ================================================= */

        const age =
          calculateAge(
            personal.birthDate
          );


        if (
          age < 18 &&
          (
            !guardian.fullName ||
            !guardian.relationship ||
            !guardian.phone
          )
        ) {

          showMessage(
            "Debe completar los datos del adulto responsable."
          );

          return;

        }


        /* =================================================
           20. ARMAR PAYLOAD
           ================================================= */

        const payload = {

          personal,

          pastoral,

          emergencyContact,

          health,

          guardian,

          registrationType,

          areaData,

          serverData,

        };


        /* =================================================
           21. DEFINIR RUTA
           ================================================= */

        let url =
          "/api/registrations";


        let method =
          "POST";


        if (
          mode === "edit"
        ) {

          if (
            !registrationId
          ) {

            showMessage(
              "No se pudo identificar la inscripción."
            );

            return;

          }


          url =
            `/api/registrations/${registrationId}`;


          method =
            "PUT";

        }


        /* =================================================
           22. BLOQUEAR BOTÓN
           ================================================= */

        const originalButtonText =
          submitButton
            ?.textContent;


        if (
          submitButton
        ) {

          submitButton.disabled =
            true;


          submitButton.textContent =
            mode === "edit"
              ? "Guardando..."
              : "Registrando...";

        }

        if (
  !hasSpecialDiet?.value
) {

  showMessage(
    "Debe indicar si requiere dieta especial."
  );

  hasSpecialDiet
    ?.focus();

  return;

}


if (
  hasSpecialDiet.value ===
    "si" &&
  !specialDiet?.value.trim()
) {

  showMessage(
    "Debe especificar la dieta especial."
  );

  specialDiet
    ?.focus();

  return;

}


        /* =================================================
           23. ENVIAR AL BACKEND
           ================================================= */

        try {

          const response =
            await fetch(
              url,
              {

                method,

                headers: {

                  "Content-Type":
                    "application/json",

                },

                body:
                  JSON.stringify(
                    payload
                  ),

              }
            );


          const result =
            await response.json();


          if (
            !response.ok
          ) {

            throw new Error(

              result.message ||
              "No se pudo guardar la inscripción."

            );

          }


          /* ===============================================
             24. ÉXITO
             =============================================== */

          showMessage(

            mode === "edit"
              ? "Inscripción actualizada correctamente."
              : "Preinscripción realizada correctamente.",

            "success"

          );


          setTimeout(
            () => {

              window.location.href =
                "/regional";

            },
            700
          );


        } catch (
          error
        ) {

          console.error(
            "Error de inscripción:",
            error
          );


          showMessage(

            error.message ||
            "Ocurrió un error al guardar la inscripción."

          );

        } finally {


          /* ===============================================
             25. REACTIVAR BOTÓN
             =============================================== */

          if (
            submitButton
          ) {

            submitButton.disabled =
              false;


            submitButton.textContent =
              originalButtonText;

          }

        }

      }
    );

  }
);