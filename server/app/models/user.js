const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    profileImage: {
      url: String,
      profileImageId: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", UserSchema);
