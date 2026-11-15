import lockersService from "../services/lockersService.js";
import vine from "@vinejs/vine";

async function getAllLockersController(req, res) {
    const query = req.query;
    const lockers = await lockersService.getAllLockers(query);
    res.status(lockers.code || 200).json(lockers);
}

async function getLockerController(req, res) {
    const locker = await lockersService.getLocker(req.params.id);
    res.status(200).json(locker);
}

async function createLockerController(req, res) {
    const data = req.body;
    const schema = vine.object({
        locker_number: vine
            .number()
            .withoutDecimals()
            .nonNegative()
            .min(1)
            .max(100),
        status: vine.enum(["available", "occupied", "maintenance"]),
    });
    let validatedData = {};
    try {
        const output = await vine.validate({ schema: schema, data: data });
        validatedData = output;
    } catch (error) {
        res.status(400).json({ message: error.messages[0].message });
        return;
    }
    const checkLocker = await lockersService.checkLockerExists(
        validatedData.locker_number,
    );
    if (checkLocker) {
        res.status(409).json({
            message: "Locker already exists.",
            cause: "Cannot create two lockers with the same number.",
        });
        return;
    }
    const newLocker = await lockersService.createLocker(validatedData);
    res.status(201).json(newLocker);
}

export default {
    getAllLockersController,
    getLockerController,
    createLockerController,
};
