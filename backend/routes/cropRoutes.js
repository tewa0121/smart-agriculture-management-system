const express = require("express");

const {
  getCrops,
  getAllCrops,
  getCrop,
  createCrop,
  updateCrop,
  deleteCrop,
} = require("../controllers/cropController");

const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");
const cropValidator = require("../validators/cropValidator");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

// Admin monitoring endpoint.
router.get(
  "/admin/all",
  authenticate,
  authorizeRoles("admin"),
  getAllCrops
);

// Farmer crop endpoints
router.get("/", authenticate, authorizeRoles("farmer"), getCrops);
router.get("/:id", authenticate, authorizeRoles("farmer"), getCrop);
router.post("/", authenticate, authorizeRoles("farmer"), cropValidator, validate, createCrop);
router.put("/:id", authenticate, authorizeRoles("farmer"), cropValidator, validate, updateCrop);
router.delete("/:id", authenticate, authorizeRoles("farmer"), deleteCrop);

module.exports = router;