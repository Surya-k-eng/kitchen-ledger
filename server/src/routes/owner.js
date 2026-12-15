const router = require("express").Router();
const c = require("../controllers/owner");

router.get("/summary", c.summary);

module.exports = router;
