import User from "../models/userModel.js";
import imagekit from "../config/imagekit.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";
import sendMail from "../utils/sendEmail.js";

dotenv.config();

const uploadAvatar = async (dataUrl, fileNamePrefix) => {
  const match = dataUrl.match(
    /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/i,
  );
  if (!match) {
    const error = new Error("Choose a valid JPEG, PNG, WebP, or GIF image.");
    error.status = 400;
    throw error;
  }

  const extensionByMime = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const mimeType = match[1].toLowerCase();
  const imageBuffer = Buffer.from(match[2], "base64");
  if (imageBuffer.length > 5 * 1024 * 1024) {
    const error = new Error("Avatar images must be 5 MB or smaller.");
    error.status = 413;
    throw error;
  }

  const uploadResponse = await imagekit.upload({
    file: imageBuffer,
    fileName: `${fileNamePrefix}.${extensionByMime[mimeType]}`,
    folder: "/mern-music-player",
  });

  return uploadResponse.url;
};

//create token function

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

//Signup Function

const signup = async (req, res) => {
  try {
    // get the data from frontend
    const { name, email, password, avatar } = req.body;

    // check the data is correct or not
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, emailID and password are required" });
    }

    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({ message: "Email Id already Exist... " });
    }

    const avatarUrl = avatar
      ? await uploadAvatar(avatar, `avatar_${Date.now()}`)
      : "";

    const user = await User.create({
      name,
      email,
      password,
      avatar: avatarUrl,
    });

    const token = createToken(user._id);

    res.status(201).json({
      message: "User created Sucessfully...",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
      token,
    });
  } catch (error) {
    console.error("Signup not successfull", error);
    res.status(error.status || 500).json({ message: error.message });
  }
};

//Login Function

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(400).json({ message: "Email Id doesn't exists" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = createToken(user._id);

    res.status(200).json({
      message: "User logged in successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    console.error("Login Error", error);
    res.status(500).json({ message: "Login Error" });
  }
};

//Protected Controller

const getMe = async (req, res) => {
  if (!req.user) return res.status(401).json({ message: "Not Authenticated" });

  res.status(200).json(req.user);
};

//Forget password

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No user Found" });

    // Genrated a token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash token before saving
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordTokenExpires = Date.now() + 10 * 60 * 1000; //10 * 60 * 1000 = 10 min
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    //Send Email
    await sendMail({
      to: user.email,
      subject: "Reset your password",
      html: `
      <h3>Password Reset</h3>
      <p>Click on the link below to reset your password</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>This link expires in 10 minutes</p>
      `,
    });
    res.status(200).json({ message: "Password Reset Email Send" });
  } catch (error) {
    console.error("Forgot Password Error:", error.message);
    res.status(500).json({ message: "Something Went Wrong " });
  }
};

//Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be atleast 6 characters" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordTokenExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Token is invalid or expired" });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpires = undefined;

    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Reset Password Error:", error.message);
    res.status(500).json({ message: "Something Went Wrong " });
  }
};

//Edit Profile

const editProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { name, email, avatar, currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);

    if (name) user.name = name;
    if (email) user.email = email;

    if (currentPassword || newPassword) {
      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          message: "Both current and new password are required",
        });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: "Current password is incorrect" });
      }

      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "Password must be atleast 6 characters" });
      }

      user.password = newPassword;
    }
    if (avatar) {
      user.avatar = await uploadAvatar(avatar, `avatar_${userId}_${Date.now()}`);
    }

    await user.save();

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Edit Profile Error:", error);
    res
      .status(error.status || 500)
      .json({ message: error.message || "Error in updating profile" });
  }
};

export { signup, login, getMe, forgotPassword, resetPassword, editProfile };
