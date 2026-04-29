const express = require("express")
const category = require("../controller/category")
const authCheck = require("../middleware/authMiddleware")

const router = express.Router()


router.post("/addcategory", authCheck, category.createCategory )
router.post("/updatecategory",authCheck, category.updateCategory )
router.get("/getcategory", category.getCategory);
router.post("/deletecategory",authCheck, category.deleteCategory)

module.exports = router