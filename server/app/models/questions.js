const mongoose = require("mongoose");

const QuestionSchema = new mongoose.Schema(
  {
    title: String,
    options: [String],
    correctAnswer: String,
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", QuestionSchema);