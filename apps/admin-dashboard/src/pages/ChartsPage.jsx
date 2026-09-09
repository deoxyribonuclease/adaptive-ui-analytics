import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, BarChart3, Palette } from "lucide-react";
import { fetchStats } from "../api/researchApi";

function getDPR() { return window.devicePixelRatio || 1; }

function setupCanvas(canvas, w, h) {
  const dpr = getDPR();
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width  = w + "px";
  canvas.style.height = h + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return ctx;
}

function isDark() {
  return document.documentElement.getAttribute("data-theme") !== "light";
}

function themeColors() {
  return isDark()
    ? { bg: "#1a1a1f", gridLine: "#2a2a35", text: "#e2e8f0", subText: "#94a3b8", card: "#26262b" }
    : { bg: "#f1f5f9", gridLine: "#e2e8f0", text: "#0f172a",  subText: "#64748b", card: "#ffffff" };
}

function drawModeComparison(canvas, statsData) {
  const W = 720, H = 380;
  const ctx = setupCanvas(canvas, W, H);
  const tc  = themeColors();

  ctx.fillStyle = tc.bg;
  ctx.fillRect(0, 0, W, H);

  const modes = statsData
    ? Object.values(statsData.modeComparison || {}).map(m => ({
        label: m.uiModeAtTime || "?",
        ux: parseFloat(m.avgUxScore) || 0,
        cl: parseFloat(m.avgCognitiveLoad) * 100 || 0,
      }))
    : [];

  if(modes.length === 0) {
    ctx.fillStyle = tc.text;
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Немає даних", W/2, H/2);
    return;
  }

  const padL = 58, padR = 20, padT = 50, padB = 80;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxY   = 110;

  ctx.strokeStyle = tc.gridLine;
  ctx.lineWidth   = 1;
  for (let v = 0; v <= 100; v += 20) {
    const y = padT + chartH - (v / maxY) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    ctx.fillStyle = tc.subText;
    ctx.font = "11px system-ui";
    ctx.textAlign = "right";
    ctx.fillText(v, padL - 6, y + 4);
  }

  const groupW  = chartW / modes.length;
  const barW    = groupW * 0.3;
  const gap     = groupW * 0.04;

  modes.forEach((m, i) => {
    const cx  = padL + i * groupW + groupW / 2;
    const x1  = cx - barW - gap;
    const x2  = cx + gap;

    const uxH = (m.ux / maxY) * chartH;
    const uxY = padT + chartH - uxH;
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(x1, uxY, barW, uxH);
    ctx.fillStyle = "#93c5fd";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(m.ux.toFixed(1), x1 + barW / 2, uxY - 5);

    const clH = (m.cl / maxY) * chartH;
    const clY = padT + chartH - clH;
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(x2, clY, barW, clH);
    ctx.fillStyle = "#fda4af";
    ctx.fillText(m.cl.toFixed(1) + "%", x2 + barW / 2, clY - 5);

    ctx.fillStyle = tc.text;
    ctx.font = "11px system-ui";
    ctx.fillText(m.label.toUpperCase(), cx, padT + chartH + 36);
  });

  const lx = padL;
  const ly = padT + chartH + 58;
  [["#1d4ed8","UX Score (бали)"], ["#e11d48","Когнітивне навантаження CL (%)"]].forEach(([c, lbl], i) => {
    ctx.fillStyle = c;
    ctx.fillRect(lx + i * 210, ly, 12, 12);
    ctx.fillStyle = tc.text;
    ctx.font = "10px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(lbl, lx + i * 210 + 16, ly + 10);
  });

  ctx.fillStyle = tc.text;
  ctx.font = "bold 13px system-ui";
  ctx.textAlign = "center";
  ctx.fillText("Порівняльна оцінка ефективності режимів", W / 2, 28);
}

