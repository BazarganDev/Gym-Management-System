import Locker from "../models/lockersModel.js";
import { Op } from "sequelize";

async function getAllLockers(query) {
    if (query.lockerNumber) {
        const locker = await Locker.findOne({
            where: { locker_number: query.lockerNumber },
        });
        if (!locker) {
            return { code: 404, data: { message: "Locker with this number not found." } };
        }
        return { code: 200, data: locker };
    }
    if (query.condition) {
        const locker = await Locker.findAll({
            where: { condition: query.condition },
        });
        return { code: 200, data: locker };
    }
    const lockers = await Locker.findAll();
    return { code: 200, data: lockers };
}

async function getLocker(id) {
    const locker = await Locker.findByPk(id);
    if (!locker) {
        return { code: 404, data: { message: "No locker with the given ID." } };
    }
    return { code: 200, data: locker };
}

async function checkLockerExists(lockerNumber, lockerID) {
    const where = { locker_number: lockerNumber };
    if (lockerID != null) {
        where.locker_id = { [Op.ne]: lockerID };
    }
    const locker = await Locker.findOne({
        where: where,
        raw: true,
    });
    return locker !== null;
}

async function createLocker(data) {
    const newLocker = await Locker.create(data);
    return newLocker;
}

async function editLocker(id, data) {
    const locker = await Locker.findByPk(id);
    if (!locker) {
        return null;
    }
    await locker.update(data);
    return locker;
}

async function deleteLocker(id) {
    const locker = await Locker.findByPk(id);
    if (!locker) {
        return null;
    }
    await locker.destroy();
    return locker;
}

export default {
    getAllLockers,
    getLocker,
    checkLockerExists,
    createLocker,
    editLocker,
    deleteLocker,
};
