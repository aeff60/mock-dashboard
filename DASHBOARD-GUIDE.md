# 🎓 คู่มือพัฒนา Dashboard Report — มหาวิทยาลัยเอไอพี

คู่มือนี้สอนขั้นตอนการเพิ่มหน้า **Dashboard Report** พร้อมปุ่ม **Export PDF** เข้าไปในโปรเจกต์ `mock-dashboard` ที่มีอยู่แล้ว

---

## 📁 โครงสร้างโปรเจกต์เดิม (ก่อนแก้)

```
mock-dashboard/
├── docker-compose.yml
├── report-web/          ← Next.js (แสดงหน้าเว็บ)
│   ├── package.json
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── report/
│   │       └── demo/        ← หน้า Transcript เดิมที่มีอยู่แล้ว
│   │           ├── page.tsx
│   │           └── page.module.css
│   └── data/
│       └── dashboard-mock.json   ← (ยังไม่มี)
│
└── report-service/      ← NestJS (สร้าง PDF ด้วย Puppeteer)
    ├── package.json
    └── src/
        ├── main.ts
        └── report/
            ├── report.controller.ts
            ├── report.service.ts
            └── report.module.ts
```

---

## สิ่งที่จะเพิ่ม / แก้ไข

| ไฟล์ | การเปลี่ยนแปลง |
|------|----------------|
| `report-web/package.json` | เพิ่ม dependencies: recharts, @ant-design/icons |
| `report-web/data/dashboard-mock.json` | **สร้างใหม่** — ข้อมูล mock ของมหาวิทยาลัย |
| `report-web/app/report/dashboard/page.tsx` | **สร้างใหม่** — หน้า Dashboard |
| `report-web/app/report/dashboard/page.module.css` | **สร้างใหม่** — สไตล์ Dashboard |
| `report-service/src/main.ts` | เพิ่ม `app.enableCors()` |
| `report-service/src/report/report.controller.ts` | เพิ่ม endpoint `GET /report/dashboard-pdf` |
| `report-service/src/report/report.service.ts` | เพิ่มเมธอด `generateDashboardPdf()` |

---

## ขั้นตอนที่ 1 — Clone โปรเจกต์

```bash
git clone <repository-url> mock-dashboard
cd mock-dashboard
```

---

## ขั้นตอนที่ 2 — ติดตั้ง Dependencies ฝั่ง Frontend

```bash
cd report-web
npm install recharts @ant-design/icons
```

> **หมายเหตุ:** ใช้ `recharts` สำหรับวาดกราฟ และ `@ant-design/icons` สำหรับไอคอน  
> ไม่จำเป็นต้องติดตั้ง `@refinedev/core`, `@refinedev/antd`, `antd` ถ้าไม่ได้ใช้ Refine data provider — ในโปรเจกต์นี้ใช้ mock JSON ตรง ๆ

---

## ขั้นตอนที่ 3 — สร้างไฟล์ Mock Data

สร้างไฟล์ `report-web/data/dashboard-mock.json`:

