const express = require('express');

const router = express.Router();




const userRoute = require('./userRoute')
const categoryRoute = require('./categoryRoute')
const questionRoute = require('./questionRoute')

router.use(userRoute)
router.use(categoryRoute)
router.use(questionRoute)

module.exports = router