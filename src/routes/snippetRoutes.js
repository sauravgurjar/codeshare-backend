const router = require("express").Router();
const { body, query } = require("express-validator");
const validate = require("../middleware/validateMiddleware");
const { protect, optionalProtect } = require("../middleware/authMiddleware");
const snippetController = require("../controllers/snippetController");
const { LANGUAGES, VISIBILITY } = require("../utils/constants");

router.get(
  "/",
  optionalProtect,
  [
    query("language").optional().isIn(LANGUAGES),
    query("visibility").optional().isIn(VISIBILITY),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  snippetController.list
);

router.get(
  "/search",
  optionalProtect,
  [query("query").optional().isString(), query("language").optional().isIn(LANGUAGES), query("visibility").optional().isIn(VISIBILITY)],
  validate,
  snippetController.search
);

router.get("/:id", optionalProtect, snippetController.getById);

router.post(
  "/",
  protect,
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("language").isIn(LANGUAGES).withMessage("Invalid language"),
    body("code").optional().isString(),
    body("visibility").optional().isIn(VISIBILITY),
    body("tags").optional().isArray()
  ],
  validate,
  snippetController.create
);

router.patch(
  "/:id",
  protect,
  [
    body("title").optional().trim().notEmpty(),
    body("language").optional().isIn(LANGUAGES),
    body("code").optional().isString(),
    body("visibility").optional().isIn(VISIBILITY),
    body("tags").optional().isArray()
  ],
  validate,
  snippetController.update
);

router.delete("/:id", protect, snippetController.remove);

module.exports = router;
