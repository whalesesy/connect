const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');

// Apply admin protection to all routes in this router
router.use(auth, roles('admin'));

// @route   GET /api/v1/admin/alumni/pending
// @desc    Get all alumni pending verification
// @access  Private (Admin only)
router.get('/alumni/pending', async (req, res) => {
  try {
    const pendingAlumni = await User.find({
      role: 'alumni',
      'alumniDetails.verifiedStatus': 'pending'
    }).select('-password');
    
    res.json(pendingAlumni);
  } catch (err) {
    console.error('Fetch pending alumni error:', err.message);
    res.status(500).json({ message: 'Server error retrieving pending verification lists' });
  }
});

// @route   PATCH /api/v1/admin/alumni/verify/:id
// @desc    Verify or reject an alumnus account
// @access  Private (Admin only)
router.patch('/alumni/verify/:id', async (req, res) => {
  const { status } = req.body; // 'verified' or 'rejected'
  
  if (!status || !['verified', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Please specify a valid status: verified or rejected' });
  }

  try {
    const alumni = await User.findById(req.params.id);
    if (!alumni || alumni.role !== 'alumni') {
      return res.status(404).json({ message: 'Alumni record not found' });
    }

    alumni.alumniDetails.verifiedStatus = status;
    await alumni.save();

    res.json({ 
      message: `Alumni account verification updated to ${status}`, 
      user: {
        id: alumni.id,
        email: alumni.email,
        firstName: alumni.firstName,
        lastName: alumni.lastName,
        alumniDetails: alumni.alumniDetails
      }
    });
  } catch (err) {
    console.error('Verify alumni error:', err.message);
    res.status(500).json({ message: 'Server error verifying alumni account' });
  }
});

// @route   GET /api/v1/admin/opportunities/pending
// @desc    Get all opportunities pending moderation
// @access  Private (Admin only)
router.get('/opportunities/pending', async (req, res) => {
  try {
    const pendingOpps = await Opportunity.find({ approved: false })
      .populate('createdBy', 'firstName lastName email profilePicture')
      .sort({ createdAt: -1 });

    res.json(pendingOpps);
  } catch (err) {
    console.error('Fetch pending opportunities error:', err.message);
    res.status(500).json({ message: 'Server error retrieving pending opportunities' });
  }
});

// @route   PATCH /api/v1/admin/opportunities/approve/:id
// @desc    Approve or reject a posted opportunity
// @access  Private (Admin only)
router.patch('/opportunities/approve/:id', async (req, res) => {
  const { approved } = req.body; // true or false
  
  if (approved === undefined) {
    return res.status(400).json({ message: 'Please specify approved field status (true or false)' });
  }

  try {
    const opportunity = await Opportunity.findById(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }

    if (approved) {
      opportunity.approved = true;
      await opportunity.save();

      // Trigger notification to all students
      try {
        const creator = await User.findById(opportunity.createdBy);
        const students = await User.find({ role: 'student' });
        const notifications = students.map(student => ({
          recipient: student._id,
          sender: opportunity.createdBy,
          type: 'general',
          title: `New ${opportunity.type.charAt(0).toUpperCase() + opportunity.type.slice(1)} Published`,
          message: `${creator ? `${creator.firstName} ${creator.lastName}` : 'An alumnus'} has posted a new ${opportunity.type}: "${opportunity.title}" at ${opportunity.company}.`,
          relatedId: opportunity._id
        }));
        if (notifications.length > 0) {
          await Notification.insertMany(notifications);
          console.log(`[Admin Notification] Dispatched approved opportunity to ${students.length} students.`);
        }
      } catch (notifErr) {
        console.error('[Admin Notification Trigger Failed]', notifErr.message);
      }

      res.json({ message: 'Opportunity approved and published successfully', opportunity });
    } else {
      // If rejected, we delete it or update its status. For this design, let's delete it.
      await Opportunity.findByIdAndDelete(req.params.id);
      res.json({ message: 'Opportunity rejected and deleted successfully' });
    }
  } catch (err) {
    console.error('Approve opportunity error:', err.message);
    res.status(500).json({ message: 'Server error moderating opportunity' });
  }
});

// @route   GET /api/v1/admin/analytics
// @desc    Get aggregate statistics
// @access  Private (Admin only)
router.get('/analytics', async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalAlumni = await User.countDocuments({ role: 'alumni' });
    const totalVerifiedAlumni = await User.countDocuments({ role: 'alumni', 'alumniDetails.verifiedStatus': 'verified' });
    const totalPendingAlumni = await User.countDocuments({ role: 'alumni', 'alumniDetails.verifiedStatus': 'pending' });
    
    const totalOpps = await Opportunity.countDocuments();
    const approvedOpps = await Opportunity.countDocuments({ approved: true });
    const pendingOpps = await Opportunity.countDocuments({ approved: false });
    
    const totalApplications = await Application.countDocuments();

    // Group opportunities by type
    const oppsByType = await Opportunity.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    res.json({
      users: {
        students: totalStudents,
        alumni: totalAlumni,
        verifiedAlumni: totalVerifiedAlumni,
        pendingAlumni: totalPendingAlumni
      },
      opportunities: {
        total: totalOpps,
        approved: approvedOpps,
        pending: pendingOpps,
        byType: oppsByType
      },
      applications: {
        total: totalApplications
      }
    });
  } catch (err) {
    console.error('Fetch analytics error:', err.message);
    res.status(500).json({ message: 'Server error fetching system analytics' });
  }
});

module.exports = router;
