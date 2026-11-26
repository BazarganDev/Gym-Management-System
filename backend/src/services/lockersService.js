import Locker from "../models/lockersModel.js";

async function getAllLockers(query) {
    if (query.lockerNumber) {
        const locker = await Locker.findOne({
            where: { locker_number: query.lockerNumber },
        });
        if (!locker) {
            return { code: 404, message: "Locker with this number not found." };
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
    return lockers;
}

async function getLocker(id) {
    const locker = await Locker.findByPk(id);
    return locker;
}

async function checkLockerExists(lockerNumber) {
    const locker = await Locker.findOne({
        where: { locker_number: lockerNumber },
    });
    if (locker) {
        return locker !== null;
    }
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
