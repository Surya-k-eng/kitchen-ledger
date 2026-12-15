const router = require("express").Router();
const c = require("../controllers/products");
const validate = require("../middleware/validate");
const { createProduct, updateProduct } = require("../validators/product");

router.get("/", c.list);
router.get("/capacity", c.capacity); // must stay above "/:id"
router.get("/:id", c.getOne);
router.post("/", validate(createProduct), c.create);
router.patch("/:id", validate(updateProduct), c.update);
router.delete("/:id", c.remove);

module.exports = router;
