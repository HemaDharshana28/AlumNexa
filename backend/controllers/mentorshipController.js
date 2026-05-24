const Mentorship = require('../models/Mentorship');
const User = require('../models/User');

exports.sendRequest = async (req, res) => {
  try {
    const { mentorId, message, goals, domain } = req.body;

    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'alumni') {
      return res.status(404).json({ success: false, message: 'Mentor not found' });
    }

    const existing = await Mentorship.findOne({
      mentor: mentorId,
      mentee: req.user.id,
      status: { $in: ['pending', 'accepted'] },
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Request already exists' });
    }

    const mentorship = await Mentorship.create({
      mentor: mentorId,
      mentee: req.user.id,
      message, goals, domain,
    });

    res.status(201).json({ success: true, mentorship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const { type = 'sent' } = req.query;
    const query = type === 'sent'
      ? { mentee: req.user.id }
      : { mentor: req.user.id };

    const requests = await Mentorship.find(query)
      .populate('mentor', 'name email currentRole currentCompany profilePicture department')
      .populate('mentee', 'name email department graduationYear profilePicture')
      .sort({ createdAt: -1 });

    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.respondToRequest = async (req, res) => {
  try {
    const { status, responseMessage } = req.body;
    const mentorship = await Mentorship.findById(req.params.id);

    if (!mentorship) return res.status(404).json({ success: false, message: 'Request not found' });
    if (mentorship.mentor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    mentorship.status = status;
    mentorship.responseMessage = responseMessage;
    await mentorship.save();

    res.json({ success: true, mentorship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllMentorships = async (req, res) => {
  try {
    const mentorships = await Mentorship.find()
      .populate('mentor', 'name email')
      .populate('mentee', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, mentorships });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
