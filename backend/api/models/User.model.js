import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "student"],
      default: "student",
    },

    // ✅ LỚP CHÍNH
    className: {
      type: String,
      required: true, // ví dụ: CTK43A
    },
  },
  { timestamps: true }
);

// =======================
// HASH PASSWORD TRƯỚC KHI LƯU
// =======================
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// =======================
// SO SÁNH PASSWORD KHI LOGIN
// =======================
userSchema.methods.comparePassword = async function (inputPassword) {
  return await bcrypt.compare(inputPassword, this.password);
};

export default mongoose.model("User", userSchema);
