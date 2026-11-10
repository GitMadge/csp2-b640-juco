//[SECTION] Dependencies and Modules
const express = require("express");
const orderController = require("../controllers/order");

const { verify, verifyAdmin } = require("../auth");

//[SECTION] Routing Component
const router = express.Router();

router.post("/checkout", verify, orderController.checkout);

router.get("/my-orders", verify, orderController.getMyOrders);

router.get("/all-orders", verify, verifyAdmin, orderController.getAllOrders);

module.exports = router;