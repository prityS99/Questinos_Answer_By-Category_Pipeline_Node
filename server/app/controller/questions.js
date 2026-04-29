const mongoose = require("mongoose");
const Question = require("../models/questions");
const Answer = require("../models/answer");

class QuestionController {
  // CREATE //
  async createQuestions(req, res) {
    try {
      const question = await Question.create(req.body);
      res.status(201).json({ success: true, data: question });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // UPDATE //
  async updateQuestions(req, res) {
    try {
      const updated = await Question.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true },
      );
      res.json({ success: true, data: updated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // DELETE //
  async deleteQuestions(req, res) {
    try {
      await Question.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: "Question deleted" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // ANSWER //
  async submitAnswer(req, res) {
    try {
      const { questionId, selectedOption } = req.body;
      // Note: req.user.id comes from your auth middleware
      const answer = await Answer.create({
        user: req.user.id,
        question: questionId,
        selectedOption,
        submittedAt: new Date(),
      });

      res
        .status(201)
        .json({ success: true, message: "Answer submitted", data: answer });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  // AGGREGATION //
  async getQuestionsByCategory(req, res) {
    try {
      const { categoryId } = req.params;

      const questions = await Question.aggregate([
        {
          $match: {
            categories: new mongoose.Types.ObjectId(categoryId),
          },
        },
        {
          $project: { title: 1, options: 1, categories: 1 },
        },
      ]);

      res.json({ success: true, data: questions });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }

  async searchQuestionWithAnswer(req, res) {
    try {
      const { query } = req.query;
      const userId = req.user.id;

      const result = await Question.aggregate([
        {
          $match: {
            title: { $regex: query, $options: "i" },
          },
        },
        {
          $lookup: {
            from: "answers",
            let: { qId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$question", "$$qId"] },
                      { $eq: ["$user", new mongoose.Types.ObjectId(userId)] },
                    ],
                  },
                },
              },
            ],
            as: "userAnswerInfo",
          },
        },
        {
          $addFields: {
            matchedAnswer: { $arrayElemAt: ["$userAnswerInfo", 0] },
          },
        },
        {
          $project: {
            title: 1,
            options: 1,
            userSelected: "$matchedAnswer.selectedOption",
            submittedAtLocal: {
              $dateToString: {
                date: "$matchedAnswer.submittedAt",
                timezone: userTimezone,
                format: "%Y-%m-%d %H:%M:%S",
              },
            },
          },
        },
      ]);

      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
}

module.exports = new QuestionController();