```json
{
  "university": {
    "nameTh": "มหาวิทยาลัยเอไอพี",
    "nameEn": "AIP University",
    "semester": "ภาคการศึกษาที่ 2/2568",
    "academicYear": "2568"
  },
  "summary": {
    "totalStudents": 12450,
    "totalFaculty": 820,
    "totalCourses": 1245,
    "avgGPA": 3.18,
    "studentGrowth": 5.2,
    "facultyGrowth": 2.1,
    "courseGrowth": 3.8,
    "gpaChange": 0.12
  },
  "enrollmentByYear": [
    { "year": "ชั้นปีที่ 1", "students": 3200, "male": 1680, "female": 1520 },
    { "year": "ชั้นปีที่ 2", "students": 3050, "male": 1590, "female": 1460 },
    { "year": "ชั้นปีที่ 3", "students": 2900, "male": 1500, "female": 1400 },
    { "year": "ชั้นปีที่ 4", "students": 2650, "male": 1380, "female": 1270 },
    { "year": "บัณฑิตศึกษา", "students": 650, "male": 320, "female": 330 }
  ],
  "facultyBreakdown": [
    { "name": "วิศวกรรมศาสตร์", "value": 3200, "percentage": 25.7 },
    { "name": "วิทยาศาสตร์", "value": 2100, "percentage": 16.9 },
    { "name": "บริหารธุรกิจ", "value": 2800, "percentage": 22.5 },
    { "name": "มนุษยศาสตร์", "value": 1500, "percentage": 12.0 },
    { "name": "เกษตรศาสตร์", "value": 1200, "percentage": 9.6 },
    { "name": "อื่นๆ", "value": 1650, "percentage": 13.3 }
  ],
  "monthlyRegistration": [
    { "month": "ม.ค.", "registered": 245, "dropped": 12 },
    { "month": "ก.พ.", "registered": 180, "dropped": 8 },
    { "month": "มี.ค.", "registered": 120, "dropped": 15 },
    { "month": "เม.ย.", "registered": 85, "dropped": 5 },
    { "month": "พ.ค.", "registered": 320, "dropped": 10 },
    { "month": "มิ.ย.", "registered": 2800, "dropped": 45 },
    { "month": "ก.ค.", "registered": 450, "dropped": 22 },
    { "month": "ส.ค.", "registered": 180, "dropped": 18 },
    { "month": "ก.ย.", "registered": 95, "dropped": 8 },
    { "month": "ต.ค.", "registered": 150, "dropped": 12 },
    { "month": "พ.ย.", "registered": 2500, "dropped": 38 },
    { "month": "ธ.ค.", "registered": 380, "dropped": 20 }
  ],
  "gpaDistribution": [
    { "range": "0.00–1.49", "count": 320 },
    { "range": "1.50–1.99", "count": 580 },
    { "range": "2.00–2.49", "count": 2100 },
    { "range": "2.50–2.99", "count": 3400 },
    { "range": "3.00–3.49", "count": 3650 },
    { "range": "3.50–4.00", "count": 2400 }
  ],
  "topCourses": [
    { "rank": 1, "code": "01418111", "name": "Introduction to Computer Science", "faculty": "วิศวกรรมศาสตร์", "enrolled": 680, "avgGrade": 3.42 },
    { "rank": 2, "code": "01999111", "name": "Knowledge of the Land", "faculty": "มนุษยศาสตร์", "enrolled": 620, "avgGrade": 3.55 },
    { "rank": 3, "code": "01355111", "name": "English for Communication", "faculty": "มนุษยศาสตร์", "enrolled": 590, "avgGrade": 3.21 },
    { "rank": 4, "code": "01175111", "name": "Badminton", "faculty": "วิทยาศาสตร์", "enrolled": 560, "avgGrade": 3.78 },
    { "rank": 5, "code": "01418112", "name": "Fundamental Programming Concepts", "faculty": "วิศวกรรมศาสตร์", "enrolled": 520, "avgGrade": 3.15 },
    { "rank": 6, "code": "01101101", "name": "Economics I", "faculty": "บริหารธุรกิจ", "enrolled": 510, "avgGrade": 2.98 },
    { "rank": 7, "code": "01403111", "name": "General Chemistry", "faculty": "วิทยาศาสตร์", "enrolled": 485, "avgGrade": 2.85 },
    { "rank": 8, "code": "01417111", "name": "Calculus I", "faculty": "วิทยาศาสตร์", "enrolled": 470, "avgGrade": 2.62 }
  ],
  "recentActivities": [
    { "id": "ACT-2568-1021", "student": "นายสมชาย ใจดี", "activity": "ลงทะเบียนเรียน", "detail": "6 วิชา / 18 หน่วยกิต", "status": "สำเร็จ", "date": "2026-02-06" },
    { "id": "ACT-2568-1020", "student": "น.ส.สมหญิง รักเรียน", "activity": "ยื่นคำร้องเพิ่มวิชา", "detail": "01418232 Algorithm Design", "status": "รออนุมัติ", "date": "2026-02-06" },
    { "id": "ACT-2568-1019", "student": "นายวิชัย สุขใจ", "activity": "ขอใบรับรอง", "detail": "ใบรับรองการเป็นนักศึกษา", "status": "สำเร็จ", "date": "2026-02-05" },
    { "id": "ACT-2568-1018", "student": "น.ส.นภา สวยงาม", "activity": "ลงทะเบียนเรียน", "detail": "7 วิชา / 21 หน่วยกิต", "status": "สำเร็จ", "date": "2026-02-05" },
    { "id": "ACT-2568-1017", "student": "นายประเสริฐ มั่นคง", "activity": "ยื่นถอนวิชา", "detail": "01403111 General Chemistry", "status": "รออนุมัติ", "date": "2026-02-05" },
    { "id": "ACT-2568-1016", "student": "น.ส.กมลชนก ดีใจ", "activity": "ขอ Transcript", "detail": "ฉบับภาษาอังกฤษ", "status": "กำลังดำเนินการ", "date": "2026-02-04" }
  ],
  "studentStatusBreakdown": [
    { "status": "กำลังศึกษา", "count": 10850, "percentage": 87.1 },
    { "status": "รักษาสถานภาพ", "count": 620, "percentage": 5.0 },
    { "status": "ลาพัก", "count": 480, "percentage": 3.9 },
    { "status": "รอรับปริญญา", "count": 500, "percentage": 4.0 }
  ]
}
```

