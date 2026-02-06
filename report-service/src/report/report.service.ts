import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';

@Injectable()
export class ReportService {
  private readonly FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

  /**
   * สร้าง PDF ใบแสดงผลการศึกษา (Transcript)
   */
  async generateTranscript(studentId?: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // เรียกหน้า Transcript พร้อม studentId
    const url = studentId
      ? `${this.FRONTEND_URL}/report/demo?studentId=${studentId}`
      : `${this.FRONTEND_URL}/report/demo`;

    await page.goto(url, {
      waitUntil: 'networkidle0',
    });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="font-size: 9px; width: 100%; text-align: center; color: #666;">
          มหาวิทยาลัยเอไอพี - ใบแสดงผลการศึกษา
        </div>
      `,
      footerTemplate: `
        <div style="font-size: 9px; width: 100%; text-align: center; color: #666;">
          หน้า <span class="pageNumber"></span> จาก <span class="totalPages"></span>
        </div>
      `,
      margin: {
        top: '25mm',
        bottom: '20mm',
        left: '15mm',
        right: '15mm',
      },
      scale: 0.65,
    });

    await browser.close();
    return Buffer.from(pdf);
  }

  /**
   * สร้าง PDF ใบรับรองการเป็นนักศึกษา (Enrollment Certificate)
   */
  async generateEnrollmentCertificate(studentId?: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // ในอนาคตสามารถสร้างหน้าใหม่สำหรับ Enrollment Certificate
    const url = studentId
      ? `${this.FRONTEND_URL}/report/enrollment?studentId=${studentId}`
      : `${this.FRONTEND_URL}/report/enrollment`;

    await page.goto(url, {
      waitUntil: 'networkidle0',
    });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="font-size: 9px; width: 100%; text-align: center; color: #666;">
          มหาวิทยาลัยเอไอพี - ใบรับรองการเป็นนักศึกษา
        </div>
      `,
      footerTemplate: `
        <div style="font-size: 9px; width: 100%; text-align: center; color: #666;">
          หน้า <span class="pageNumber"></span> จาก <span class="totalPages"></span>
        </div>
      `,
      margin: {
        top: '25mm',
        bottom: '20mm',
        left: '15mm',
        right: '15mm',
      },
    });

    await browser.close();
    return Buffer.from(pdf);
  }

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

    // ซ่อนปุ่ม Export + ลบ background gradient ของ .page เพื่อให้ PDF ขาวสะอาด
    await page.evaluate(() => {
      const btn = document.getElementById('export-btn');
      if (btn) btn.style.display = 'none';

      // set bar widths (in case useEffect hasn't fired)
      document.querySelectorAll<HTMLElement>('[data-bar-w]').forEach((el) => {
        el.style.width = `${el.dataset.barW}%`;
      });
    });

    // รอ charts + animations
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // ดึง scrollHeight ของ .sheet เพื่อคำนวณจำนวนหน้า
    const bodyHeight = await page.evaluate(() => document.body.scrollHeight);

    const pdf = await page.pdf({
      width: '1160px',
      height: `${bodyHeight + 80}px`,   // ให้พอดี 1 หน้า
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="font-size:8px;width:100%;text-align:center;color:#999;padding-top:4px;">
          มหาวิทยาลัยเอไอพี – รายงานสรุปภาพรวมสถาบัน
        </div>
      `,
      footerTemplate: `
        <div style="font-size:8px;width:100%;text-align:center;color:#999;padding-bottom:4px;">
          สร้างเมื่อ ${new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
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
}
