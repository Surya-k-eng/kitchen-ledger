const router = require("express").Router();
const c = require("../controllers/sales");
const validate = require("../middleware/validate");
const { createSale } = require("../validators/sale");

router.get("/", c.list);
router.post("/", validate(createSale), c.create);

module.exports = router;
