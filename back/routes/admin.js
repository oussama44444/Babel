const express = require("express");
const upload = require("../middlewares/imgUpload"); // Import Multer middleware

require("dotenv").config();

const router = express.Router();

const adminController = require("../controllers/admin");

const isadmin = require("../middlewares/adminAuth");

// Educational platform admin routes
router.get("/dashboard/stats", isadmin, adminController.getDashboardStats);
router.get("/books", isadmin, adminController.getAllBooksAdmin);
router.get("/users", isadmin, adminController.getUsersAdmin);
router.get("/users/:userId", isadmin, adminController.getUserDetails);
router.post("/grant-access", isadmin, adminController.grantBookAccess);
router.get("/analytics", isadmin, adminController.getAnalytics);

// Existing admin routes
//router.post("/add", isadmin, adminController.add);

router.get("/getallusers", isadmin, adminController.getAllUsers);


router.get("/getbyid/:id", isadmin, adminController.getbyid);

router.get("/getbyemail/:email", isadmin, adminController.getbyemail);

router.delete("/deletebyid/:id", isadmin, adminController.deletebyid);

router.delete("/deletebyemail/:email", isadmin, adminController.deletebyemail);

router.put("/update/:id", isadmin, adminController.updatebyid);

router.post("/login", adminController.login);


router.get("/reports", isadmin, adminController.getallReports);
router.get("/reports/:id", isadmin, adminController.getReportById);
router.put("/reports/:id", isadmin, adminController.modifyReport);
router.delete("/reports/:id", isadmin, adminController.deleteReportById);

router.put("/update-profile", isadmin,upload.single("image"), adminController.updateProfile);
router.post("/reset-password",isadmin, adminController.resetPassword);

module.exports = router;
