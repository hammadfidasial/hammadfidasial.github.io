function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeHexColor(value, fallback = '#1C1D20') {
  const str = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(str) ? str : fallback;
}

function sanitizeAssetUrl(url) {
  const str = String(url ?? '').trim();
  if (/^(\.\/|\/|https:\/\/)/.test(str)) return str;
  return '';
}

/**
 * Shared project visual renderer for Selected Projects (Home) and Work Page.
 * Uses real project screenshots when `project.previewImage` is defined,
 * falling back to bespoke HTML/SVG UI mockups for private/in-progress items.
 * @param {string} type
 * @param {{ previewImage?: string, title?: string }} [project]
 */
export function renderProjectMockup(type, project = {}) {
  const safePreview = project?.previewImage ? sanitizeAssetUrl(project.previewImage) : '';
  if (safePreview) {
    const isContain = project?.previewFit === 'contain';
    const fitClass = isContain ? 'object-contain' : 'object-cover object-top';
    const bgStyle = isContain && project?.frameBg ? `background-color: ${sanitizeHexColor(project.frameBg)};` : '';
    return `
      <img
        src="${escapeAttr(safePreview)}"
        alt="${escapeAttr(project.title || 'Project')} preview"
        loading="lazy"
        decoding="async"
        style="${bgStyle}"
        class="w-full h-full ${fitClass} transition-transform duration-500"
      />
    `;
  }

  switch (type) {
    case 'kps':
      return `
        <div class="w-full h-full bg-[#1C2029] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-[#059669]"></span>
              <span class="text-[11px] font-medium tracking-wide text-white/90">KPS School Portal · Admin</span>
            </div>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">Supabase Live</span>
          </div>
          <div class="grid grid-cols-3 gap-2 my-2.5">
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-white/45 uppercase">Students</p>
              <p class="mt-0.5 text-sm sm:text-base font-medium tabular-nums">1,240</p>
            </div>
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-white/45 uppercase">Attendance</p>
              <p class="mt-0.5 text-sm sm:text-base font-medium text-emerald-300 tabular-nums">96.4%</p>
            </div>
            <div class="rounded-lg bg-[#059669]/20 border border-[#059669]/40 p-2.5">
              <p class="text-[9px] text-white/60 uppercase">Approvals</p>
              <p class="mt-0.5 text-sm sm:text-base font-medium tabular-nums">Principal</p>
            </div>
          </div>
          <div class="space-y-1.5 text-[10px]">
            <div class="flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5">
              <span class="text-white/80">Grade 10-A · Morning Attendance</span>
              <span class="text-emerald-300">Marked</span>
            </div>
            <div class="flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5">
              <span class="text-white/80">Exam Results · Parent Portal</span>
              <span class="text-[#6EE7B7]">Published</span>
            </div>
          </div>
        </div>
      `;

    case 'counslo':
      return `
        <div class="w-full h-full bg-[#F5F6FA] p-4 sm:p-5 flex flex-col justify-between text-[#1C1D20]">
          <div class="flex items-center justify-between border-b border-black/10 pb-2.5">
            <span class="text-[11px] font-semibold tracking-tight">Counslo · Admissions</span>
            <div class="flex gap-1.5 text-[9px] text-[#1C1D20]/60">
              <span class="px-2 py-0.5 rounded-full bg-black/5">UK</span>
              <span class="px-2 py-0.5 rounded-full bg-black/5">AUS</span>
              <span class="px-2 py-0.5 rounded-full bg-[#059669] text-white">Fall 2026</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5 my-2.5">
            <div class="rounded-lg bg-white border border-black/10 p-2.5 shadow-xs">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-medium">Manchester</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700">98% Fit</span>
              </div>
              <p class="mt-1 text-[9px] text-black/55">MSc Data Science · Sep Intake</p>
              <div class="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                <div class="h-full w-4/5 bg-[#059669] rounded-full"></div>
              </div>
            </div>
            <div class="rounded-lg bg-white border border-black/10 p-2.5 shadow-xs">
              <div class="flex items-center justify-between">
                <span class="text-[10px] font-medium">Monash Univ.</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded bg-[#059669]/12 text-[#059669]">Offer Ready</span>
              </div>
              <p class="mt-1 text-[9px] text-black/55">B.S. Software · Melbourne</p>
              <div class="mt-2 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                <div class="h-full w-11/12 bg-emerald-500 rounded-full"></div>
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between rounded-md bg-[#1C1D20] text-white px-3 py-1.5 text-[10px]">
            <span>Shared Staff Workspace · 14 Docs Ready</span>
            <span class="text-[#6EE7B7]">Track →</span>
          </div>
        </div>
      `;

    case 'superior':
      return `
        <div class="w-full h-full bg-[#171921] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span class="text-[11px] font-medium text-white/90">Superior College · Campus OS</span>
            <span class="text-[9px] px-2 py-0.5 rounded bg-white/10 text-white/75">Multi-Role</span>
          </div>
          <div class="grid grid-cols-3 gap-2 my-2.5">
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-white/45">Classes</p>
              <p class="mt-0.5 text-sm font-medium">38</p>
            </div>
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-white/45">Attendance</p>
              <p class="mt-0.5 text-sm font-medium">94.8%</p>
            </div>
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-white/45">Fee Records</p>
              <p class="mt-0.5 text-sm font-medium text-[#6EE7B7]">Synced</p>
            </div>
          </div>
          <div class="rounded-lg bg-white/5 border border-white/10 p-2.5 space-y-1.5 text-[10px]">
            <div class="flex justify-between">
              <span class="text-white/75">Midterm Exam Results</span>
              <span class="text-emerald-300">Published</span>
            </div>
            <div class="flex justify-between">
              <span class="text-white/75">Student &amp; Faculty Portals</span>
              <span class="text-white/50">Active</span>
            </div>
          </div>
        </div>
      `;

    case 'job-automation':
      return `
        <div class="w-full h-full bg-[#14171F] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span class="text-[11px] font-medium">Zero-Cost Job CRM v3.4</span>
            <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[9px] font-medium">$0 / month</span>
          </div>
          <div class="flex items-center justify-between gap-2 my-3">
            <div class="flex-1 rounded-lg bg-white/5 border border-white/10 p-2 text-center">
              <p class="text-[9px] text-white/45">Drafts Lock</p>
              <p class="text-[10px] font-medium mt-0.5">Gmail Safe</p>
            </div>
            <span class="text-white/35 text-xs">→</span>
            <div class="flex-1 rounded-lg bg-[#059669]/25 border border-[#059669]/60 p-2 text-center">
              <p class="text-[9px] text-[#A7F3D0]">AI Kit</p>
              <p class="text-[10px] font-medium mt-0.5">Gemini API</p>
            </div>
            <span class="text-white/35 text-xs">→</span>
            <div class="flex-1 rounded-lg bg-white/5 border border-white/10 p-2 text-center">
              <p class="text-[9px] text-white/45">Sync</p>
              <p class="text-[10px] font-medium mt-0.5">Hourly CRM</p>
            </div>
          </div>
          <div class="rounded-md bg-white/5 border border-white/10 px-3 py-2 flex items-center justify-between text-[10px]">
            <span class="text-white/80 truncate">Expired Link Scanner + Apply Kit</span>
            <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">94% Match</span>
          </div>
        </div>
      `;

    case 'autofill-ext':
      return `
        <div class="w-full h-full bg-[#161922] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full bg-rose-400/80"></span>
              <span class="w-2 h-2 rounded-full bg-amber-300/80"></span>
              <span class="w-2 h-2 rounded-full bg-emerald-400/80"></span>
              <span class="ml-2 text-[10px] text-white/55">workday · greenhouse · lever</span>
            </div>
            <span class="text-[9px] px-2 py-0.5 rounded bg-[#059669]/25 text-[#A7F3D0]">MV3 v5</span>
          </div>
          <div class="grid grid-cols-12 gap-2.5 my-2 flex-1">
            <div class="col-span-7 rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col justify-between text-[9px]">
              <div>
                <p class="text-white/45">Shadow DOM / iframe</p>
                <div class="mt-1 px-2 py-1 rounded bg-[#059669]/20 border border-[#059669]/50 text-white/90">Hammad Hussain</div>
              </div>
              <div>
                <p class="text-white/45">Drive Profile Sync</p>
                <div class="mt-1 px-2 py-1 rounded bg-white/8 text-white/75">Human-in-Loop Pause</div>
              </div>
            </div>
            <div class="col-span-5 rounded-lg bg-[#1F2433] border border-white/15 p-2.5 flex flex-col justify-between">
              <div>
                <p class="text-[9px] text-[#6EE7B7] font-medium">Gemini ATS</p>
                <p class="text-[9px] text-white/55 mt-1">6 ATS platforms</p>
              </div>
              <div class="rounded bg-[#059669] py-1.5 text-center text-[9px] font-medium">
                Auto-Fill 100%
              </div>
            </div>
          </div>
        </div>
      `;

    case 'koolabs':
      return `
        <div class="w-full h-full bg-[#131722] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-[11px] font-medium text-white/90">HCCDA-AI KooLabs Side Panel</span>
            <span class="px-2 py-0.5 rounded bg-[#059669]/30 text-[#A7F3D0] text-[9px]">EN / Roman Urdu</span>
          </div>
          <div class="grid grid-cols-12 gap-2.5 my-2 flex-1">
            <div class="col-span-7 rounded-lg bg-white/5 border border-white/10 p-2.5 flex flex-col justify-between text-[9px]">
              <p class="text-white/45">Live Tab Capture · Step 03</p>
              <div class="rounded bg-black/50 border border-white/10 p-2 font-mono text-[9px] text-emerald-300">
                $ hcloud ModelArts deploy --ok
              </div>
              <span class="text-white/55">Copy CLI Command</span>
            </div>
            <div class="col-span-5 rounded-lg bg-[#1B2030] border border-white/15 p-2.5 flex flex-col justify-between text-[9px]">
              <div>
                <p class="text-white/50">Lab Timer</p>
                <p class="text-sm font-medium tabular-nums text-amber-300 mt-0.5">24:18</p>
              </div>
              <span class="px-2 py-1 rounded bg-white/10 text-center text-white/80">API Vault Safe</span>
            </div>
          </div>
        </div>
      `;

    case 'whatsapp-ai':
      return `
        <div class="w-full h-full bg-[#0B141A] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between bg-[#202C33] -mx-4 sm:-mx-5 -mt-4 sm:-mt-5 px-4 py-2.5 border-b border-white/10">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-[#059669] flex items-center justify-center text-[10px] font-semibold">AI</span>
              <div>
                <p class="text-[11px] font-medium leading-none">Personal Assistant</p>
                <p class="text-[9px] text-emerald-400 mt-0.5">n8n · Workspace Connected</p>
              </div>
            </div>
            <span class="text-[9px] text-white/45">PKT</span>
          </div>
          <div class="space-y-2 my-2 text-[10px]">
            <div class="ml-auto max-w-[82%] rounded-lg rounded-tr-none bg-[#005C4B] px-3 py-2 text-white/95">
              Schedule client demo tomorrow 4 PM &amp; summarize inbox
            </div>
            <div class="mr-auto max-w-[86%] rounded-lg rounded-tl-none bg-[#202C33] px-3 py-2 text-white/90">
              Calendar invite booked for 4:00 PM PKT &amp; 3 priority emails summarized.
              <span class="block text-[9px] text-sky-300 mt-1">✓✓ Gmail · Contacts · Calendar</span>
            </div>
          </div>
        </div>
      `;

    case 'instagram-ai':
      return `
        <div class="w-full h-full bg-[#181523] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
            <span class="text-[11px] font-medium">Instagram Sales &amp; OCR Bot</span>
            <span class="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-200 text-[9px]">Meta Graph API</span>
          </div>
          <div class="grid grid-cols-12 gap-2.5 my-2 items-center">
            <div class="col-span-6 rounded-lg bg-white/5 border border-white/10 p-2.5 text-[9px] space-y-1.5">
              <p class="text-white/50 uppercase">Receipt OCR</p>
              <div class="h-10 rounded bg-white/8 border border-dashed border-white/20 flex items-center justify-center text-emerald-300">
                PKR 4,500 · Verified ✓
              </div>
            </div>
            <div class="col-span-6 rounded-lg bg-[#059669]/20 border border-[#059669]/45 p-2.5 text-[9px] space-y-1">
              <p class="text-[#A7F3D0] font-medium">n8n Order Flow</p>
              <p class="text-white/80">DM Reply Sent</p>
              <p class="text-emerald-300">Order #814 Queued</p>
            </div>
          </div>
          <div class="rounded bg-white/5 px-3 py-1.5 text-[10px] text-white/75 flex justify-between">
            <span>24/7 Autonomous E-Commerce DM Support</span>
            <span class="text-emerald-300">Active</span>
          </div>
        </div>
      `;

    case 'agentic-fyp':
      return `
        <div class="w-full h-full bg-[#151822] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-[11px] font-medium">Agentic AI Project Manager</span>
            <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px]">BSCS FYP (A-)</span>
          </div>
          <div class="grid grid-cols-2 gap-2.5 my-2">
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5 text-[9px] space-y-1.5">
              <p class="text-white/45 uppercase">Capacity Agent</p>
              <div class="flex justify-between"><span>Ali</span><span class="text-emerald-300">72%</span></div>
              <div class="h-1.5 rounded bg-white/10"><div class="h-full w-3/4 bg-emerald-400 rounded"></div></div>
              <div class="flex justify-between"><span>Sara</span><span class="text-[#6EE7B7]">54%</span></div>
              <div class="h-1.5 rounded bg-white/10"><div class="h-full w-1/2 bg-[#059669] rounded"></div></div>
            </div>
            <div class="rounded-lg bg-[#1F2433] border border-white/15 p-2.5 text-[9px] flex flex-col justify-between">
              <div>
                <p class="text-[#A7F3D0] font-medium">AI Deadline Rec.</p>
                <p class="mt-1 text-white/75">Sprint 04 · 6 Days</p>
              </div>
              <span class="px-2 py-1 rounded bg-white/8 text-center text-white/80">Flutter · Firebase</span>
            </div>
          </div>
        </div>
      `;

    case 'kps-public':
      return `
        <div class="w-full h-full bg-[#F2F5FA] p-4 sm:p-5 flex flex-col justify-between text-[#1C1D20]">
          <div class="flex items-center justify-between border-b border-black/10 pb-2">
            <span class="text-[11px] font-semibold">Khatoon-e-Pakistan School</span>
            <span class="px-2 py-0.5 rounded bg-[#059669]/12 text-[#059669] text-[9px]">Cloudflare Edge</span>
          </div>
          <div class="rounded-lg bg-[#1C1D20] text-white p-3 my-2">
            <p class="text-[9px] uppercase tracking-widest text-white/50">Public Institutional Portal</p>
            <p class="text-xs font-medium mt-1">Academics · Staff Directory · Gallery</p>
          </div>
          <div class="grid grid-cols-3 gap-2 text-[9px]">
            <div class="rounded bg-white border border-black/10 p-2 text-center font-medium">Admissions</div>
            <div class="rounded bg-white border border-black/10 p-2 text-center font-medium">Notices</div>
            <div class="rounded bg-white border border-black/10 p-2 text-center font-medium">Faculty</div>
          </div>
        </div>
      `;

    case 'ai-showcase':
      return `
        <div class="w-full h-full bg-[#11131A] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-[11px] font-medium">AI Automation Showcase</span>
            <span class="px-2 py-0.5 rounded-full bg-[#059669]/25 text-[#A7F3D0] text-[9px]">Workers Edge</span>
          </div>
          <div class="grid grid-cols-2 gap-2.5 my-2.5">
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-[#6EE7B7]">Agent Demo 01</p>
              <p class="text-[10px] font-medium mt-1">RAG Knowledge Bot</p>
            </div>
            <div class="rounded-lg bg-white/5 border border-white/10 p-2.5">
              <p class="text-[9px] text-emerald-300">Agent Demo 02</p>
              <p class="text-[10px] font-medium mt-1">n8n Lead Router</p>
            </div>
          </div>
          <div class="rounded bg-white/5 px-3 py-1.5 text-[10px] text-white/70 flex justify-between">
            <span>Interactive Pipeline Previews</span>
            <span>Live →</span>
          </div>
        </div>
      `;

    case 'clinical-portfolio':
      return `
        <div class="w-full h-full bg-[#F4F6F8] p-4 sm:p-5 flex flex-col justify-between text-[#1C1D20]">
          <div class="flex items-center justify-between border-b border-black/10 pb-2">
            <span class="text-[11px] font-semibold">Dr. Ansha Khadim</span>
            <span class="text-[9px] px-2 py-0.5 rounded-full bg-teal-600/15 text-teal-800">Physiotherapy</span>
          </div>
          <div class="my-2">
            <p class="text-xs sm:text-sm font-medium tracking-tight">Evidence-based clinical care &amp; rehabilitation.</p>
            <p class="text-[9px] text-black/55 mt-1">Clinical Practice · Education · Research</p>
          </div>
          <div class="flex gap-2 text-[9px]">
            <span class="px-2.5 py-1 rounded-full bg-white border border-black/10">Responsive UI</span>
            <span class="px-2.5 py-1 rounded-full bg-white border border-black/10">Technical SEO</span>
          </div>
        </div>
      `;

    case 'client-suite':
      return `
        <div class="w-full h-full bg-[#1C1F27] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-[11px] font-medium">Recruiter-Focused Portfolios</span>
            <span class="px-2 py-0.5 rounded bg-amber-400/15 text-amber-200 text-[9px]">In Progress</span>
          </div>
          <div class="space-y-2 my-2 text-[10px]">
            <div class="flex justify-between rounded bg-white/5 px-2.5 py-1.5">
              <span>Dr. Haseeb Arshad</span>
              <span class="text-white/50">Physiotherapy</span>
            </div>
            <div class="flex justify-between rounded bg-white/5 px-2.5 py-1.5">
              <span>Dr. Samraiz Ramzan</span>
              <span class="text-white/50">Medicine</span>
            </div>
            <div class="flex justify-between rounded bg-white/5 px-2.5 py-1.5">
              <span>Ali Safdar</span>
              <span class="text-white/50">Mechanical Eng.</span>
            </div>
          </div>
        </div>
      `;

    case 'skills-suite':
    default:
      return `
        <div class="w-full h-full bg-[#14171F] p-4 sm:p-5 flex flex-col justify-between text-white">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <span class="text-[11px] font-medium">Open-Source AI Skills Suite</span>
            <span class="px-2 py-0.5 rounded bg-white/10 text-white/80 text-[9px]">MIT License</span>
          </div>
          <div class="grid grid-cols-2 gap-2 my-2 text-[9px]">
            <div class="rounded bg-white/5 border border-white/10 p-2">seo-content-writing</div>
            <div class="rounded bg-white/5 border border-white/10 p-2">claude-web-design-stack</div>
            <div class="rounded bg-white/5 border border-white/10 p-2">desktop-app-builder</div>
            <div class="rounded bg-[#059669]/25 border border-[#059669]/50 p-2">zero-cost-job-automation</div>
          </div>
          <div class="text-[9px] text-white/55 flex justify-between">
            <span>Claude Code &amp; Gemini Skills</span>
            <span class="text-[#6EE7B7]">github.com/hammadfidasial</span>
          </div>
        </div>
      `;
  }
}
