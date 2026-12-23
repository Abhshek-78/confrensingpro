import bcrypt from "bcrypt";
import crypto from "node:crypto";
import httpStatus from "http-status";
import { Meeting } from "../models/meeetingSchema.js";
import { User } from "../models/userSchema.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validatePasswordStrength = (password) => {
  const errors = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push("Password must contain at least one special character (!@#$%^&*)");
  }

  return errors;
};

const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!emailPattern.test(normalizedEmail) || typeof password !== "string" || !password) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "A valid email address and password are required.",
    });
  }

  try {
    const user = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedEmail }],
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        message: "Invalid email or password.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.token = token;
    await user.save();

    return res.status(httpStatus.OK).json({
      token,
      message: "Login successful.",
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: "Server error. Please try again later.",
    });
  }
};

const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Name, email, and password are required.",
    });
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (trimmedName.length < 2 || trimmedName.length > 100) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Name must be between 2 and 100 characters.",
    });
  }
  if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Enter a valid email address.",
    });
  }

  const passwordErrors = validatePasswordStrength(password);
  if (passwordErrors.length > 0) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: "Password does not meet security requirements.",
      errors: passwordErrors,
    });
  }

  try {
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedEmail }],
    });
    if (existingUser) {
      return res.status(httpStatus.CONFLICT).json({
        message: "An account with this email already exists.",
      });
    }

    await User.create({
      name: trimmedName,
      email: normalizedEmail,
      username: normalizedEmail,
      password,
    });

    return res.status(httpStatus.CREATED).json({
      message: "Account created successfully.",
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(httpStatus.CONFLICT).json({
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: "Server error. Please try again later.",
    });
  }
};

const getUserHistory = async (req, res) => {
  const authorization = req.get("authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      message: "Sign in to view meeting history.",
    });
  }

  try {
    const user = await User.findOne({ token }).select("_id");
    if (!user) {
      return res.status(httpStatus.UNAUTHORIZED).json({
        message: "Your session is invalid. Please sign in again.",
      });
    }

    const meetings = await Meeting.find({ user_Id: user._id.toString() })
      .sort({ date: -1 })
      .lean();
    return res.status(httpStatus.OK).json(meetings);
  } catch (error) {
    console.error("Meeting history error:", error);
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: "Unable to load meeting history.",
    });
  }
};

export { getUserHistory, login, register };
