const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getCategories,
  searchProducts,
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

module.exports = router;