### โครงสร้างข้อมูล

| Key | คำอธิบาย |
|-----|---------|
| `university` | ข้อมูลมหาวิทยาลัย (ชื่อ, ภาคการศึกษา) |
| `summary` | KPI 4 ตัวหลัก: นักศึกษา, บุคลากร, รายวิชา, GPAX |
| `enrollmentByYear` | จำนวนนักศึกษาแยกชั้นปี (ชาย/หญิง) — ใช้กับ BarChart |
| `facultyBreakdown` | สัดส่วนนักศึกษาตามคณะ — ใช้กับ PieChart |
| `monthlyRegistration` | แนวโน้มลงทะเบียน/ถอนรายวิชาทั้งปี — ใช้กับ AreaChart |
| `gpaDistribution` | การกระจายตัวของ GPA — ใช้กับ BarChart |
| `topCourses` | วิชาที่มีผู้ลงทะเบียนสูงสุด — ใช้กับ Table |
| `recentActivities` | กิจกรรมล่าสุดของนักศึกษา — ใช้กับ Table |
| `studentStatusBreakdown` | สถานภาพนักศึกษา — ใช้กับ Progress Bars |

---

## ขั้นตอนที่ 4 — สร้างหน้า Dashboard

สร้างไฟล์ `report-web/app/report/dashboard/page.tsx`:

```tsx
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
                label={({ name, payload }) =>
                  `${name} ${(payload as Record<string, unknown>)?.percentage ?? ""}%`
                }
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
              <Area type="monotone" dataKey="registered" name="ลงทะเบียน"
                stroke="#006633" fill="url(#gReg)" strokeWidth={2} />
              <Area type="monotone" dataKey="dropped" name="ถอนวิชา"
                stroke="#e8833a" fill="none" strokeWidth={2} strokeDasharray="5 3" />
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
                        <span className={styles.medal} data-rank={c.rank}>{c.rank}</span>
                      ) : (
                        c.rank
                      )}
                    </td>
                    <td className={styles.mono}>{c.code}</td>
                    <td>{c.name}</td>
                    <td><span className={styles.tag}>{c.faculty}</span></td>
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
                          a.status === "สำเร็จ" ? "ok"
                            : a.status === "รออนุมัติ" ? "wait"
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
              year: "numeric", month: "long", day: "numeric",
            })}
          </p>
        </footer>
      </div>
    </div>
  );
}
```

### จุดสำคัญที่ต้องเข้าใจ

#### ทำไมใช้ Fixed Width แทน ResponsiveContainer?

```tsx
// ❌ ห้ามใช้ — responsive ทำให้ PDF เละเพราะ Puppeteer ไม่รู้ขนาดจริง
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={data}>...</BarChart>
</ResponsiveContainer>

// ✅ ใช้ขนาดคงที่ — หน้าจอกับ PDF ออกมาเหมือนกันเป๊ะ
<BarChart width={520} height={260} data={data}>...</BarChart>
```

เหตุผล: `ResponsiveContainer` คำนวณขนาดจาก parent element ตอน mount ซึ่ง Puppeteer อาจได้ขนาดต่างจากหน้าจอจริง → กราฟยืด/หด/เละ

#### การคำนวณขนาดที่พอดี

```
Sheet width:           1080px
Sheet padding (L+R):    30px × 2 = 60px
Inner content width:   1020px

Row gap:                20px
Card ซ้าย:             560px  (chart 520px + padding 20px × 2)
Card ขวา:              440px  (chart 400px + padding 20px × 2)
รวม:                   560 + 440 + 20 = 1020px ✅ พอดี!
```

#### `export const dynamic = "force-dynamic"`

บรรทัดนี้บอก Next.js ไม่ให้ cache หน้านี้ เพื่อให้ Puppeteer เรียกทีไรได้ข้อมูลล่าสุดเสมอ

