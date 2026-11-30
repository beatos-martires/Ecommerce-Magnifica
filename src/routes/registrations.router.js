import {
  Router,
} from "express";

import {
  getRegistrations,
  getRegistrationById,
  createRegistration,
  updateRegistration,
  deleteRegistration,
  updateRegistrationStatus,
} from "../controllers/registrations.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middlewares/auth.middleware.js";

const router =
  Router();


/*
 * Todas las rutas requieren
 * iniciar sesión.
 */
router.use(
  requireAuth
);


router.get(
  "/",
  getRegistrations
);

router.patch(
  "/:id/status",
  requireRole("admin"),
  updateRegistrationStatus
);

router.get(
  "/:id",
  getRegistrationById
);


router.post(
  "/",
  createRegistration
);


router.put(
  "/:id",
  updateRegistration
);


router.delete(
  "/:id",
  deleteRegistration
);


export default router;