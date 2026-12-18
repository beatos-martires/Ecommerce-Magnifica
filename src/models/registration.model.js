import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema(
  {
    // EVENTO
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    registrationType: {
      type: String,

    enum: [
    "encuentrista",
    "area",
    "servidor",
    ],

    default: "encuentrista",

    required: true,
    },

    //AREA
    areaData: {area: {
    type: String,
    enum: [
      "animacion",
      "comunicacion",
      "espiritualidad",
      "formacion",
      "tesoreria",
      "secretaria",
      "equipo_erj",
    ],
    default: null,},
    },

    //DATOS DE SERVIDORES
    serverData: {
    task: {
    type: String,
    enum: [
      "logistica",
      "general",
      "cocina",
    ],
    default: null,},
    },

    // DATOS PERSONALES
    personal: {
      fullName: {
        type: String,
        required: [true, "El nombre completo es obligatorio"],
        trim: true,
      },

      birthDate: {
        type: Date,
        required: [true, "La fecha de nacimiento es obligatoria"],
      },

      dni: {
        type: String,
        required: [true, "El DNI es obligatorio"],
        trim: true,
      },

      phone: {
        type: String,
        required: [true, "El teléfono es obligatorio"],
        trim: true,
      },

      email: {
        type: String,
        trim: true,
        lowercase: true,
        default: "",
      },

      city: {
        type: String,
        required: [true, "La localidad es obligatoria"],
        trim: true,
      },

      province: {
        type: String,
        required: [true, "La provincia es obligatoria"],
        trim: true,
      },
    },

    // DATOS PASTORALES
    pastoral: {
      participationType: {
        type: String,

        enum: [
          "encuentrista",
          "servidor",
          "sacerdote",
          "consagrado",
        ],

        required: true,
      },

      diocese: {
        type: String,
        required: [true, "La diócesis es obligatoria"],
        trim: true,
      },

      parish: {
        type: String,
        required: [true, "La parroquia es obligatoria"],
        trim: true,
      },

      community: {
        type: String,
        trim: true,
        default: "",
      },
    },

    // CONTACTO DE EMERGENCIA
    emergencyContact: {
      fullName: {
        type: String,
        required: [true, "El contacto de emergencia es obligatorio"],
        trim: true,
      },

      relationship: {
        type: String,
        required: [true, "El vínculo es obligatorio"],
        trim: true,
      },

      phone: {
        type: String,
        required: [true, "El teléfono de emergencia es obligatorio"],
        trim: true,
      },
    },

    // SALUD Y NECESIDADES PARTICULARES
    health: {
      conditions: {
        type: String,
        default: "",
        trim: true,
      },

      allergies: {
        type: String,
        default: "",
        trim: true,
      },

      accessibilityNeeds: {
        type: String,
        default: "",
        trim: true,
      },

      hasSpecialDiet: {
  type: Boolean,
  default: false,
},

      specialDiet: {
        type: String,
        default: "",
        trim: true,
      },

      medication: {
        type: String,
        default: "",
        trim: true,
      },

      observations: {
        type: String,
        default: "",
        trim: true,
      },
    },

    // SI ES MENOR DE EDAD
    guardian: {
      fullName: {
        type: String,
        default: "",
        trim: true,
      },

      relationship: {
        type: String,
        default: "",
        trim: true,
      },

      phone: {
        type: String,
        default: "",
        trim: true,
      },
    },

    // ESTADO
    status: {
      type: String,

      enum: [
        "preinscripto",
        "confirmado",
        "cancelado",
      ],

      default: "preinscripto",
    },

    // RESPONSABLE QUE REALIZÓ LA CARGA
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "registrations",
  }
);

registrationSchema.index(
  {
    event: 1,
    "personal.dni": 1,
  },
  {
    unique: true,
    name: "unique_dni_per_event",
  }
);

export const RegistrationModel =
  mongoose.model(
    "Registration",
    registrationSchema
  );