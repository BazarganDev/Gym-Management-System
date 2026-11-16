import express from "express";
import lockersController from "../controllers/lockersController.js";

const router = express.Router();

router.get("/", lockersController.getAllLockersController);
router.get("/:id", lockersController.getLockerController);
router.post("/", lockersController.createLockerController);
router.patch("/:id", lockersController.editLockerController);
router.delete("/:id", lockersController.deleteLockerController);

export default router;
