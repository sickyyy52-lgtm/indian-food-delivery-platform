// src/controllers/addressController.js
const Address = require('../models/addressModel');

exports.getMyAddresses = async(req, res, next) => {
    try {
        const userId = req.user.id;
        const addresses = await Address.getByUser(userId);
        res.status(200).json({ status: 'success', addresses });
    } catch (err) {
        next(err);
    }
};

exports.createAddress = async(req, res, next) => {
    try {
        const userId = req.user.id;
        const payload = req.body;

        if (!payload.line1 || !payload.city || !payload.pincode) {
            return res
                .status(400)
                .json({ message: 'line1, city and pincode are required' });
        }

        // If this address is default, unset previous defaults
        if (payload.is_default) {
            await Address.unsetDefaultForUser(userId);
        }

        const id = await Address.create(userId, payload);
        const address = await Address.getById(id, userId);

        res.status(201).json({ status: 'success', address });
    } catch (err) {
        next(err);
    }
};

exports.updateAddress = async(req, res, next) => {
    try {
        const userId = req.user.id;
        const addressId = req.params.id;
        const payload = req.body;

        const existing = await Address.getById(addressId, userId);
        if (!existing) {
            return res.status(404).json({ message: 'Address not found' });
        }

        if (payload.is_default) {
            await Address.unsetDefaultForUser(userId);
        }

        await Address.update(addressId, userId, payload);
        const updated = await Address.getById(addressId, userId);

        res.status(200).json({ status: 'success', address: updated });
    } catch (err) {
        next(err);
    }
};

exports.deleteAddress = async(req, res, next) => {
    try {
        const userId = req.user.id;
        const addressId = req.params.id;

        const existing = await Address.getById(addressId, userId);
        if (!existing) {
            return res.status(404).json({ message: 'Address not found' });
        }

        await Address.delete(addressId, userId);
        res.status(204).send();
    } catch (err) {
        next(err);
    }
};