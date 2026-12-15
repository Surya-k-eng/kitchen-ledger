const router = require("express").Router();
const c = require("../controllers/production");
const validate = require("../middleware/validate");
const { createProduction } = require("../validators/production");

router.get("/", c.list);
router.post("/", validate(createProduction), c.create);

module.exports = router;