---

## ขั้นตอนที่ 5 — สร้าง CSS Module

สร้างไฟล์ `report-web/app/report/dashboard/page.module.css`:

```css
/* ================================================
   AIP University – Dashboard Report
   Fixed-width layout for pixel-perfect PDF export
   ================================================ */

/* ── Page wrapper ── */
.page {
  background: #f4f6f8;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  padding: 24px 0;
  font-family: "Sarabun", "Noto Sans Thai", "Segoe UI", Arial, sans-serif;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

/* ── Fixed-width sheet — the single source of truth ── */
.sheet {
  width: 1080px;
  min-width: 1080px;
  max-width: 1080px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.07);
  padding: 36px 30px 28px;
  color: #222;
}

/* ── Header ── */
.header {
  display: flex;
  align-items: center;
  gap: 16px;
}

.headerLogo { font-size: 3.2rem; line-height: 1; }
.headerText { flex: 1; }
.headerText h1 { margin: 0; font-size: 1.55rem; color: #006633; font-weight: 700; }
.headerText h2 { margin: 0; font-size: 1rem; color: #006633; font-weight: 400; }
.headerText p  { margin: 4px 0 0; font-size: 0.88rem; color: #666; }

.exportBtn {
  padding: 10px 22px;
  border: none;
  border-radius: 8px;
  background: #006633;
  color: #fff;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.exportBtn:hover { background: #005528; }

.divider {
  border: none;
  border-top: 2px solid #006633;
  margin: 18px 0 22px;
}

/* ── KPI row ── */
.kpiRow {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 22px;
}

.kpi {
  border-radius: 10px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-left: 4px solid transparent;
}

.kpiGreen  { background: #f0faf4; border-left-color: #006633; }
.kpiBlue   { background: #f0f5ff; border-left-color: #1677ff; }
.kpiPurple { background: #f9f0ff; border-left-color: #722ed1; }
.kpiGold   { background: #fffbe6; border-left-color: #d4a017; }

.kpiLabel { font-size: 0.78rem; color: #888; }
.kpiVal   { font-size: 1.65rem; font-weight: 700; color: #1a1a2e; line-height: 1.25; }
.kpiUp    { font-size: 0.76rem; color: #389e0d; font-weight: 600; }

/* ── Two-column rows (fixed widths) ── */
.row2col {
  display: flex;
  gap: 20px;
  margin-bottom: 18px;
}

.row2col > .card:first-child { width: 560px; min-width: 560px; box-sizing: border-box; }
.row2col > .card:last-child  { width: 440px; min-width: 440px; box-sizing: border-box; }

/* ── Card ── */
.card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 18px 20px;
  overflow: hidden;
}

.cardTitle { margin: 0 0 12px; font-size: 0.95rem; font-weight: 600; color: #006633; }
.mt20      { margin-top: 20px; }

/* ── Table ── */
.tbl { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
.tbl th {
  background: #f6f8f6; padding: 7px 8px; text-align: left;
  font-weight: 600; color: #555; border-bottom: 2px solid #e0e0e0; white-space: nowrap;
}
.tbl td { padding: 6px 8px; border-bottom: 1px solid #f0f0f0; color: #333; vertical-align: middle; }
.tbl tbody tr:nth-child(even) { background: #fafcfa; }

.center { text-align: center; }
.right  { text-align: right; font-variant-numeric: tabular-nums; }
.mono   { font-family: "Geist Mono", "Consolas", monospace; font-size: 0.78rem; color: #006633; }

/* medals */
.medal {
  display: inline-flex; align-items: center; justify-content: center;
  width: 22px; height: 22px; border-radius: 50%;
  font-size: 0.72rem; font-weight: 700; color: #fff;
}
.medal[data-rank="1"] { background: linear-gradient(135deg, #ffd700, #e6b800); }
.medal[data-rank="2"] { background: linear-gradient(135deg, #bbb, #999); }
.medal[data-rank="3"] { background: linear-gradient(135deg, #cd7f32, #a8611a); }

.tag {
  display: inline-block; padding: 1px 8px; border-radius: 10px;
  background: #e8f5ee; color: #006633; font-size: 0.74rem; font-weight: 500; white-space: nowrap;
}

/* status badge */
.badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 0.74rem; font-weight: 600; }
.badge[data-st="ok"]   { background: #e8f5ee; color: #006633; }
.badge[data-st="wait"] { background: #fff7e6; color: #d48806; }
.badge[data-st="proc"] { background: #e6f4ff; color: #1677ff; }

/* ── Status bars ── */
.statusList { display: flex; flex-direction: column; gap: 12px; }
.statusItem { display: flex; flex-direction: column; gap: 3px; }
.statusHead { display: flex; justify-content: space-between; font-size: 0.82rem; font-weight: 500; }
.statusPct  { font-weight: 700; }

.dot {
  display: inline-block; width: 9px; height: 9px;
  border-radius: 50%; margin-right: 6px; vertical-align: middle;
}
.dot[data-color="0"], .barFill[data-color="0"] { background: #006633; }
.dot[data-color="1"], .barFill[data-color="1"] { background: #1677ff; }
.dot[data-color="2"], .barFill[data-color="2"] { background: #faad14; }
.dot[data-color="3"], .barFill[data-color="3"] { background: #722ed1; }

.bar { width: 100%; height: 7px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
.barFill { height: 100%; border-radius: 4px; width: 0; transition: width 0.6s ease; }
.statusMeta { font-size: 0.74rem; color: #999; }

/* ── Footer ── */
.footer { margin-top: 18px; padding-top: 14px; border-top: 1px solid #e0e0e0; text-align: center; color: #999; font-size: 0.8rem; }
.footer p { margin: 0; }

/* ═══════════════════════════════
   Print / PDF — pixel-perfect
   ═══════════════════════════════ */
@media print {
  .page   { padding: 0; background: #fff; }
  .sheet  { box-shadow: none; border-radius: 0; padding: 20px 28px; }
  .exportBtn { display: none !important; }
  .card   { box-shadow: none; break-inside: avoid; page-break-inside: avoid; }
  .kpi    { break-inside: avoid; }
  .row2col { break-inside: avoid; page-break-inside: avoid; }
}
```

