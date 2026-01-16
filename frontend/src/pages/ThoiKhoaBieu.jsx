import React, { useState, useEffect, useMemo } from "react";
import dayjs from "dayjs";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* Format ngày dd/mm/yyyy */
const formatDate = (d) => {
  return (
    ("0" + d.getDate()).slice(-2) +
    "/" +
    ("0" + (d.getMonth() + 1)).slice(-2) +
    "/" +
    d.getFullYear()
  );
};

function matchDynamicEvent(events, dateObj, tiet) {
  const day = dayjs(dateObj).format("YYYY-MM-DD");
  return events.filter(
    (ev) => ev.date === day && tiet >= ev.startTiet && tiet <= ev.endTiet
  );
}

const ThoiKhoaBieu = () => {
  const navigate = useNavigate();

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  }, []);

  const token =
    localStorage.getItem("token") ||
    user?.accessToken ||
    user?.token ||
    "";

  const role = user?.role || localStorage.getItem("role") || "student";

  // ✅ admin sẽ nhập lớp muốn xem
  const [adminClass, setAdminClass] = useState("");

  const [weekOffset, setWeekOffset] = useState(0);
  const [dynamicEvents, setDynamicEvents] = useState([]);

  const getMonday = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(today.setDate(diff + weekOffset * 7));
  };

  const monday = getMonday();

  const days = [...Array(7)].map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  // Load lịch từ API
  useEffect(() => {
    const weekStart = dayjs(monday).format("YYYY-MM-DD");
    const weekEnd = dayjs(monday).add(6, "day").format("YYYY-MM-DD");

    if (!token) {
      setDynamicEvents([]);
      return;
    }

    const params = { weekStart, weekEnd };

    // ✅ admin mới truyền maLopChinh
    if (role === "admin") {
      if (!adminClass.trim()) {
        // chưa chọn lớp -> không load
        setDynamicEvents([]);
        return;
      }
      params.maLopChinh = adminClass.trim();
    }

    axios
      .get("/api/my-timetable", {
        params,
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setDynamicEvents(res.data.schedules || []);
      })
      .catch((err) => console.error("Lỗi load lịch:", err));
  }, [weekOffset, role, adminClass, token]); // ✅ adminClass đổi thì load lại

  const renderTietCell = (dayObj, tiet) => {
    const items = matchDynamicEvent(dynamicEvents, dayObj, tiet);

    return (
      <td style={tdStyle}>
        {items.map((ev) => (
          <div
            key={`${ev._id}-${ev.date}-${ev.startTiet}-${ev.endTiet}`}
            style={{
              background: "#4a90e2",
              color: "white",
              padding: "6px",
              borderRadius: "6px",
              marginTop: "5px",
              fontSize: "13px",
              lineHeight: "18px",
            }}
          >
            {ev.courseName}
            <br />
            Tiết {ev.startTiet} - {ev.endTiet}
            <br />
            Phòng: {ev.phongHoc}
          </div>
        ))}
      </td>
    );
  };

  return (
    <div style={{ background: "white", padding: "20px" }}>
      {/* Nút điều hướng tuần */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", alignItems: "center" }}>
        <button style={buttonStyle} onClick={() => setWeekOffset(0)}>
          Hiện tại
        </button>

        <button style={buttonStyle} onClick={() => window.print()}>
          In lịch
        </button>

        <button style={buttonStyle} onClick={() => setWeekOffset(weekOffset - 1)}>
          Trở về
        </button>

        <button style={buttonStyle} onClick={() => setWeekOffset(weekOffset + 1)}>
          Tiếp
        </button>

        {/* ✅ Admin: nhập mã lớp để xem */}
        {role === "admin" && (
          <>
            <input
              value={adminClass}
              onChange={(e) => setAdminClass(e.target.value)}
              placeholder="Nhập mã lớp (VD: 22DKTPM1B)"
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                border: "1px solid #ccc",
                minWidth: "260px",
              }}
            />
          </>
        )}

        {/* ✅ Nút Quản lý */}
        <button
          style={{ ...buttonStyle, background: "#c0392b" }}
          onClick={() => navigate("/admin/quan-ly-lich-hoc")}
        >
          Quản lý
        </button>
      </div>

      <div style={{ fontSize: "18px", fontWeight: "bold", marginBottom: "15px" }}>
        Lịch học - Khoa CNTT
      </div>

      {role === "admin" && !adminClass.trim() && (
        <div style={{ marginBottom: "12px", color: "#c0392b", fontWeight: 600 }}>
          Admin: nhập mã lớp để xem thời khóa biểu (ví dụ 22DKTPM1B).
        </div>
      )}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Ca học</th>
            {days.map((d, idx) => (
              <th style={thStyle} key={idx}>
                {["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"][idx]}
                <br /> {formatDate(d)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          <tr>
            <td style={caStyle}>Sáng</td>
            {days.map((_, idx) => renderTietCell(days[idx], 1))}
          </tr>

          <tr>
            <td style={caStyle}>Chiều</td>
            {days.map((_, idx) => renderTietCell(days[idx], 7))}
          </tr>

          <tr>
            <td style={caStyle}>Tối</td>
            {days.map((_, idx) => renderTietCell(days[idx], 13))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

const buttonStyle = {
  background: "#0a2e73",
  color: "white",
  border: "none",
  padding: "10px 18px",
  borderRadius: "10px",
  fontSize: "14px",
  cursor: "pointer",
};

const thStyle = {
  background: "#0a2e73",
  color: "white",
  textAlign: "center",
  padding: "12px",
  border: "1px solid #ccc",
};

const tdStyle = {
  border: "1px solid #ccc",
  verticalAlign: "top",
  height: "130px",
  padding: "6px",
};

const caStyle = {
  background: "#fffacd",
  width: "70px",
  fontWeight: "bold",
  textAlign: "center",
  border: "1px solid #ccc",
};

export default ThoiKhoaBieu;
