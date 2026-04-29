const User = require("../models/user");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { UserValidation } = require("../utils/joiValidations");
const cloudinary = require("../config/cloudinary");
const sendEmailService = require("../services/emailServices");
const nodemailer = require('nodemailer');

class UserController {
  // SIGNUP //
  async signup(req, res) {
    try {
      const { error, value } = UserValidation.validate(req.body);

      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message,
        });
      }

      const { name, email, password } = value;

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Profile image is required",
        });
      }

      // UPLOAD TO CLOUDINARY //
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "questions",
      });

      const imageUrl = result.secure_url;
      const imagePublicId = result.public_id;

      const existUser = await User.findOne({ email });

      if (existUser) {
        return res.status(400).json({
          success: false,
          message: "User already exist",
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(password, salt);
      const userdata = new User({
        name,
        email,
        password: hashPassword,

        profileImage: {
          url: imageUrl,
          profileImageId: imagePublicId,
        },
        isVerified: false,
      });

      const data = await userdata.save();

      const verifyToken = jwt.sign(
        { userId: data._id },
        process.env.EMAIL_VERIFY_SECRET,
        { expiresIn: "1d" },
      );

      await sendEmailService.sendVerificationEmail(email, verifyToken);

      res.status(201).json({
        success: true,
        message: "Registered successfully. Verify your email.",
        user: {
          id: data._id,
          name: data.name,
          email: data.email,
          profileImage: data.profileImage,
        },
      });
    } catch (err) {
      console.error("Register Error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // SEND MAIL //
  async sendVerificationEmail(email, token) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const url = `${process.env.FRONTEND_URL}/verify-email?=${token}`;

    await transporter.sendMail({
      to: email,
      subject: "Verify Your Account",
      html: `
        <h3>Welcome</h3>
        <p>Click below to verify:</p>
        <a href="${url}">${url}</a>
      `,
    });
  }

  // VERIFY MAIL //
  async verifyEmail(req, res) {
    try {
      const { token } = req.params;

      const decoded = jwt.verify(token, process.env.EMAIL_VERIFY_SECRET);

      const user = await User.findByIdAndUpdate(
        decoded.userId,
        { isVerified: true },
        { new: true },
      );

      if (!user) {
        return res.status(404).send("User not found");
      }

      res.send("<h2>Email verified. You can login now.</h2>");
    } catch (err) {
      res.status(400).send("Invalid or expired token");
    }
  }

  // LOGIN //
 

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      if (!user)
        return res
          .status(404)
          .json({ success: false, message: "User not found" });
      if (!user.isVerified)
        return res
          .status(403)
          .json({ success: false, message: "Verify email first" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return res
          .status(400)
          .json({ success: false, message: "Invalid password" });

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
        expiresIn: "1d",
      });

      return res.status(200).json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // UPDATE PRO PIC //
  async updateProfileImage(req, res) {
    try {
      const updateData = { name: req.body.name, timezone: req.body.timezone };

      if (req.file) {
        const user = await User.findById(req.user.id);
        if (user.profileImage?.profileImageId) {
          await cloudinary.uploader.destroy(user.profileImage.profileImageId);
        }

        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "profiles",
        });
        updateData.profileImage = {
          url: result.secure_url,
          profileImageId: result.public_id,
        };
      }

      const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        updateData,
        { new: true },
      );
      res.json({ success: true, data: updatedUser });
    } catch (err) {
      res.status(500).json({ success: false, message: "Update failed" });
    }
  }

  // DASHBOARD //
  async dashboard(req, res) {
    try {
      return res.status(200).json({
        success: true,
        message: "Welcome to user dashboard",
        data: req.user,
      });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // DELETE USER //
  async deleteAccount(req, res) {
    try {
      const userId = req.user.id;

      // 1. Find the user first to get the image ID
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      if (user.profileImage && user.profileImage.profileImageId) {
        await cloudinary.uploader.destroy(user.profileImage.profileImageId);
      }

      await User.findByIdAndDelete(userId);

      await Answer.deleteMany({ user: userId });

      res.status(200).json({
        success: true,
        message: "Account and associated data deleted successfully",
      });
    } catch (err) {
      console.error("Delete Account Error:", err);
      res.status(500).json({
        success: false,
        message: "Server error during account deletion",
      });
    }
  }
}

module.exports = new UserController();
