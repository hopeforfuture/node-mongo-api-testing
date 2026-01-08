const express = require("express");
const {
  createProduct,
  getProducts,
  getProductId,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

router.route("/").post(createProduct).get(getProducts);
router.route("/:id").get(getProductId).put(updateProduct).delete(deleteProduct);

module.exports = router;
