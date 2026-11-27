import Locker from "../models/lockersModel.js";
import { Op } from "sequelize";

async function getAllLockers(query) {
    // Pagination and filtering
    const { lockerNumber, condition, page, limit } = query;
    const _page = Math.max(1, parseInt(page) || 1);
    const _limit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = _limit * (_page - 1);
    if (lockerNumber) {
        const locker = await Locker.findOne({
            where: { locker_number: lockerNumber },
        });
        if (!locker) {
            return {
                code: 404,
                data: { message: "Locker with this number not found." },
            };
        }
        return { code: 200, data: locker };
    }
    if (condition) {
        const allowedFieldValues = ["operational", "maintenance"];
        if (!allowedFieldValues.includes(condition)) {
            return {
                code: 400,
                error: "Invalid filter",
                message: "Invalid condition value.",
                allowedFieldValues: allowedFieldValues,
            };
        }
        const lockers = await Locker.findAndCountAll({
            where: { condition: condition },
            limit: _limit,
            offset: offset,
        });
        const total = lockers.count;
        return {
            code: 200,
            pagination: {
                currentPage: _page,
                limit: _limit,
                totalLockers: total,
                totalPages: Math.ceil(total / _limit),
                hasNext: _page * _limit < total,
                hasPrev: _page > 1,
            },
            data: lockers.rows,
        };
    }
    const lockers = await Locker.findAndCountAll({
        limit: _limit,
        offset: offset,
    });
    const total = lockers.count;
    return {
        code: 200,
        pagination: {
            currentPage: _page,
            limit: _limit,
            totalLockers: total,
            totalPages: Math.ceil(total / _limit),
            hasNext: _page * _limit < total,
            hasPrev: _page > 1,
        },
        data: lockers.rows,
    };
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
