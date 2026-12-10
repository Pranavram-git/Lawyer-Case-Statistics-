const Collaboration = require("../models/collaboration");
const User = require("../models/user");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


// Send collaboration request
const sendRequest = async (req, res) => {
    try {
        const {
            projectName,
            description,
            teamName,
            animator2Email
        } = req.body;

        // Check sender
        const sender = await User.findById(req.user.id);

        if (!sender || sender.role !== "animator") {
            return res.status(403).json({
                success: false,
                message: "Only animators can send requests"
            });
        }

        // Find receiver
        const animator = await User.findOne({
            email: animator2Email,
            role: "animator"
        });

        if (!animator) {
            return res.status(404).json({
                success: false,
                message: "Animator not found"
            });
        }

        // Prevent self-request
        if (animator._id.toString() === req.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot send request to yourself"
            });
        }

        // Save request in MongoDB
        const collaboration = new Collaboration({
            projectName,
            description,
            teamName,
            animator1: req.user.id,
            animator2: animator._id,
            animator2Email
        });

        await collaboration.save();

        // Send email separately
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: animator2Email,
                subject: "New Collaboration Request",
                html: `
                    <h2>New Collaboration Request!</h2>
                    <p>Hello ${animator.name},</p>
                    <p><b>${sender.name}</b> wants to collaborate with you.</p>
                    <p><b>Project:</b> ${projectName}</p>
                    <p><b>Team:</b> ${teamName}</p>
                    <p><b>Description:</b> ${description}</p>
                    <p>Login to your animator dashboard to accept or reject this request.</p>
                    <a href="${process.env.FRONTEND_URL}/animator/project-requests">
                        View Request
                    </a>
                `
            });

            return res.status(201).json({
                success: true,
                emailSent: true,
                message: "Collaboration request saved and email sent successfully",
                data: collaboration
            });

        } catch (emailError) {
            console.error("Email sending failed:", emailError.message);

            return res.status(201).json({
                success: true,
                emailSent: false,
                message: "Request saved successfully, but email notification failed",
                data: collaboration
            });
        }

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Accept or Reject collaboration request
const respondRequest = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const request = await Collaboration.findOne({
            _id: req.params.id,
            animator2: req.user.id,
            status: "Pending"
        });

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Request not found"
            });
        }

        request.status = status;
        await request.save();

        res.status(200).json({
            success: true,
            message: `Request ${status.toLowerCase()} successfully`,
            data: request
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get pending collaboration requests
const getPendingRequests = async (req, res) => {
    try {
        const requests = await Collaboration.find({
            animator2: req.user.id,
            status: "Pending"
        })
            .populate("animator1", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: requests
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Get accepted projects
const getMyProjects = async (req, res) => {
    try {
        const projects = await Collaboration.find({
            $or: [
                { animator1: req.user.id },
                { animator2: req.user.id }
            ],
            status: "Accepted"
        })
            .populate("animator1", "name email")
            .populate("animator2", "name email")
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            data: projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    sendRequest,
    respondRequest,
    getPendingRequests,
    getMyProjects
};