### จุดสำคัญ

| CSS | ทำไม |
|-----|------|
| `.sheet` ใช้ `width` + `min-width` + `max-width` เท่ากัน 1080px | ล็อกขนาดตายตัว ไม่ให้ยืดหด |
| `.row2col > .card` กำหนด `width` + `min-width` เป็น px | ไม่ใช้ `flex: 1` หรือ `fr` ที่จะเปลี่ยนขนาดตาม viewport |
| `print-color-adjust: exact` | บังคับให้ browser/Puppeteer พิมพ์สีพื้นหลังด้วย |
| `@media print` ซ่อน `.exportBtn` | ไม่ให้ปุ่ม Export โผล่ใน PDF |
| `break-inside: avoid` | ป้องกันการ์ดถูกตัดครึ่งข้ามหน้า PDF |

---

## ขั้นตอนที่ 6 — แก้ไข Backend (report-service)

### 6.1 เปิด CORS ใน `main.ts`

แก้ไขไฟล์ `report-service/src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();                          // ← เพิ่มบรรทัดนี้
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
```

> เพิ่ม `app.enableCors()` เพื่อให้ frontend (port 3000) เรียก API (port 3001) ได้

### 6.2 เพิ่ม Controller Endpoint

แก้ไขไฟล์ `report-service/src/report/report.controller.ts` — เพิ่ม method นี้ในคลาส `ReportController`:

```typescript
/**
 * ดาวน์โหลด Dashboard Report เป็น PDF
 * GET /report/dashboard-pdf
 */
@Get('dashboard-pdf')
async getDashboardPdf(@Res() res: Response) {
  const pdf = await this.reportService.generateDashboardPdf();

  const filename = `dashboard_report_${Date.now()}.pdf`;

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Content-Length': pdf.length,
    'Access-Control-Allow-Origin': '*',
  });

  res.end(pdf);
}
```

### 6.3 เพิ่ม Service Method

แก้ไขไฟล์ `report-service/src/report/report.service.ts` — เพิ่ม method นี้ในคลาส `ReportService`:

