import mongoose from "mongoose";

const ScheduleSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },

    startTiet: {
      type: Number,
      required: true,
    },

    endTiet: {
      type: Number,
      required: true,
    },

    phongHoc: {
      type: String,
      required: true,
    },

    // ✅ LỚP CHÍNH
    className: {
      type: String,
      required: true, // ví dụ: CTK43A
    },
  },
  { timestamps: true }
);

export default mongoose.model("Schedule", ScheduleSchema);
