import {
  Router,
} from "express";

import {
  exportRegistrationsExcel,
  exportRegistrationsCSV,
} from "../controllers/exports.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middlewares/auth.middleware.js";

import {
  exportAccreditation,
  exportKitchen,
  exportHealth,
  exportCoordination,
} from "../controllers/team-exports.controller.js";

const router =
  Router();


router.use(
  requireAuth
);


/**
 * EXCEL
 */
router.get(
  "/registrations.xlsx",
  exportRegistrationsExcel
);


/**
 * CSV
 */
router.get(
  "/registrations.csv",
  exportRegistrationsCSV
);

/**
 * LISTADOS ESPECIALES
 *
 * Solamente ADMIN.
 */

router.get(
  "/accreditation.xlsx",
  requireRole("admin"),
  exportAccreditation
);


router.get(
  "/kitchen.xlsx",
  requireRole("admin"),
  exportKitchen
);


router.get(
  "/health.xlsx",
  requireRole("admin"),
  exportHealth
);


router.get(
  "/coordination.xlsx",
  requireRole("admin"),
  exportCoordination
);

export default router;