```typescript
/**
 * สร้าง PDF Dashboard Report
 * ใช้ viewport ขนาดเดียวกับ fixed-width .sheet (1080px + padding)
 * เพื่อให้ PDF ออกมาเหมือนหน้าจอเป๊ะ ไม่ยืด ไม่เละ
 */
async generateDashboardPdf(): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();

  // ตั้ง viewport ให้ตรงกับ .sheet (1080px) + page padding
  // ทำให้ Recharts render ด้วยขนาดคงที่ ไม่ reflow
  await page.setViewport({ width: 1160, height: 900, deviceScaleFactor: 2 });

  const url = `${this.FRONTEND_URL}/report/dashboard`;

  await page.goto(url, {
    waitUntil: 'networkidle0',
    timeout: 60000,
  });

  // ซ่อนปุ่ม Export + set bar widths
  await page.evaluate(() => {
    const btn = document.getElementById('export-btn');
    if (btn) btn.style.display = 'none';

    document.querySelectorAll<HTMLElement>('[data-bar-w]').forEach((el) => {
      el.style.width = `${el.dataset.barW}%`;
    });
  });

  // รอ charts + animations
  await new Promise((resolve) => setTimeout(resolve, 2500));

  // ดึง scrollHeight เพื่อให้ PDF พอดี content
  const bodyHeight = await page.evaluate(() => document.body.scrollHeight);

  const pdf = await page.pdf({
    width: '1160px',
    height: `${bodyHeight + 80}px`,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: `
      <div style="font-size:8px;width:100%;text-align:center;color:#999;padding-top:4px;">
        มหาวิทยาลัยเอไอพี – รายงานสรุปภาพรวมสถาบัน
      </div>
    `,
    footerTemplate: `
      <div style="font-size:8px;width:100%;text-align:center;color:#999;padding-bottom:4px;">
        สร้างเมื่อ ${new Date().toLocaleDateString('th-TH', {
          year: 'numeric', month: 'long', day: 'numeric',
        })}
        &nbsp;|&nbsp; หน้า <span class="pageNumber"></span>/<span class="totalPages"></span>
      </div>
    `,
    margin: {
      top: '16mm',
      bottom: '14mm',
      left: '0mm',
      right: '0mm',
    },
  });

  await browser.close();
  return Buffer.from(pdf);
}
```

### เทคนิคให้ PDF ออกมาเหมือนหน้าจอเป๊ะ

| เทคนิค | อธิบาย |
|--------|--------|
| `width: 1160` viewport | ตรงกับ `.sheet` 1080px + padding ข้างนอก → ไม่ reflow |
| `deviceScaleFactor: 2` | ได้ความคมชัดสูง (retina) |
| `width: '1160px'` ใน `page.pdf()` | ขนาด PDF ตรงกับ viewport → ไม่ scale |
| ไม่ใช้ `format: 'A4'` หรือ `scale` | หลีกเลี่ยงการย่อ/ขยายที่ทำให้เบลอ |
| `height: scrollHeight + 80` | ให้ PDF สูงพอดี content → ไม่มีหน้าว่างเกิน |
| `page.evaluate()` ซ่อนปุ่ม + set bar widths | จัดการ DOM ก่อน capture |
| `setTimeout 2500ms` | รอให้ Recharts วาดกราฟ + animation เสร็จ |

---

## ขั้นตอนที่ 7 — ทดสอบ

### รันแบบ Development

```bash
# Terminal 1 — Frontend
cd report-web
npm run dev
# → http://localhost:3000/report/dashboard

# Terminal 2 — Backend
cd report-service
npm run start:dev
# → http://localhost:3001
```

### รันแบบ Docker

```bash
docker compose up --build
# Frontend → http://localhost:3000/report/dashboard
# กดปุ่ม Export PDF → ดาวน์โหลดไฟล์ PDF
```

### ทดสอบ Export PDF ด้วย curl

```bash
curl -o dashboard.pdf http://localhost:3001/report/dashboard-pdf
```

---

## สรุปโครงสร้างไฟล์หลังแก้ไข

```
mock-dashboard/
├── docker-compose.yml
├── DASHBOARD-GUIDE.md          ← 📄 ไฟล์นี้
│
├── report-web/
│   ├── package.json            ← แก้ไข (เพิ่ม recharts, @ant-design/icons)
│   ├── data/
│   │   └── dashboard-mock.json ← ✨ สร้างใหม่
│   └── app/
│       └── report/
│           ├── demo/           ← (เดิม ไม่แก้)
│           └── dashboard/
│               ├── page.tsx        ← ✨ สร้างใหม่
│               └── page.module.css ← ✨ สร้างใหม่
│
└── report-service/
    └── src/
        ├── main.ts                     ← แก้ไข (เพิ่ม enableCors)
        └── report/
            ├── report.controller.ts    ← แก้ไข (เพิ่ม dashboard-pdf endpoint)
            └── report.service.ts       ← แก้ไข (เพิ่ม generateDashboardPdf method)
```
