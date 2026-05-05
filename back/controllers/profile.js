const profileService = require("../services/profile");

exports.updateUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const updateData = { ...req.body };

    // If an image was uploaded, add its path to updateData
    if (req.file) {
      updateData.image = req.file.path;
      console.log("Image uploaded:", req.file.path);
    }

    const updatedUser = await profileService.updateUser(userId, updateData);
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
exports.updatepwd = async (req, res) => {
  try {
    await profileService.updatepwd(req, res);
  } catch (error) {
    console.error(error);
  }
};


exports.resetPassword = async (req, res) => {
  try {
    // Call forgetPassword before resetting, as requested
  const result = await profileService.forgetPassword(req.body.email);
  console.log(req.body.email);
  const token = result.token;
  //console.log(req.body.newPassword)
  await profileService.resetPassword(req.body.newPassword,token);
  res.status(200).json({ message: "User password has been reset." ,code:200});
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
exports.updateemail = async (req, res) => {
  try {
    await profileService.updateemail(req, res);
  } catch (error) {
    console.error(error);
  }
};

exports.verifyemail = async (req, res) => {
  try {
    const { id, token } = req.params;
    const result = await profileService.verifyemail(id, token);
    if (result.success) {
      res.status(200).send(result.message);
    } else {
      res.status(400).send(result.message);
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("An error occurred.");
  }
};

exports.getalldata = async (req, res) => {
  try {
    await profileService.getalldata(req, res);
  } catch (error) {
    console.error(error);
  }
};

exports.getadmindata = async (req, res) => {
  try {
    await profileService.getadmindata(req, res);
  } catch (error) {
    console.error(error);
  }
};

exports.uploadimg = async (req, res) => {
  try {
    await profileService.uploadimg(req, res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

exports.deleteaccount = async (req, res) => {
  try {
    await profileService.deleteaccount(req, res);
  } catch (error) {
    console.error(error);
  }
};
