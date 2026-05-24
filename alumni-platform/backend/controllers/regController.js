const PreloadedReg = require('../models/PreloadedReg');

exports.addRegNumbers = async (req, res) => {
  try {
    const { registrations } = req.body; // array of reg objects
    const docs = registrations.map((r) => ({ ...r, addedBy: req.user.id }));
    const created = await PreloadedReg.insertMany(docs, { ordered: false });
    res.status(201).json({ success: true, count: created.length, message: 'Registration numbers added' });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Some registration numbers already exist' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addSingleRegNumber = async (req, res) => {
  try {
    const reg = await PreloadedReg.create({ ...req.body, addedBy: req.user.id });
    res.status(201).json({ success: true, reg });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Registration number already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRegNumbers = async (req, res) => {
  try {
    const { isUsed, page = 1, limit = 20 } = req.query;
    const query = {};
    if (isUsed !== undefined) query.isUsed = isUsed === 'true';

    const total = await PreloadedReg.countDocuments(query);
    const regs = await PreloadedReg.find(query)
      .populate('usedBy', 'name email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ success: true, total, regs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteRegNumber = async (req, res) => {
  try {
    const reg = await PreloadedReg.findById(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Not found' });
    if (reg.isUsed) {
      return res.status(400).json({ success: false, message: 'Cannot delete used registration number' });
    }
    await PreloadedReg.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyRegNumber = async (req, res) => {
  try {
    const { registrationNumber } = req.body;
    const reg = await PreloadedReg.findOne({
      registrationNumber: registrationNumber.toUpperCase(),
      isUsed: false,
    });
    if (!reg) {
      return res.status(404).json({ success: false, valid: false, message: 'Not found or already used' });
    }
    res.json({ success: true, valid: true, details: reg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
