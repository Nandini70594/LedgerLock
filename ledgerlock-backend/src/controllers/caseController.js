const Case = require('../models/Case');
const Evidence = require('../models/Evidence');

// GET /api/cases/viewer
// GET /api/cases/viewer
exports.getViewerCases = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // find cases where this user is lead or in team
    const cases = await Case.find({
      $or: [{ lead: userId }, { team: userId }],
    })
      .populate('lead', 'name email role')
      .populate('team', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    const caseIds = cases.map((c) => c._id);

    // compute evidenceCount per case (same pattern as admin)
    const counts = await Evidence.aggregate([
      { $match: { caseId: { $in: caseIds } } },
      { $group: { _id: '$caseId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.status(200).json({
      success: true,
      data: cases.map((c) => ({
        _id: c._id,
        caseNumber: c.caseNumber,
        status: c.status,
        createdAt: c.createdAt,
        evidenceCount: countMap.get(String(c._id)) || 0,
        lead: c.lead,
        team: c.team,
      })),
    });
  } catch (err) {
    next(err);
  }
};


// GET /api/cases/:caseId/evidence
// Only lead + team can see evidence
exports.getCaseEvidenceForUser = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { caseId } = req.params;

    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({
        success: false,
        message: 'Case not found',
      });
    }

    // ✅ change here
    const isAllowed =
      req.user.role === 'admin' ||                             // allow admin
      caseDoc.lead.toString() === userId.toString() ||
      caseDoc.team.some((u) => u.toString() === userId.toString());

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        message: 'You are not part of this case team',
      });
    }

    const evidences = await Evidence.find({ caseId })
      .select('title category status fileSize ipfsHash blockchainTxHash createdAt')
      .lean();

    res.status(200).json({
      success: true,
      data: evidences.map((e) => ({
        _id: e._id,
        title: e.title,
        category: e.category,
        status: e.status,
        fileSize: e.fileSize,
        ipfsHash: e.ipfsHash,
        blockchainHash: e.blockchainTxHash,
        uploadedAt: e.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/cases/:id/team
// Admin adds user to case team
exports.addCaseTeamMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const caseId = req.params.id;

    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    if (!caseDoc.team.some((u) => u.toString() === userId)) {
      caseDoc.team.push(userId);
      await caseDoc.save();
    }

    res.status(200).json({ success: true, data: caseDoc });
  } catch (err) {
    next(err);
  }
};

// controllers/caseController.js
exports.getAllCasesForAdmin = async (req, res, next) => {
  try {
    const cases = await Case.find()
      .populate('lead', 'name email role')
      .populate('team', 'name email role')
      .sort({ createdAt: -1 })
      .lean();

    // compute evidenceCount per case
    const caseIds = cases.map((c) => c._id);
    const counts = await Evidence.aggregate([
      { $match: { caseId: { $in: caseIds } } },
      { $group: { _id: '$caseId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    const data = cases.map((c) => ({
      _id: c._id,
      caseNumber: c.caseNumber,
      status: c.status,
      createdAt: c.createdAt,
      evidenceCount: countMap.get(String(c._id)) || 0,
      lead: c.lead,
      team: c.team,
    }));

    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cases/:caseId/team/:userId
exports.removeCaseTeamMember = async (req, res, next) => {
  try {
    const { caseId, userId } = req.params;

    const caseDoc = await Case.findById(caseId);
    if (!caseDoc) {
      return res.status(404).json({ success: false, message: 'Case not found' });
    }

    caseDoc.team = caseDoc.team.filter((u) => u.toString() !== userId);
    await caseDoc.save();

    res.status(200).json({ success: true, data: caseDoc });
  } catch (err) {
    next(err);
  }
};
