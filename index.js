import { useState, useEffect, useCallback } from 'react';
import { PORTFOLIO, DCA_CONFIG } from '../lib/portfolio';
import { checkAlerts } from '../lib/utils';

const GROUP_COLOR = {
  'Core Growth': { bg: '#E6F1FB', text: '#185FA5', dot: '#378ADD' },
  Defensive:     { bg: '#EAF3DE', text: '#3B6D11', dot: '#1D9E75' },
  Satellite:     { bg: '#FAEEDA', text: '#854F0B', dot: '#EF9F27' },
  Momentum:      { bg: '#FBEAF0', text: '#993556', dot: '#D4537E' },
};

const fmt = (n, d = 2) => (n == null ? '—' : Number(n).toFixed(d));
const fmtUSD = (n) => (n == null ? '—' : '$' + Number(n).toFixed(2));

export default function Dashboard() {
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [lineToken, setLineToken] = useState('');
  const [alertLog, setAlertLog] = useState([]);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('portfolio');

  const loadPrices = useCallback(async () => {
    try {
      const res = await fetch('/api/prices');
      const data = await res.json();
      if (data.ok) {
        setPrices(data.prices);
        setLastUpdated(new Date());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 5 * 60 * 1000); // refresh 5 min
    return () => clearInterval(interval);
  }, [loadPrices]);

  const sendAlert = async (mode) => {
    setSending(true);
    try {
      const res = await fetch('/api/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lineToken, mode }),
      });
      const data = await res.json();
      const logEntry = {
        time: new Date().toLocaleTimeString('th-TH'),
        mode,
        ok: data.ok,
        msg: data.ok
          ? mode === 'test' ? 'ส่งทดสอบสำเร็จ ✓' : `ส่งแจ้งเตือน ${data.alertCount || 0} รายการ ✓`
          : `Error: ${data.error}`,
      };
      setAlertLog((prev) => [logEntry, ...prev].slice(0, 20));
    } catch (e) {
      setAlertLog((prev) => [{ time: new Date().toLocaleTimeString('th-TH'), mode, ok: false, msg: e.message }, ...prev]);
    } finally {
      setSending(false);
    }
  };

  const allAlerts = PORTFOLIO.flatMap((s) => checkAlerts(s, prices));
  const totalValue = PORTFOLIO.filter((s) => s.shares > 0).reduce((sum, s) => {
    const p = prices[s.ticker];
    return sum + (p ? p.price * s.shares : 0);
  }, 0);

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', color: '#e2e8f0', fontFamily: "'Inter', 'Noto Sans Thai', sans-serif" }}>
      {/* Header */}
      <div style={{ background: '#1a1f2e', borderBottom: '1px solid #2d3748', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#378ADD,#1D9E75)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📈</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.3px' }}>Portfolio Alert</div>
            <div style={{ fontSize: 12, color: '#718096' }}>US Stocks Watchlist · LINE Notify</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {allAlerts.length > 0 && (
            <span style={{ background: '#E24B4A', color: '#fff', borderRadius: 20, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>
              🔔 {allAlerts.length} สัญญาณ
            </span>
          )}
          <button onClick={loadPrices} style={btnStyle('#2d3748', '#e2e8f0')}>⟳ รีเฟรช</button>
          <span style={{ fontSize: 11, color: '#4a5568' }}>
            {lastUpdated ? lastUpdated.toLocaleTimeString('th-TH') : '—'}
          </span>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 16px' }}>
        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, marginBottom: 20 }}>
          <StatCard label="มูลค่าพอร์ต (ประมาณ)" value={totalValue > 0 ? `$${totalValue.toFixed(0)}` : 'ใส่จำนวนหุ้นก่อน'} sub="อัปเดต real-time" />
          <StatCard label="หุ้นในพอร์ต" value={PORTFOLIO.filter(s => s.shares > 0).length} sub={`จาก ${PORTFOLIO.length} ตัวทั้งหมด`} />
          <StatCard label="Watchlist" value={PORTFOLIO.filter(s => s.shares === 0).length} sub="รอโซน Entry" />
          <StatCard label="สัญญาณวันนี้" value={allAlerts.length} sub={allAlerts.length > 0 ? '⚠️ มีสัญญาณ!' : '✓ ปกติ'} color={allAlerts.length > 0 ? '#E24B4A' : '#1D9E75'} />
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, borderBottom: '1px solid #2d3748', paddingBottom: 0 }}>
          {[['portfolio','📊 พอร์ต'],['alerts','🔔 สัญญาณ'],['notify','📱 LINE แจ้งเตือน'],['setup','⚙️ วิธีติดตั้ง']].map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)} style={{
              padding: '8px 14px', fontSize: 13, fontWeight: activeTab===id ? 600 : 400,
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: activeTab===id ? '#378ADD' : '#718096',
              borderBottom: activeTab===id ? '2px solid #378ADD' : '2px solid transparent',
              marginBottom: -1,
            }}>{label}</button>
          ))}
        </div>

        {/* Tab: Portfolio */}
        {activeTab === 'portfolio' && (
          <div style={{ background: '#1a1f2e', borderRadius: 12, border: '1px solid #2d3748', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#141821' }}>
                  {['กลุ่ม','Ticker','หน้าที่','ราคา','เปลี่ยน','%เปลี่ยน','Entry Zone','Stop','TP','สถานะ'].map(h => (
                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#718096', fontWeight: 500, whiteSpace: 'nowrap', borderBottom: '1px solid #2d3748' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PORTFOLIO.map((s) => {
                  const p = prices[s.ticker];
                  const g = GROUP_COLOR[s.group] || GROUP_COLOR['Defensive'];
                  const stockAlerts = checkAlerts(s, prices);
                  const hasBuy = stockAlerts.some(a => a.type === 'BUY');
                  const hasStop = stockAlerts.some(a => a.type === 'STOP');
                  const hasTP = stockAlerts.some(a => a.type === 'TP');
                  return (
                    <tr key={s.ticker} style={{ borderBottom: '1px solid #2d3748', background: hasBuy ? 'rgba(29,158,117,0.06)' : hasStop ? 'rgba(226,75,74,0.06)' : 'transparent' }}>
                      <td style={{ padding: '9px 12px' }}>
                        <span style={{ background: g.bg, color: g.text, fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{s.group.replace(' ','​')}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontWeight: 700, color: '#e2e8f0' }}>{s.ticker}</td>
                      <td style={{ padding: '9px 12px', color: '#718096', fontSize: 12 }}>{s.role}</td>
                      <td style={{ padding: '9px 12px', fontWeight: 600 }}>{loading ? '...' : fmtUSD(p?.price)}</td>
                      <td style={{ padding: '9px 12px', color: p?.change >= 0 ? '#1D9E75' : '#E24B4A' }}>
                        {p ? (p.change >= 0 ? '+' : '') + fmt(p.change) : '—'}
                      </td>
                      <td style={{ padding: '9px 12px', color: p?.changePct >= 0 ? '#1D9E75' : '#E24B4A' }}>
                        {p ? (p.changePct >= 0 ? '+' : '') + fmt(p.changePct) + '%' : '—'}
                      </td>
                      <td style={{ padding: '9px 12px', color: '#718096', fontSize: 12 }}>
                        {s.entryMin ? `$${s.entryMin}–$${s.entryMax}` : '—'}
                      </td>
                      <td style={{ padding: '9px 12px', color: '#E24B4A', fontSize: 12 }}>
                        {s.stopLoss ? `$${s.stopLoss}` : '—'}
                      </td>
                      <td style={{ padding: '9px 12px', color: '#1D9E75', fontSize: 12 }}>
                        {s.takeProfit ? `$${s.takeProfit}` : '—'}
                      </td>
                      <td style={{ padding: '9px 12px' }}>
                        {hasBuy && <StatusBadge color="#1D9E75">🟢 Entry!</StatusBadge>}
                        {hasStop && <StatusBadge color="#E24B4A">🔴 Stop!</StatusBadge>}
                        {hasTP && <StatusBadge color="#EF9F27">🎯 TP!</StatusBadge>}
                        {s.dcaEnabled && <StatusBadge color="#378ADD">DCA</StatusBadge>}
                        {!hasBuy && !hasStop && !hasTP && !s.dcaEnabled && <span style={{ color: '#4a5568', fontSize: 12 }}>ปกติ</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab: Alerts */}
        {activeTab === 'alerts' && (
          <div>
            {allAlerts.length === 0 ? (
              <div style={{ background: '#1a1f2e', border: '1px solid #2d3748', borderRadius: 12, padding: 32, textAlign: 'center', color: '#718096' }}>
                ✓ ไม่มีสัญญาณในขณะนี้ · ราคาอยู่นอกโซน Entry/Stop/TP ทุกตัว
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {allAlerts.map((a, i) => (
                  <div key={i} style={{
                    background: a.type === 'BUY' ? 'rgba(29,158,117,0.12)' : a.type === 'STOP' ? 'rgba(226,75,74,0.12)' : 'rgba(239,159,39,0.12)',
                    border: `1px solid ${a.type === 'BUY' ? '#1D9E75' : a.type === 'STOP' ? '#E24B4A' : '#EF9F27'}`,
                    borderRadius: 10, padding: '12px 16px', fontSize: 14,
                  }}>{a.msg}</div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: LINE Notify */}
        {activeTab === 'notify' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#1a1f2e', border: '1px solid #2d3748', borderRadius: 12, padding: 20 }}>
              <div style={{ fontWeight: 600, marginBottom: 12 }}>🔑 LINE Notify Token</div>
              <input
                type="password"
                placeholder="วาง Token จาก notify-bot.line.me ที่นี่..."
                value={lineToken}
                onChange={(e) => setLineToken(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #2d3748', background: '#141821', color: '#e2e8f0', fontSize: 14, marginBottom: 12 }}
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => sendAlert('test')} disabled={!lineToken || sending} style={btnStyle('#2d3748','#e2e8f0', !lineToken || sending)}>
                  {sending ? '...' : '📱 ทดสอบ LINE'}
                </button>
                <button onClick={() => sendAlert('check')} disabled={!lineToken || sending} style={btnStyle('#185FA5','#fff', !lineToken || sending)}>
                  {sending ? '...' : '🔔 ส่งสัญญาณตอนนี้'}
                </button>
                <button onClick={() => sendAlert('dca')} disabled={!lineToken || sending} style={btnStyle('#0F6E56','#fff', !lineToken || sending)}>
                  {sending ? '...' : '📅 ส่งแจ้งเตือน DCA'}
                </button>
              </div>
            </div>

            {alertLog.length > 0 && (
              <div style={{ background: '#1a1f2e', border: '1px solid #2d3748', borderRadius: 12, padding: 16 }}>
                <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 13 }}>ประวัติการส่ง</div>
                {alertLog.map((l, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, fontSize: 12, padding: '5px 0', borderBottom: i < alertLog.length-1 ? '1px solid #2d3748' : 'none' }}>
                    <span style={{ color: '#4a5568' }}>{l.time}</span>
                    <span style={{ color: l.ok ? '#1D9E75' : '#E24B4A' }}>{l.msg}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Setup */}
        {activeTab === 'setup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { n: '1', title: 'รับ LINE Notify Token', body: 'ไปที่ notify-bot.line.me → เข้าสู่ระบบ → "Generate token" → ตั้งชื่อว่า "Portfolio Alert" → คัดลอก Token' },
              { n: '2', title: 'ดาวน์โหลดโค้ด', body: 'แตก ZIP แล้วเปิด folder portfolio-alert ใน VS Code หรือ Text Editor ใดก็ได้' },
              { n: '3', title: 'สร้างไฟล์ .env.local', body: 'สร้างไฟล์ชื่อ .env.local ในโฟลเดอร์หลัก แล้วใส่: LINE_NOTIFY_TOKEN=xxxxxx (วาง token ที่ได้)' },
              { n: '4', title: 'แก้ไขข้อมูลพอร์ต', body: 'เปิด lib/portfolio.js แล้วแก้ shares (จำนวนหุ้นที่ถือ), entryMin/Max, stopLoss, takeProfit ของแต่ละตัว' },
              { n: '5', title: 'Deploy บน Vercel (ฟรี)', body: '1. Push โค้ดขึ้น GitHub\n2. ไปที่ vercel.com → New Project → เลือก repo\n3. ใส่ Environment Variable: LINE_NOTIFY_TOKEN\n4. Deploy! ได้ URL เว็บส่วนตัวทันที' },
              { n: '6', title: 'ตั้ง Cron แจ้งเตือน DCA', body: 'ใน vercel.json เพิ่ม cron job ที่ตั้งค่าไว้แล้ว → ระบบจะส่ง LINE ทุกวันที่ 1 ของเดือนอัตโนมัติ' },
            ].map((s) => (
              <div key={s.n} style={{ background: '#1a1f2e', border: '1px solid #2d3748', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#378ADD', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{s.n}</div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: '#a0aec0', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{s.body}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: '#1a1f2e', border: '1px solid #2d3748', borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 11, color: '#718096', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: color || '#e2e8f0' }}>{value}</div>
      <div style={{ fontSize: 11, color: '#4a5568', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

function StatusBadge({ color, children }) {
  return (
    <span style={{ background: color + '22', color, fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600, marginRight: 4 }}>{children}</span>
  );
}

function btnStyle(bg, color, disabled) {
  return {
    padding: '8px 16px', fontSize: 13, fontWeight: 500, borderRadius: 8,
    border: '1px solid #2d3748', background: disabled ? '#1a1f2e' : bg,
    color: disabled ? '#4a5568' : color, cursor: disabled ? 'not-allowed' : 'pointer',
  };
}
