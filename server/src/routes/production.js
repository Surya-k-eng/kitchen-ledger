const router = require("express").Router();
const c = require("../controllers/production");
const validate = require("../middleware/validate");
const { createBatch } = require("../validators/production");

router.get("/", c.list);
router.post("/", validate(createBatch), c.create);

module.exports = router;