function drawThemeComparison(canvas, statsData) {
  const W = 720, H = 360;
  const ctx = setupCanvas(canvas, W, H);
  const tc  = themeColors();
  ctx.fillStyle = tc.bg;
  ctx.fillRect(0, 0, W, H);

  if (!statsData?.themeComparison || statsData.themeComparison.length === 0) {
    ctx.fillStyle = tc.text;
    ctx.font = "14px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Немає даних", W/2, H/2);
    return;
  }

  const dark  = statsData.themeComparison.find(t => t.themeAtTime === "dark") || {};
  const light = statsData.themeComparison.find(t => t.themeAtTime === "light") || {};

  const darkUx = parseFloat(dark.avgUxScore) || 0;
  const lightUx = parseFloat(light.avgUxScore) || 0;
  const darkCl = (parseFloat(dark.avgCognitiveLoad) || 0) * 100;
  const lightCl = (parseFloat(light.avgCognitiveLoad) || 0) * 100;
  const darkHt = (parseFloat(dark.avgHesitationTime) || 0) / 100;
  const lightHt = (parseFloat(light.avgHesitationTime) || 0) / 100;
  const darkErr = (parseFloat(dark.avgErrorRate) || 0) * 100;
  const lightErr = (parseFloat(light.avgErrorRate) || 0) * 100;

  const METRICS = [
    { label: "Затримки HT (с×10)",    dark: darkHt,  light: lightHt  },
    { label: "Помилки ERR (×100)",   dark: darkErr, light: lightErr  },
    { label: "Навант. CL (×100)",    dark: darkCl,  light: lightCl   },
    { label: "UX Score",     dark: darkUx,  light: lightUx   },
  ];

  const padL = 50, padR = 20, padT = 46, padB = 80;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxY   = 100;

  for (let v = 0; v <= maxY; v += 20) {
    const y = padT + chartH - (v / maxY) * chartH;
    ctx.strokeStyle = tc.gridLine; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    ctx.fillStyle = tc.subText; ctx.font = "10px system-ui"; ctx.textAlign = "right";
    ctx.fillText(v, padL - 5, y + 4);
  }

  const groupW = chartW / METRICS.length;
  const barW   = groupW * 0.3;
  const gap    = groupW * 0.03;

  METRICS.forEach((m, i) => {
    const cx = padL + i * groupW + groupW / 2;
    const x1 = cx - barW - gap;
    const x2 = cx + gap;

    const dH = (Math.min(m.dark, maxY) / maxY) * chartH;
    const dY = padT + chartH - dH;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x1, dY, barW, dH);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "9px system-ui"; ctx.textAlign = "center";
    ctx.fillText(m.dark.toFixed(1), x1 + barW / 2, dY - 4);

    const lH = (Math.min(m.light, maxY) / maxY) * chartH;
    const lY = padT + chartH - lH;
    ctx.fillStyle = "#60a5fa";
    ctx.fillRect(x2, lY, barW, lH);
    ctx.fillStyle = "#bfdbfe";
    ctx.fillText(m.light.toFixed(1), x2 + barW / 2, lY - 4);

    if (m.light > 0) {
      const delta = ((m.dark - m.light) / m.light * 100).toFixed(1);
      const favorable = m.label === "UX Score" ? m.dark > m.light : m.dark < m.light;
      ctx.fillStyle = favorable ? "#22c55e" : "#f59e0b";
      ctx.font = "bold 9px system-ui";
      ctx.fillText((delta > 0 ? "+" : "") + delta + "%", cx, padT + chartH + 16);
    }

    ctx.fillStyle = tc.text; ctx.font = "10px system-ui";
    ctx.fillText(m.label, cx, padT + chartH + 30);
  });

  [["#1e293b","Dark Theme"], ["#60a5fa","Light Theme"]].forEach(([c, lbl], i) => {
    ctx.fillStyle = c;
    ctx.fillRect(padL + i * 200, padT + chartH + 52, 12, 12);
    ctx.fillStyle = tc.text; ctx.font = "10px system-ui"; ctx.textAlign = "left";
    ctx.fillText(lbl, padL + i * 200 + 16, padT + chartH + 62);
  });

  ctx.fillStyle = tc.text; ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
  ctx.fillText("Ергономічне порівняння темної та світлої тем", W / 2, 28);
}

const CHARTS = [
  { id: "c1", title: "Порівняння режимів (Live)", Icon: BarChart3, draw: (c, s) => drawModeComparison(c, s) },
  { id: "c3", title: "Темна vs Світла тема (Live)", Icon: Palette, draw: (c, s) => drawThemeComparison(c, s) },
];

export default function ChartsPage() {
  const navigate = useNavigate();
  const canvasRefs = [useRef(null), useRef(null)];
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats()
      .then(s => setStats(s))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (loading) return;
    CHARTS.forEach((ch, i) => {
      const canvas = canvasRefs[i].current;
      if (canvas) ch.draw(canvas, stats);
    });
  }, [loading, stats]);

  useEffect(() => {
    const obs = new MutationObserver(() => {
      CHARTS.forEach((ch, i) => {
        const canvas = canvasRefs[i].current;
        if (canvas) ch.draw(canvas, stats);
      });
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, [stats]);

  const downloadChart = (idx) => {
    const canvas = canvasRefs[idx].current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `chart_${idx + 1}_analytics.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="page fade-up">
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "var(--text)", marginBottom: 4 }}>
          Аналітика даних
        </div>
        <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
          Графіки генеруються на основі зібраних телеметричних даних з бази.
        </div>
      </div>

      {loading && <div className="spinner" style={{ margin: "40px auto" }} />}

      {!loading && (
        <div className="charts-grid">
          {CHARTS.map((ch, i) => (
            <div key={ch.id} className="card" style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ch.Icon size={16} style={{ color: "var(--accent)" }} />
                  <span style={{ fontWeight: 700, fontSize: 13 }}>{ch.title}</span>
                </div>
                <button
                  className="btn btn-ghost"
                  onClick={() => downloadChart(i)}
                  style={{ padding: "4px 10px", fontSize: 11 }}
                >
                  <Download size={13} /> PNG
                </button>
              </div>
              <canvas
                ref={canvasRefs[i]}
                style={{ width: "100%", height: "auto", borderRadius: 8, display: "block" }}
              />
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ marginTop: 20, padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "var(--text)" }}>
          Довідка по графіках
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, fontSize: 12, color: "var(--text-muted)" }}>
          <div><strong>Порівняння режимів:</strong> UX Score та Когнітивне навантаження — агреговані дані з БД по режимах.</div>
          <div><strong>Темна vs Світла тема:</strong> Ергономічне порівняння метрик ефективності взаємодії при різних колірних схемах.</div>
        </div>
      </div>
    </div>
  );
}
