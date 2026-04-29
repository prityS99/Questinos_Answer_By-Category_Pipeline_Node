const Joi = require("joi");

// USER //
const UserValidation = Joi.object({
  name: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

// UPDATE PROFILE IMG //
const UpdateProfileValidation = Joi.object({
  name: Joi.string().min(3).max(50).optional(),
  timezone: Joi.string().optional(),
});

// CATEGORY //
const CategoryValidation = Joi.object({
  categoryId: Joi.string().hex().length(24).required(),
});

// Q - A //
const AnswerValidation = Joi.object({
  questionId: Joi.string().hex().length(24).required(),
  selectedOption: Joi.string().required(),
});

// SEARCH //
const SearchValidation = Joi.object({
  query: Joi.string().min(2).required(),
});

((module.exports = { UserValidation }),
  { UpdateProfileValidation },
  { CategoryValidation },
  { AnswerValidation },
  { SearchValidation });
