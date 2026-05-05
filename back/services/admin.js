
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
require("dotenv").config();
const resetpasswordtokenModel = require("../models/resetpasswordtoken");
const userModel = require("../models/user");
const ReportModel = require("../models/Report");

// Admin update profile service
exports.updateProfile = async (adminId, updateData) => {
  try {
    // Only allow specific fields to be updated
    const allowedFields = [
      "name", "date_of_birth", "phonenumber", "email", "image"
    ];
    const updateObj = {};
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        updateObj[field] = updateData[field];
      }
    }
    // Update address using country and street if present
    if (updateData.country || updateData.street) {
      updateObj.address = {};
      if (updateData.street !== undefined) updateObj.address.street = updateData.street;
      if (updateData.country !== undefined) updateObj.address.country = updateData.country;
    }
    // If address is an object, update nested fields (merge with above)
    if (updateData.address && typeof updateData.address === "object") {
      updateObj.address = { ...updateObj.address, ...updateData.address };
    }
    const updatedAdmin = await userModel.findOneAndUpdate(
      { _id: adminId, role: "admin" },
      { $set: updateObj },
      { new: true }
    );
    return updatedAdmin;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.add = async (userData) => {
  try {
    const { password, ...otherFields } = userData;
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const updatedUserData = {
      ...otherFields,
      password: hashedPassword,
    };

    const newUser = new userModel(updatedUserData);
    const savedUser = await newUser.save();
    return savedUser;
  } catch (error) {
    throw new Error(error.message);
  }
};

/**
 * Get all users with optional filtering and pagination
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} Users and pagination
 */
exports.getAllUsers = async (filters = {}) => {
  try {
    const {
      role='user',
      verified,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      section,
      phonenumber
    } = filters;

    const query = {};
    if (role) query.role = role;
    if (verified !== undefined) query.verified = verified;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (phonenumber) {
      query.phonenumber = { $regex: phonenumber, $options: 'i' };
    }
    if (section && section !== 'all') {
      query.grade = section;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    const skip = (page - 1) * limit;

    const users = await userModel.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .select('+phonenumber')
      .lean();

    const total = await userModel.countDocuments(query);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    console.error('Error getting users:', error);
    throw new Error('Failed to fetch users');
  }
};


exports.getbyid = async (id) => {
  try {
    const user = await userModel.findOne({ _id: id, role: "user" });
    return user;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.getbyemail = async (email) => {
  try {
    const user = await userModel.findOne({ email, role: "user" });
    return user;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.deletebyid = async (id) => {
  try {
    const deletedUser = await userModel.findOneAndDelete({
      _id: id,
      role: "user",
    });
    return deletedUser;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.deletebyemail = async (email) => {
  try {
    const deletedUser = await userModel.findOneAndDelete({
      email,
      role: "user",
    });
    return deletedUser;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.updatebyid = async (id, newData) => {
  try {
    const updatedUser = await userModel.findOneAndUpdate(
      { _id: id, role: "user" },
      newData,
      {
        new: true,
      }
    );
    return updatedUser;
  } catch (error) {
    throw new Error(error.message);
  }
};


exports.createadmin = async (req, res) => {
  try {
    const { email, password, name } = req;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Invalid email address" });
    }
    if (email !== "admin@gmail.com") {
      return res.status(403).json({
        error: "Not authorized to create admin, contact the website admin",
      });
    }
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "Email address already registered" });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newAdmin = new userModel({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      verified: true,
    });

    await newAdmin.save();

    res.status(201).json({
      message: "Admin created successfully.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.login = async (email, password) => {
  const admin = await userModel.findOne({ email, role: "admin" });

  if (!admin) {
    throw new Error("Email or password invalid");
  }

  const validPass = bcrypt.compareSync(password, admin.password);

  if (!validPass) {
    throw new Error("Email or password invalid");
  }

  console.log(admin);
  const secretKey = process.env.JWT_SECRET;
  const payload = {
    _id: admin._id,
    email: admin.email,
    role: admin.role,
    name: admin.name
  };

  const token = jwt.sign(payload, secretKey);

  return { mytoken: token, email: email, name: admin.name };
};

exports.getallReports = async () => {
  try {
    const reports = await ReportModel.find({});

    return reports;
  } catch (error) {
    throw new Error("Error fetching reports: " + error.message);
  }
};

exports.getReportById = async (id) => {
  return await ReportModel.findById(id);
};
exports.updateReportById = async (id, newData) => {
  try {
    const updatedReport = await ReportModel.findOneAndUpdate(
      {
        _id: id,
      },
      newData,
      { new: true }
    );
    return updatedReport;
  } catch (error) {
    throw new Error("Error updating report: " + error.message);
  }
};

exports.deleteReportById = async (id) => {
  try {
    const deletedReport = await ReportModel.findOneAndDelete({
      _id: id,
    });
    return deletedReport;
  } catch (error) {
    throw new Error(error.message);
  }
};

exports.forgetPassword = async (email) => {
  try {
    const admin = await userModel.findOne({ email, role: "admin" });

    if (!admin) {
      return { error: true, message: "Admin with this email not found" };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await resetpasswordtokenModel.create({
      userId: admin._id,
      token,
      expiresAt,
      expired: false,
    });


    return { success: true, message: "Reset password token created", token };
  } catch (error) {
    console.error(error);
    throw new Error("Internal Server Error");
  }
};

exports.resetPassword = async (newPassword, token) => {
  try {
    const passToken = await resetpasswordtokenModel.findOne({ token });
    if (!passToken) {
      throw new Error("Invalid Token");
    }
    if (passToken.expired || passToken.expiresAt < Date.now())
      throw new Error("Token Expired");

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await userModel.findByIdAndUpdate(passToken.userId, {
      password: hashedPassword,
    });
    passToken.expired = true;
    passToken.expiresAt = undefined;
    await passToken.save();
    return { success: true, message: "Password reset successfully" };
  } catch (error) {
    throw new Error(error.message);
  }
};