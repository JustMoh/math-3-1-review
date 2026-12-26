/* Clean inline SVG math diagrams shared by both the website and the printable PDF */
window.MATH_DIAGRAMS = {
  discontinuity: `
    <div class="svg-grid-3">
      <div class="svg-card">
        <svg viewBox="0 0 180 120" width="100%" height="105" aria-label="عدم اتصال لانهائي">
          <defs><marker id="arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#64748b"/></marker></defs>
          <line x1="15" y1="68" x2="165" y2="68" stroke="#64748b" stroke-width="1.3" marker-end="url(#arr)"/>
          <line x1="70" y1="112" x2="70" y2="10" stroke="#64748b" stroke-width="1.3" marker-end="url(#arr)"/>
          <line x1="100" y1="12" x2="100" y2="112" stroke="#e11d48" stroke-width="1.2" stroke-dasharray="4 3"/>
          <path d="M18 76 Q88 78 94 110" fill="none" stroke="#0f766e" stroke-width="2.3"/>
          <path d="M106 14 Q112 60 162 62" fill="none" stroke="#0f766e" stroke-width="2.3"/>
          <text x="100" y="82" text-anchor="middle" font-size="11" fill="#e11d48" font-weight="700">c</text>
        </svg>
        <div class="svg-cap">عدم اتصال <strong>لانهائي</strong><br><span>تتزايد/تتناقص بلا حدود</span></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 180 120" width="100%" height="105" aria-label="عدم اتصال قفزي">
          <line x1="15" y1="68" x2="165" y2="68" stroke="#64748b" stroke-width="1.3"/>
          <line x1="70" y1="112" x2="70" y2="10" stroke="#64748b" stroke-width="1.3"/>
          <line x1="25" y1="98" x2="100" y2="82" stroke="#0f766e" stroke-width="2.4"/>
          <circle cx="100" cy="82" r="4" fill="#0f766e"/>
          <line x1="100" y1="45" x2="160" y2="18" stroke="#0f766e" stroke-width="2.4"/>
          <circle cx="100" cy="45" r="4" fill="#fff" stroke="#0f766e" stroke-width="2.2"/>
          <line x1="100" y1="45" x2="100" y2="82" stroke="#d97706" stroke-width="1.2" stroke-dasharray="3 3"/>
          <text x="108" y="79" font-size="11" fill="#d97706" font-weight="700">c</text>
        </svg>
        <div class="svg-cap">عدم اتصال <strong>قفزي</strong><br><span>النهايتان موجودتان ومختلفتان</span></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 180 120" width="100%" height="105" aria-label="عدم اتصال قابل للإزالة">
          <line x1="15" y1="78" x2="165" y2="78" stroke="#64748b" stroke-width="1.3"/>
          <line x1="60" y1="112" x2="60" y2="10" stroke="#64748b" stroke-width="1.3"/>
          <line x1="25" y1="98" x2="155" y2="20" stroke="#0f766e" stroke-width="2.4"/>
          <circle cx="105" cy="50" r="5" fill="#fff" stroke="#e11d48" stroke-width="2.4"/>
          <text x="105" y="92" text-anchor="middle" font-size="11" fill="#e11d48" font-weight="700">c</text>
        </svg>
        <div class="svg-cap">عدم اتصال <strong>قابل للإزالة</strong><br><span>النهاية موجودة (فجوة ○)</span></div>
      </div>
    </div>
  `,

  monotonic: `
    <div class="svg-single">
      <svg viewBox="0 0 360 135" width="100%" height="125" aria-label="فترات التزايد والثبات والتناقص">
        <line x1="20" y1="108" x2="340" y2="108" stroke="#64748b" stroke-width="1.3"/>
        <line x1="220" y1="122" x2="220" y2="12" stroke="#64748b" stroke-width="1.3"/>
        <path d="M55 112 L120 42" stroke="#059669" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M120 42 L220 42" stroke="#2563eb" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M220 42 L295 112" stroke="#e11d48" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="120" cy="42" r="3.5" fill="#0f172a"/>
        <circle cx="220" cy="42" r="3.5" fill="#0f172a"/>
        <line x1="120" y1="42" x2="120" y2="108" stroke="#94a3b8" stroke-dasharray="3 3"/>
        <text x="120" y="122" text-anchor="middle" font-size="11" fill="#334155">-5</text>
        <text x="220" y="122" text-anchor="middle" font-size="11" fill="#334155">0</text>
        <text x="64" y="65" font-size="12" fill="#059669" font-weight="700">متزايدة ↗</text>
        <text x="170" y="30" text-anchor="middle" font-size="12" fill="#2563eb" font-weight="700">ثابتة →</text>
        <text x="268" y="65" font-size="12" fill="#e11d48" font-weight="700">متناقصة ↘</text>
        <text x="342" y="102" font-size="10" fill="#64748b">x</text>
        <text x="228" y="20" font-size="10" fill="#64748b">y</text>
      </svg>
      <div class="svg-cap">تقرأ المنحنيات دائماً <strong>من اليسار إلى اليمين</strong>: متزايدة في <span dir="ltr">(-∞, -5)</span>، ثابتة في <span dir="ltr">(-5, 0)</span>، متناقصة في <span dir="ltr">(0, ∞)</span></div>
    </div>
  `,

  shifts_p50: `
    <div class="svg-grid-3">
      <div class="svg-card">
        <svg viewBox="0 0 160 120" width="100%" height="105" aria-label="g(x) = |x| + 4">
          <line x1="15" y1="95" x2="145" y2="95" stroke="#94a3b8" stroke-width="1"/>
          <line x1="80" y1="112" x2="80" y2="10" stroke="#94a3b8" stroke-width="1"/>
          <path d="M35 50 L80 95 L125 50" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 3"/>
          <path d="M35 12 L80 57 L125 12" fill="none" stroke="#0f766e" stroke-width="2.6"/>
          <line x1="80" y1="92" x2="80" y2="61" stroke="#d97706" stroke-width="1.8"/>
          <polygon points="80,58 76,65 84,65" fill="#d97706"/>
          <text x="80" y="110" text-anchor="middle" font-size="10" fill="#0f172a" font-weight="700" dir="ltr">g(x)=|x|+4</text>
        </svg>
        <div class="svg-cap">4 وحدات <strong>إلى أعلى</strong></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 160 120" width="100%" height="105" aria-label="g(x) = |x + 3|">
          <line x1="15" y1="88" x2="145" y2="88" stroke="#94a3b8" stroke-width="1"/>
          <line x1="90" y1="112" x2="90" y2="10" stroke="#94a3b8" stroke-width="1"/>
          <path d="M52 50 L90 88 L128 50" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 3"/>
          <path d="M22 50 L60 88 L98 50" fill="none" stroke="#2563eb" stroke-width="2.6"/>
          <line x1="87" y1="78" x2="64" y2="78" stroke="#d97706" stroke-width="1.8"/>
          <polygon points="60,78 67,74 67,82" fill="#d97706"/>
          <text x="80" y="110" text-anchor="middle" font-size="10" fill="#0f172a" font-weight="700" dir="ltr">g(x)=|x+3|</text>
        </svg>
        <div class="svg-cap">3 وحدات <strong>إلى اليسار</strong></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 160 120" width="100%" height="105" aria-label="g(x) = |x - 2| - 1">
          <line x1="15" y1="76" x2="145" y2="76" stroke="#94a3b8" stroke-width="1"/>
          <line x1="65" y1="112" x2="65" y2="10" stroke="#94a3b8" stroke-width="1"/>
          <path d="M25 36 L65 76 L105 36" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 3"/>
          <path d="M45 46 L87 88 L129 46" fill="none" stroke="#e11d48" stroke-width="2.6"/>
          <circle cx="87" cy="88" r="3" fill="#e11d48"/>
          <text x="80" y="110" text-anchor="middle" font-size="10" fill="#0f172a" font-weight="700" dir="ltr">g(x)=|x-2|-1</text>
        </svg>
        <div class="svg-cap">وحدتين <strong>يمين</strong> ووحدة <strong>أسفل</strong></div>
      </div>
    </div>
  `,

  exp_growth_decay: `
    <div class="svg-grid-2">
      <div class="svg-card">
        <svg viewBox="0 0 190 120" width="100%" height="105" aria-label="دالة النمو الأسي">
          <line x1="15" y1="90" x2="175" y2="90" stroke="#64748b" stroke-width="1.2"/>
          <line x1="85" y1="110" x2="85" y2="10" stroke="#64748b" stroke-width="1.2"/>
          <path d="M18 86 Q72 84 85 72 T148 14" fill="none" stroke="#059669" stroke-width="2.8"/>
          <circle cx="85" cy="72" r="3.5" fill="#0f172a"/>
          <text x="95" y="76" font-size="10" fill="#0f172a" dir="ltr">(0,1)</text>
          <text x="48" y="34" font-size="11" fill="#059669" font-weight="700" dir="ltr">b &gt; 1</text>
        </svg>
        <div class="svg-cap"><strong>نمو أسي</strong> (متزايدة): المجال R، المدى R⁺</div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 190 120" width="100%" height="105" aria-label="دالة الاضمحلال الأسي">
          <line x1="15" y1="90" x2="175" y2="90" stroke="#64748b" stroke-width="1.2"/>
          <line x1="105" y1="110" x2="105" y2="10" stroke="#64748b" stroke-width="1.2"/>
          <path d="M42 14 Q92 60 105 72 T174 86" fill="none" stroke="#e11d48" stroke-width="2.8"/>
          <circle cx="105" cy="72" r="3.5" fill="#0f172a"/>
          <text x="112" y="69" font-size="10" fill="#0f172a" dir="ltr">(0,1)</text>
          <text x="135" y="34" font-size="11" fill="#e11d48" font-weight="700" dir="ltr">0 &lt; b &lt; 1</text>
        </svg>
        <div class="svg-cap"><strong>اضمحلال أسي</strong> (متناقصة): خط التقارب y=0</div>
      </div>
    </div>
  `,

  astc: `
    <div class="svg-single">
      <svg viewBox="0 0 240 165" width="220" height="145" aria-label="إشارات الدوال المثلثية في الأرباع ASTC">
        <rect x="20" y="10" width="200" height="140" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>
        <line x1="120" y1="14" x2="120" y2="146" stroke="#334155" stroke-width="1.6"/>
        <line x1="24" y1="80" x2="216" y2="80" stroke="#334155" stroke-width="1.6"/>
        <text x="170" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#059669">A</text>
        <text x="170" y="61" text-anchor="middle" font-size="10" fill="#334155">الربع 1: الكل موجب</text>
        <text x="70" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#2563eb">S</text>
        <text x="70" y="61" text-anchor="middle" font-size="10" fill="#334155">الربع 2: sin, csc</text>
        <text x="70" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#d97706">T</text>
        <text x="70" y="131" text-anchor="middle" font-size="10" fill="#334155">الربع 3: tan, cot</text>
        <text x="170" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#7c3aed">C</text>
        <text x="170" y="131" text-anchor="middle" font-size="10" fill="#334155">الربع 4: cos, sec</text>
      </svg>
      <div class="svg-cap">قاعدة الأرباع لتحديد إشارة الدوال المثلثية (ص137): <strong>All Students Take Calculus</strong></div>
    </div>
  `,

  conics: `
    <div class="svg-grid-3">
      <div class="svg-card">
        <svg viewBox="0 0 170 120" width="100%" height="105" aria-label="القطع المكافئ">
          <line x1="15" y1="65" x2="155" y2="65" stroke="#cbd5e1" stroke-width="1"/>
          <line x1="85" y1="112" x2="85" y2="10" stroke="#cbd5e1" stroke-width="1"/>
          <line x1="40" y1="15" x2="40" y2="110" stroke="#e11d48" stroke-width="1.6" stroke-dasharray="4 3"/>
          <path d="M135 20 Q15 65 135 110" fill="none" stroke="#0f766e" stroke-width="2.5"/>
          <circle cx="75" cy="65" r="3.5" fill="#0f172a"/>
          <circle cx="108" cy="65" r="3.5" fill="#2563eb"/>
          <text x="69" y="55" font-size="9.5" fill="#0f172a" font-weight="700">V</text>
          <text x="108" y="55" text-anchor="middle" font-size="9.5" fill="#2563eb" font-weight="700">F</text>
          <text x="34" y="25" text-anchor="end" font-size="9" fill="#e11d48">دليل</text>
        </svg>
        <div class="svg-cap"><strong>القطع المكافئ</strong><br><span>الرأس بين البؤرة والدليل</span></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 170 120" width="100%" height="105" aria-label="القطع الناقص">
          <line x1="12" y1="60" x2="158" y2="60" stroke="#cbd5e1" stroke-width="1"/>
          <line x1="85" y1="112" x2="85" y2="8" stroke="#cbd5e1" stroke-width="1"/>
          <ellipse cx="85" cy="60" rx="58" ry="34" fill="rgba(37,99,235,0.06)" stroke="#2563eb" stroke-width="2.5"/>
          <circle cx="85" cy="60" r="3" fill="#0f172a"/>
          <circle cx="42" cy="60" r="3.2" fill="#e11d48"/>
          <circle cx="128" cy="60" r="3.2" fill="#e11d48"/>
          <line x1="85" y1="60" x2="143" y2="60" stroke="#059669" stroke-width="1.3" stroke-dasharray="3 2"/>
          <text x="115" y="54" font-size="9" fill="#059669" font-weight="700">a</text>
          <text x="42" y="75" text-anchor="middle" font-size="9" fill="#e11d48">F₁</text>
          <text x="128" y="75" text-anchor="middle" font-size="9" fill="#e11d48">F₂</text>
        </svg>
        <div class="svg-cap"><strong>القطع الناقص</strong><br><span dir="ltr">0 &lt; e &lt; 1</span></div>
      </div>
      <div class="svg-card">
        <svg viewBox="0 0 170 120" width="100%" height="105" aria-label="القطع الزائد">
          <line x1="12" y1="60" x2="158" y2="60" stroke="#cbd5e1" stroke-width="1"/>
          <line x1="85" y1="112" x2="85" y2="8" stroke="#cbd5e1" stroke-width="1"/>
          <line x1="25" y1="100" x2="145" y2="20" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
          <line x1="25" y1="20" x2="145" y2="100" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>
          <path d="M35 28 Q78 60 35 92" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
          <path d="M135 28 Q92 60 135 92" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
          <line x1="56" y1="60" x2="114" y2="60" stroke="#e11d48" stroke-width="2"/>
          <circle cx="56" cy="60" r="3" fill="#0f172a"/>
          <circle cx="114" cy="60" r="3" fill="#0f172a"/>
          <text x="85" y="54" text-anchor="middle" font-size="8.5" fill="#e11d48" font-weight="700">المحور القاطع</text>
        </svg>
        <div class="svg-cap"><strong>القطع الزائد</strong><br><span dir="ltr">e &gt; 1</span></div>
      </div>
    </div>
  `
};
