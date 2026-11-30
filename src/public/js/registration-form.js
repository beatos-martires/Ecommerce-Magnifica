document.addEventListener(
  "DOMContentLoaded",
  () => {

    const form =
      document.getElementById(
        "registration-form"
      );

    const message =
      document.getElementById(
        "form-message"
      );

    const birthDateInput =
      document.getElementById(
        "birthDate"
      );

    const ageText =
      document.getElementById(
        "age-text"
      );

    const guardianSection =
      document.getElementById(
        "guardian-section"
      );


    const guardianFields = [
      document.getElementById(
        "guardianName"
      ),

      document.getElementById(
        "guardianRelationship"
      ),

      document.getElementById(
        "guardianPhone"
      ),
    ];


    const calculateAge = (
      birthDate
    ) => {

      const birth =
        new Date(
          `${birthDate}T00:00:00`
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


    const updateAge = () => {

      const value =
        birthDateInput.value;


      if (!value) {

        ageText.textContent =
          "";

        guardianSection
          .classList
          .add("hidden");

        guardianFields
          .forEach(
            (field) => {
              field.required =
                false;
            }
          );

        return;
      }


      const age =
        calculateAge(value);


      ageText.textContent =
        `Edad actual: ${age} años`;


      const isMinor =
        age < 18;


      guardianSection
        .classList
        .toggle(
          "hidden",
          !isMinor
        );


      guardianFields
        .forEach(
          (field) => {

            field.required =
              isMinor;

          }
        );
    };


    birthDateInput
      .addEventListener(
        "change",
        updateAge
      );


    updateAge();


    form.addEventListener(
      "submit",
      async (event) => {

        event.preventDefault();


        message.textContent =
          "Guardando...";

        message.className =
          "message";


        const age =
          calculateAge(
            birthDateInput.value
          );


        const payload = {

          personal: {

            fullName:
              document
                .getElementById(
                  "fullName"
                )
                .value
                .trim(),

            birthDate:
              birthDateInput.value,

            dni:
              document
                .getElementById(
                  "dni"
                )
                .value
                .trim(),

            phone:
              document
                .getElementById(
                  "phone"
                )
                .value
                .trim(),

            email:
              document
                .getElementById(
                  "email"
                )
                .value
                .trim(),

            city:
              document
                .getElementById(
                  "city"
                )
                .value
                .trim(),

            province:
              document
                .getElementById(
                  "province"
                )
                .value
                .trim(),
          },


          pastoral: {

            participationType:
              document
                .getElementById(
                  "participationType"
                )
                .value,

            diocese:
              document
                .getElementById(
                  "diocese"
                )
                .value
                .trim(),

            parish:
              document
                .getElementById(
                  "parish"
                )
                .value
                .trim(),

            community:
              document
                .getElementById(
                  "community"
                )
                .value
                .trim(),
          },


          emergencyContact: {

            fullName:
              document
                .getElementById(
                  "emergencyName"
                )
                .value
                .trim(),

            relationship:
              document
                .getElementById(
                  "emergencyRelationship"
                )
                .value
                .trim(),

            phone:
              document
                .getElementById(
                  "emergencyPhone"
                )
                .value
                .trim(),
          },


          health: {

            conditions:
              document
                .getElementById(
                  "conditions"
                )
                .value
                .trim(),

            allergies:
              document
                .getElementById(
                  "allergies"
                )
                .value
                .trim(),

            accessibilityNeeds:
              document
                .getElementById(
                  "accessibilityNeeds"
                )
                .value
                .trim(),

            specialDiet:
              document
                .getElementById(
                  "specialDiet"
                )
                .value
                .trim(),

            medication:
              document
                .getElementById(
                  "medication"
                )
                .value
                .trim(),

            observations:
              document
                .getElementById(
                  "observations"
                )
                .value
                .trim(),
          },
        };


        if (age < 18) {

          payload.guardian = {

            fullName:
              document
                .getElementById(
                  "guardianName"
                )
                .value
                .trim(),

            relationship:
              document
                .getElementById(
                  "guardianRelationship"
                )
                .value
                .trim(),

            phone:
              document
                .getElementById(
                  "guardianPhone"
                )
                .value
                .trim(),
          };

        }


        const mode =
          form.dataset.mode;


        const registrationId =
          form.dataset
            .registrationId;


        const url =
          mode === "edit"
            ? `/api/registrations/${registrationId}`
            : "/api/registrations";


        const method =
          mode === "edit"
            ? "PUT"
            : "POST";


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


          const data =
            await response.json();


          if (!response.ok) {

            throw new Error(
              data.message ||
              "No se pudo guardar la inscripción"
            );

          }


          message.textContent =
            data.message;

          message.className =
            "message success-message";


          window.setTimeout(
            () => {

              window.location.href =
                "/regional";

            },
            700
          );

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