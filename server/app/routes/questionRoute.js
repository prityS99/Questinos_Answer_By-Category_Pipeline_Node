const express = require("express")
const questions = require("../controller/questions")
const authCheck = require("../middleware/authMiddleware")

const router = express.Router()

router.post("/addques",authCheck, questions.createQuestions)
router.post("/updateques",authCheck, questions.updateQuestions)
router.post("/deleteques",authCheck, questions.deleteQuestions)
router.post("/submitans",authCheck, questions.submitAnswer)
router.get("/getques/:categoryId", questions.getQuestionsByCategory);

module.exports = router
