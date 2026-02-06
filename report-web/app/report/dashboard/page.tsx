"use client";

import React from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import dashboardData from "@/data/dashboard-mock.json";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

/* ── Fixed dimensions for PDF-identical rendering ── */
const CHART_W = 520;
const CHART_H = 260;
const PIE_W = 400;
const PIE_H = 260;

const FACULTY_COLORS = ["#006633", "#009944", "#45b97c", "#f7c948", "#e8833a", "#8c8c8c"];

function fmt(n: number): string {
  return n.toLocaleString("th-TH");
}

export default function DashboardPage() {
  const {
    university,
    summary,
    enrollmentByYear,
    facultyBreakdown,
    monthlyRegistration,
    gpaDistribution,
    topCourses,
    recentActivities,
    studentStatusBreakdown,
  } = dashboardData;

  /* set dynamic bar widths after mount */
  React.useEffect(() => {
    document.querySelectorAll<HTMLDivElement>("[data-bar-w]").forEach((el) => {
      el.style.width = `${el.dataset.barW}%`;
    });
  }, []);

  const handleExportPDF = async () => {
    try {
      const res = await fetch("http://localhost:3001/report/dashboard-pdf");
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aip-dashboard-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("ไม่สามารถ Export PDF ได้ กรุณาตรวจสอบว่า report-service กำลังทำงานอยู่");
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.sheet}>
        {/* ─── Header ─── */}
        <header className={styles.header}>
          <div className={styles.headerLogo}>🎓</div>
          <div className={styles.headerText}>
            <h1>{university.nameTh}</h1>
            <h2>{university.nameEn}</h2>
            <p>รายงานสรุปภาพรวมสถาบัน &bull; {university.semester}</p>
          </div>
          <button className={styles.exportBtn} onClick={handleExportPDF} id="export-btn">
            📄 Export PDF
          </button>
        </header>

        <hr className={styles.divider} />

        {/* ─── KPI Cards ─── */}
        <section className={styles.kpiRow}>
          <div className={`${styles.kpi} ${styles.kpiGreen}`}>
            <span className={styles.kpiLabel}>นักศึกษาทั้งหมด</span>
            <span className={styles.kpiVal}>{fmt(summary.totalStudents)}</span>
            <span className={styles.kpiUp}>▲ {summary.studentGrowth}%</span>
          </div>
          <div className={`${styles.kpi} ${styles.kpiBlue}`}>
            <span className={styles.kpiLabel}>บุคลากร / อาจารย์</span>
            <span className={styles.kpiVal}>{fmt(summary.totalFaculty)}</span>
            <span className={styles.kpiUp}>▲ {summary.facultyGrowth}%</span>
          </div>
          <div className={`${styles.kpi} ${styles.kpiPurple}`}>
            <span className={styles.kpiLabel}>รายวิชาที่เปิดสอน</span>
            <span className={styles.kpiVal}>{fmt(summary.totalCourses)}</span>
            <span className={styles.kpiUp}>▲ {summary.courseGrowth}%</span>
          </div>
          <div className={`${styles.kpi} ${styles.kpiGold}`}>
            <span className={styles.kpiLabel}>เกรดเฉลี่ยรวม (GPAX)</span>
            <span className={styles.kpiVal}>{summary.avgGPA.toFixed(2)}</span>
            <span className={styles.kpiUp}>▲ {summary.gpaChange}</span>
          </div>
        </section>

        {/* ─── Row 1: Enrollment + Faculty Pie ─── */}
        <section className={styles.row2col}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>📊 จำนวนนักศึกษาแยกตามชั้นปี</h3>
            <BarChart width={CHART_W} height={CHART_H} data={enrollmentByYear} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="male" name="ชาย" fill="#006633" radius={[3, 3, 0, 0]} />
              <Bar dataKey="female" name="หญิง" fill="#45b97c" radius={[3, 3, 0, 0]} />
            </BarChart>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>🏛️ สัดส่วนนักศึกษาตามคณะ</h3>
            <PieChart width={PIE_W} height={PIE_H}>
              <Pie
                data={facultyBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                dataKey="value"
                nameKey="name"
                label={({ name, payload }) => `${name} ${(payload as Record<string, unknown>)?.percentage ?? ""}%`}
                labelLine={{ strokeWidth: 1 }}
                fontSize={10}
              >
                {facultyBreakdown.map((_e, i) => (
                  <Cell key={i} fill={FACULTY_COLORS[i % FACULTY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number | undefined) => [fmt(v ?? 0), "คน"]} />
            </PieChart>
          </div>
        </section>

        {/* ─── Row 2: Registration Trend + GPA Distribution ─── */}
        <section className={styles.row2col}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>📈 แนวโน้มการลงทะเบียน / ถอนรายวิชา</h3>
            <AreaChart width={CHART_W} height={CHART_H} data={monthlyRegistration}>
              <defs>
                <linearGradient id="gReg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#006633" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#006633" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="registered" name="ลงทะเบียน" stroke="#006633" fill="url(#gReg)" strokeWidth={2} />
              <Area type="monotone" dataKey="dropped" name="ถอนวิชา" stroke="#e8833a" fill="none" strokeWidth={2} strokeDasharray="5 3" />
            </AreaChart>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>📉 การกระจายตัวของเกรดเฉลี่ย (GPA)</h3>
            <BarChart width={PIE_W} height={CHART_H} data={gpaDistribution} barCategoryGap="15%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e8" />
              <XAxis dataKey="range" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" name="จำนวนนักศึกษา" fill="#009944" radius={[3, 3, 0, 0]} />
            </BarChart>
          </div>
        </section>

        {/* ─── Row 3: Top Courses + Status & Activities ─── */}
        <section className={styles.row2col}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>🏆 วิชาที่มีผู้ลงทะเบียนสูงสุด</h3>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>รหัสวิชา</th>
                  <th>ชื่อวิชา</th>
                  <th>คณะ</th>
                  <th>ผู้ลงทะเบียน</th>
                  <th>GPA เฉลี่ย</th>
                </tr>
              </thead>
              <tbody>
                {topCourses.map((c) => (
                  <tr key={c.rank}>
                    <td className={styles.center}>
                      {c.rank <= 3 ? (
                        <span className={styles.medal} data-rank={c.rank}>
                          {c.rank}
                        </span>
                      ) : (
                        c.rank
                      )}
                    </td>
                    <td className={styles.mono}>{c.code}</td>
                    <td>{c.name}</td>
                    <td>
                      <span className={styles.tag}>{c.faculty}</span>
                    </td>
                    <td className={styles.right}>{fmt(c.enrolled)}</td>
                    <td className={styles.right}>{c.avgGrade.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>👥 สถานภาพนักศึกษา</h3>
            <div className={styles.statusList}>
              {studentStatusBreakdown.map((s, i) => (
                <div key={s.status} className={styles.statusItem}>
                  <div className={styles.statusHead}>
                    <span>
                      <span className={styles.dot} data-color={i} />
                      {s.status}
                    </span>
                    <span className={styles.statusPct}>{s.percentage}%</span>
                  </div>
                  <div className={styles.bar}>
                    <div className={styles.barFill} data-color={i} data-bar-w={s.percentage} />
                  </div>
                  <span className={styles.statusMeta}>{fmt(s.count)} คน</span>
                </div>
              ))}
            </div>

            <h3 className={`${styles.cardTitle} ${styles.mt20}`}>📋 กิจกรรมล่าสุด</h3>
            <table className={styles.tbl}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>นักศึกษา</th>
                  <th>กิจกรรม</th>
                  <th>สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.map((a) => (
                  <tr key={a.id}>
                    <td className={styles.mono}>{a.id}</td>
                    <td>{a.student}</td>
                    <td>{a.activity}</td>
                    <td>
                      <span
                        className={styles.badge}
                        data-st={
                          a.status === "สำเร็จ"
                            ? "ok"
                            : a.status === "รออนุมัติ"
                              ? "wait"
                              : "proc"
                        }
                      >
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ─── Footer ─── */}
        <footer className={styles.footer}>
          <p>
            เอกสารนี้ออกโดยระบบสารสนเทศ {university.nameTh} &bull; วันที่{" "}
            {new Date().toLocaleDateString("th-TH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </footer>
      </div>
    </div>
  );
}
