const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validateMiddleware");
const { protect } = require("../middleware/authMiddleware");
const userController = require("../controllers/userController");

router.get("/me", protect, userController.getMe);
router.patch(
  "/me",
  protect,
  [body("name").optional().trim().notEmpty(), body("avatarUrl").optional().isString()],
  validate,
  userController.updateMe
);

module.exports = router;

