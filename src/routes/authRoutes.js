const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validateMiddleware");
const { protect } = require("../middleware/authMiddleware");
const authController = require("../controllers/authController");

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 chars")
  ],
  validate,
  authController.register
);

router.post(
  "/login",
  [body("email").isEmail().withMessage("Valid email is required"), body("password").notEmpty()],
  validate,
  authController.login
);

router.post("/forgot-password", [body("email").isEmail().withMessage("Valid email is required")], validate, authController.forgotPassword);

router.get("/me", protect, authController.me);
router.post("/logout", protect, authController.logout);

module.exports = router;

