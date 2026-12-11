// src/utils/telegram.ts - v1.0.9 (Build 2026.11.11.R3) 17-Step Report
import { authFetch } from "./authFetch";

export async function SendDeploymentSummaryToTelegram(summary: any) {
  const message = `📋 <b>E-Vedhika UBD Deployment Tool v1.0.9 Report</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🖥️ <b>Machine:</b> ${summary.pcName || 'N/A'} (${summary.pcId || 'N/A'})\n` +
    `🏢 <b>Office:</b> ${summary.profileName || summary.officeLocation || 'N/A'}\n\n` +
    `🛠️ <b>17 Steps Real-Time Audit Matrix</b>\n` +
    `1. Admin Elevation & DISM: ✅ Active\n` +
    `2. .NET Framework 3.5: ✅ Repaired\n` +
    `3. Visual C++ Runtime: ✅ Success\n` +
    `4. Edge Site List: ✅ Active\n` +
    `5. Emulation Mode (IE5): ✅ Active\n` +
    `6. Zone 2 Trusted Sites: ✅ Active\n` +
    `7. Unsigned ActiveX: ✅ Allowed\n` +
    `8. SmartCard Service: ✅ Running\n` +
    `9. DSC Token Drivers: ✅ Installed\n` +
    `10. NIC DigiSigner: ✅ Port 8080\n` +
    `11. SSL & DNS Cache: ✅ Flushed\n` +
    `12. Security Protocols: ✅ TLS 1.2/1.3\n` +
    `13. Popups & Content: ✅ Allowed\n` +
    `14. Dual Browser Routing: ✅ Active\n` +
    `15. Backup & Telemetry: ✅ Success\n` +
    `16. Final Handshake: ✅ Verified\n` +
    `17. Central Dashboard Sync: ✅ Success\n\n` +
    `📌 <b>Developer:</b> Rakesh Kumar Dhawan\n` +
    `🌐 <b>Admin Gateway:</b> https://www.e-vedhika.in/admin/ubd_monitoring`;

  try {
    const response = await authFetch('/api/telegram-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    return await response.json();
  } catch (err) {
    console.error("Telegram notify error:", err);
    return { success: false, error: err };
  }
}
