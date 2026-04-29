const mongoose = require("mongoose");
const Category = require("../models/category");
const Question = require("../models/questions");

class CategoryController {
  // CREATE //
  async createCategory(req, res) {
    try {
      const { name } = req.body;
      const category = await Category.create({ name });
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // UPDATE //
  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const updated = await Category.findByIdAndUpdate(id, req.body, {
        new: true,
      });
      res.json({ success: true, data: updated });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // DELETE //
  async deleteCategory(req, res) {
    try {
      await Category.findByIdAndDelete(req.params.id);
      res.json({ success: true, message: "Category deleted" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  /// GET ALL //
  async getCategory(req, res) {
    try {
      const categories = await Category.aggregate([
        {
          $lookup: {
            from: "questions",
            let: { catId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $in: ["$$catId", "$categoryIds"],
                  },
                },
              },
            ],
            as: "relatedQuestions",
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            totalQuestions: { $size: "$relatedQuestions" },
          },
        },
        {
          $sort: { name: 1 },
        },
      ]);

      res.status(200).json({
        success: true,
        count: categories.length,
        data: categories,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to fetch categories",
        error: error.message,
      });
    }
  }
}

module.exports = new CategoryController();
