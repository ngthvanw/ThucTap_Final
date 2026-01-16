import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

export default function ExamSchedule() {
  const sessions = useMemo(
    () => [
      { key: "morning", label: "Sáng" },
      { key: "afternoon", label: "Chiều" },
      { key: "evening", label: "Tối" },
    ],
    []
  );

  const [examData, setExamData] = useState([]);
  const [weekStart, setWeekStart] = useState(new Date());

  // ----------------------
  // FUNCTION GET WEEK (7 ngày)
  // ----------------------
  function getWeek(startDate) {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      return {
        label: ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"][i],
        date: date.toISOString().slice(0, 10),
      };
    });
  }

  const weekDates = getWeek(weekStart);

  // ----------------------
  // LOAD EXAM THEO TUẦN (theo lớp của user)
  // ----------------------
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return; // chưa login thì thôi

    const tuNgay = weekDates[0].date;
    const denNgay = weekDates[6].date;

    axios
      .get("/api/exams/my", {
        params: { tuNgay, denNgay },
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setExamData(res.data))
      .catch((err) => console.error("Lỗi load lịch thi:", err));
  }, [weekStart]); // đổi tuần thì load lại

  // ----------------------
  // LỌC EXAM THEO NGÀY + CA
  // ----------------------
  const getExamsByCell = (date, session) =>
    examData.filter((e) => {
      const examDate = e.thoiGianKiemTra.slice(0, 10);
      const hour = new Date(e.thoiGianKiemTra).getHours();

      let sessionKey = "morning";
      if (hour >= 12 && hour < 18) sessionKey = "afternoon";
      else if (hour >= 18) sessionKey = "evening";

      return examDate === date && sessionKey === session;
    });

  const changeWeek = (days) => {
    const newDate = new Date(weekStart);
    newDate.setDate(newDate.getDate() + days);
    setWeekStart(newDate);
  };

  return (
    <>
      <style>{`
        .exam-wrapper { padding: 40px; min-height: 100vh; background: linear-gradient(135deg, #eaf1ff, #f7faff); font-family: "Inter"; }
        .exam-wrapper h2 { text-align: center; font-size: 34px; font-weight: 800; color: #21335b; margin-bottom: 25px; }
        .exam-controls { display: flex; gap: 14px; margin-bottom: 22px; justify-content: center; }
        .exam-controls button { background: #203a8f; color: #fff; padding: 11px 20px; border-radius: 10px; font-size: 15px; font-weight: 600; border: none; cursor: pointer; }
        .exam-table { width: 100%; border-collapse: separate; border-spacing: 0; background: #fff; border-radius: 14px; overflow: hidden; }
        .exam-card { background: #fff9c9; border: 1px solid #f2d36a; border-radius: 12px; padding: 10px; margin-bottom: 8px; font-size: 13px; }
        th, td { border: 1px solid #e6e6e6; padding: 10px; vertical-align: top; }
        th { background: #203a8f; color: #fff; font-weight: 700; text-align: center; }
        .session-col { background: #fffacd; font-weight: 700; text-align: center; width: 90px; }
      `}</style>

      <div className="exam-wrapper">
        <h2>Lịch Thi</h2>

        <div className="exam-controls">
          <button onClick={() => setWeekStart(new Date())}>Tuần này</button>
          <button onClick={() => changeWeek(-7)}>Trở về</button>
          <button onClick={() => changeWeek(7)}>Tiếp</button>
        </div>

        <table className="exam-table">
          <thead>
            <tr>
              <th>Ca</th>
              {weekDates.map((d, i) => (
                <th key={i}>
                  {d.label}
                  <br />
                  {new Date(d.date).toLocaleDateString("vi-VN")}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sessions.map((s, i) => (
              <tr key={i}>
                <td className="session-col">{s.label}</td>

                {weekDates.map((day, j) => {
                  const exams = getExamsByCell(day.date, s.key);
                  return (
                    <td key={j}>
                      {exams.map((ex, k) => (
                        <div key={k} className="exam-card">
                          <b>{ex.courseId?.tenMonHoc}</b>
                          <br />
                          LHP: {ex.courseId?.maLopHocPhan}
                          <br />
                          Lớp: {ex.courseId?.maLopChinh}
                          <br />
                          Phòng: {ex.phong}
                          <br />
                          Hình thức: {ex.hinhThucKiemTra}
                          <br />
                          Giờ:{" "}
                          {new Date(ex.thoiGianKiemTra).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
