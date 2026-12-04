const cropTypeModel = require("../models/cropTypeModel");

// Validate and normalise crop type input from the request body.
const parseCropTypeBody = (body = {}) => {
  const name = String(body.name ?? "").trim();
  const rawDuration = body.growthDurationDays;
  const duration =
    rawDuration === undefined || rawDuration === null || rawDuration === ""
      ? null
      : Number(rawDuration);
  const description = String(body.description ?? "").trim() || null;

  if (!name || name.length > 100) {
    return { error: "Crop type name is required (max 100 characters)" };
  }

  if (duration === null || !Number.isInteger(duration) || duration <= 0) {
    return { error: "Growth duration must be a positive whole number of days" };
  }

  return { value: { name, description, growthDurationDays: duration } };
};

const getCropTypes = async (req, res) => {
  try {
    const cropTypes = await cropTypeModel.getAllCropTypes();

    return res.status(200).json({
      success: true,
      data: cropTypes,
    });
  } catch (error) {
    console.error("Get crop types error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get crop types",
    });
  }
};

const getCropType = async (req, res) => {
  try {
    const cropTypeId = Number(req.params.id);

    if (!Number.isInteger(cropTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop type ID",
      });
    }

    const cropType = await cropTypeModel.getCropTypeById(
      cropTypeId
    );

    if (!cropType) {
      return res.status(404).json({
        success: false,
        message: "Crop type not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: cropType,
    });
  } catch (error) {
    console.error("Get crop type error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get crop type",
    });
  }
};

const createCropType = async (req, res) => {
  try {
    const parsed = parseCropTypeBody(req.body);

    if (parsed.error) {
      return res.status(400).json({
        success: false,
        message: parsed.error,
      });
    }

    const cropTypeId = await cropTypeModel.createCropType(parsed.value);

    const cropType = await cropTypeModel.getCropTypeById(
      cropTypeId
    );

    return res.status(201).json({
      success: true,
      message: "Crop type created successfully",
      data: cropType,
    });
  } catch (error) {
    console.error("Create crop type error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "A crop type with this name already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create crop type",
    });
  }
};

const updateCropType = async (req, res) => {
  try {
    const cropTypeId = Number(req.params.id);

    if (!Number.isInteger(cropTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop type ID",
      });
    }

    const existingCropType =
      await cropTypeModel.getCropTypeById(cropTypeId);

    if (!existingCropType) {
      return res.status(404).json({
        success: false,
        message: "Crop type not found",
      });
    }

    const parsed = parseCropTypeBody(req.body);

    if (parsed.error) {
      return res.status(400).json({
        success: false,
        message: parsed.error,
      });
    }

    await cropTypeModel.updateCropType({
      cropTypeId,
      ...parsed.value,
    });

    const updatedCropType =
      await cropTypeModel.getCropTypeById(cropTypeId);

    return res.status(200).json({
      success: true,
      message: "Crop type updated successfully",
      data: updatedCropType,
    });
  } catch (error) {
    console.error("Update crop type error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update crop type",
    });
  }
};

const deleteCropType = async (req, res) => {
  try {
    const cropTypeId = Number(req.params.id);

    if (!Number.isInteger(cropTypeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid crop type ID",
      });
    }

    const existingCropType =
      await cropTypeModel.getCropTypeById(cropTypeId);

    if (!existingCropType) {
      return res.status(404).json({
        success: false,
        message: "Crop type not found",
      });
    }

    await cropTypeModel.deleteCropType(cropTypeId);

    return res.status(200).json({
      success: true,
      message: "Crop type deleted successfully",
    });
  } catch (error) {
    console.error("Delete crop type error:", error);

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete crop type. It may be used by existing crops.",
    });
  }
};

module.exports = {
  getCropTypes,
  getCropType,
  createCropType,
  updateCropType,
  deleteCropType,
};