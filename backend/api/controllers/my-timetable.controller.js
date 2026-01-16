import dayjs from "dayjs";
import User from "../models/User.model.js";
import Schedule from "../models/Schedule.model.js";

export const getMyTimetable = async (req, res) => {
  try {
    const { weekStart, weekEnd, maLopChinh } = req.query;

    if (!weekStart || !weekEnd) {
      return res.status(400).json({
        message: "Thiếu weekStart hoặc weekEnd",
      });
    }

    const user = await User.findById(req.user.id).select("role className");
    if (!user) {
      return res.status(404).json({ message: "User không tồn tại" });
    }

    // ✅ Student: lấy theo className của user
    // ✅ Admin: cho chọn lớp bằng query maLopChinh
    let classFilter = user.className;

    if (user.role === "admin") {
      // admin muốn xem theo lớp nào thì truyền maLopChinh
      classFilter = maLopChinh || null;
    }

    // Nếu admin không chọn lớp -> trả rỗng để tránh lộ dữ liệu lung tung
    if (user.role === "admin" && !classFilter) {
      return res.status(200).json({ schedules: [] });
    }

    const query = {
      date: {
        $gte: dayjs(weekStart).format("YYYY-MM-DD"),
        $lte: dayjs(weekEnd).format("YYYY-MM-DD"),
      },
      className: classFilter, // ✅ filter theo mã lớp
    };

    const schedules = await Schedule.find(query)
      .populate("course", "tenMonHoc maLopHocPhan maLopChinh phongHoc")
      .sort({ date: 1, startTiet: 1 });

    // Chuẩn hóa data cho frontend
    const result = schedules.map((s) => ({
      _id: s._id,
      date: s.date,
      startTiet: s.startTiet,
      endTiet: s.endTiet,
      phongHoc: s.phongHoc || s.course?.phongHoc,
      className: s.className,
      courseName: s.course?.tenMonHoc || "Không rõ",
      courseCode: s.course?.maLopHocPhan || "",
      maLopChinh: s.course?.maLopChinh || s.className,
    }));

    return res.status(200).json({ schedules: result });
  } catch (err) {
    console.error("getMyTimetable error:", err);
    return res.status(500).json({ message: "Lỗi server", error: err.message });
  }
};
