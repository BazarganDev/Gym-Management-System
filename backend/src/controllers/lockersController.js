import lockersService from "../services/lockersService.js";
import vine from "@vinejs/vine";

async function getAllLockersController(req, res) {
    const query = req.query;
    const lockers = await lockersService.getAllLockers(query);
    if (lockers.error) {
        res.status(lockers.code).json(lockers);
        return;
    }
    res.status(lockers.code).json({
        pagination: lockers.pagination,
        data: lockers.data,
    });
}

async function getLockerController(req, res) {
    // TODO: Include its current assignment information, if occupied.
    const locker = await lockersService.getLocker(req.params.id);
    res.status(locker.code).json(locker.data);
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
        condition: vine.enum(["operational", "maintenance"]).optional(),
    });
    let validatedData = {};
    try {
        const output = await vine.validate({ schema: schema, data: data });
        validatedData = output;
    } catch (error) {
        res.status(400).json({ message: error.messages[0].message });
        return;
    }
    const lockerExists = await lockersService.checkLockerExists(
        validatedData.locker_number,
    );
    if (lockerExists) {
        res.status(409).json({
            message: "Locker already exists.",
            cause: "Cannot create two lockers with the same number.",
        });
        return;
    }
    const newLocker = await lockersService.createLocker(validatedData);
    res.status(201).json(newLocker);
}

async function editLockerController(req, res) {
    // TODO: Prevent changing locker properties in ways that conflict with an active assignment.
    const lockerIDExists = await lockersService.getLocker(req.params.id);
    if (lockerIDExists.code === 404) {
        res.status(404).json({ message: "No locker with the given ID." });
        return;
    }
    const data = req.body;
    const schema = vine.object({
        locker_number: vine
            .number()
            .withoutDecimals()
            .nonNegative()
            .min(1)
            .max(100)
            .optional(),
        condition: vine.enum(["operational", "maintenance"]).optional(),
    });
    let validatedData = {};
    try {
        const output = await vine.validate({ schema: schema, data: data });
        validatedData = output;
    } catch (error) {
        res.status(400).json({ message: error.messages[0].message });
        return;
    }
    if (Object.keys(validatedData).length === 0) {
        res.status(400).json({
            message: "At least one field must be provided.",
        });
        return;
    }
    if (validatedData.locker_number) {
        const lockerExists = await lockersService.checkLockerExists(
            validatedData.locker_number,
            req.params.id,
        );
        if (lockerExists) {
            res.status(409).json({
                message: "Locker already exists.",
                cause: "Cannot create two lockers with the same number.",
            });
            return;
        }
    }
    const locker = await lockersService.editLocker(
        req.params.id,
        validatedData,
    );
    res.status(200).json(locker);
}

async function deleteLockerController(req, res) {
    // TODO: Prevent deletion if it currently has an active assignment.
    // TODO: Consider historical assignment records before allowing deletion.
    const deletedLocker = await lockersService.deleteLocker(req.params.id);
    if (!deletedLocker) {
        res.status(404).json({ message: "No locker with the given ID." });
        return;
    }
    res.status(204).end();
}

export default {
    getAllLockersController,
    getLockerController,
    createLockerController,
    editLockerController,
    deleteLockerController,
};
