const router = require("express").Router();
const c = require("../controllers/ingredients");
const validate = require("../middleware/validate");
const { createIngredient, updateIngredient } = require("../validators/ingredient");

router.get("/", c.list);
router.post("/", validate(createIngredient), c.create);
router.patch("/:id", validate(updateIngredient), c.update);
router.delete("/:id", c.remove);

module.exports = router;
