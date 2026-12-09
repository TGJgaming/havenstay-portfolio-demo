/**
 * ============================================================================
 * HavenStay Suites STAYCATION - MINIMALIST CUSTOMER AVAILABILITY CONTROLLER
 * Features:
 * - Renders Two Side-by-Side Availability Calendars (Suite A & Suite B)
 * - Displays Available vs Unavailable dates only (No prices, no booking clutter)
 * - Syncs in real time with Supabase / Admin availability blocks
 * ============================================================================
 */

let customerCalYear = new Date().getFullYear();
let customerCalMonth = new Date().getMonth();

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

document.addEventListener("DOMContentLoaded", async () => {
  const now = new Date();
  customerCalYear = now.getFullYear();
  customerCalMonth = now.getMonth();

  if (window.havenStayDB) {
    await window.havenStayDB.init();
    renderCustomerCalendars();
    syncUnitCoverImages();

    window.havenStayDB.subscribe(() => {
      renderCustomerCalendars();
      syncUnitCoverImages();
    });
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }

  initFloatingMessengerDock();
});

function changeCustomerMonth(delta) {
  customerCalMonth += delta;
  if (customerCalMonth > 11) {
    customerCalMonth = 0;
    customerCalYear += 1;
  } else if (customerCalMonth < 0) {
    customerCalMonth = 11;
    customerCalYear -= 1;
  }
  renderCustomerCalendars();
}

function resetCustomerMonthToToday() {
  const now = new Date();
  customerCalYear = now.getFullYear();
  customerCalMonth = now.getMonth();
  renderCustomerCalendars();
}

function renderCustomerCalendars() {
  const monthLabel = document.getElementById("cal-month-label");
  if (monthLabel) {
    monthLabel.textContent = `${MONTH_NAMES[customerCalMonth]} ${customerCalYear}`;
  }

  renderSingleUnitCustomerCalendar("suite-a", "cal-grid-suite-a");
  renderSingleUnitCustomerCalendar("suite-b", "cal-grid-suite-b");
}

function renderSingleUnitCustomerCalendar(unitId, containerId) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  const firstDayOfMonth = new Date(customerCalYear, customerCalMonth, 1).getDay();
  const daysInMonth = new Date(customerCalYear, customerCalMonth + 1, 0).getDate();

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  let html = "";

  // Leading empty cells
  for (let i = 0; i < firstDayOfMonth; i++) {
    html += `<div class="h-11 sm:h-16 rounded-sm bg-[#f4f4f2]/70 border border-transparent"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${customerCalYear}-${String(customerCalMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const isPast = dateStr < todayStr;
    const isToday = dateStr === todayStr;

    const statusObj = window.havenStayDB
      ? window.havenStayDB.getDateStatus(unitId, dateStr)
      : { status: "available" };

    const isUnavailable = isPast || statusObj.status !== "available";

    if (isUnavailable) {
      html += `
        <div
          title="${dateStr} — Unavailable"
          class="h-11 sm:h-16 min-w-0 overflow-hidden rounded-sm bg-[#f4f4f2] border border-[#e2e2de] flex flex-col items-center justify-center select-none opacity-65">
          <span class="text-sm sm:text-base font-normal text-[#646b81] line-through leading-none">${day}</span>
          <span class="hidden sm:block lg:hidden xl:block max-w-full whitespace-nowrap text-[10px] xl:text-[8.5px] font-medium uppercase tracking-wider xl:tracking-normal text-[#646b81] mt-0.5">Unavailable</span>
        </div>
      `;
    } else {
      html += `
        <div
          title="${dateStr} — Available"
          class="h-11 sm:h-16 min-w-0 overflow-hidden rounded-sm bg-white border ${isToday ? "border-[#1f2b4d] ring-1 ring-[#1f2b4d]" : "border-[#1f2b4d]/25"} flex flex-col items-center justify-center select-none transition hover:border-[#f7941d] hover:bg-[#f4f4f2]/40">
          <span class="text-sm sm:text-base font-medium text-[#1f2b4d] leading-none">${day}</span>
          <span class="hidden sm:block lg:hidden xl:block max-w-full whitespace-nowrap text-[10px] xl:text-[8.5px] font-medium uppercase tracking-wider xl:tracking-normal text-[#c26a08] mt-0.5">Available</span>
        </div>
      `;
    }
  }

  grid.innerHTML = html;
}

function syncUnitCoverImages() {
  // Local responsive assets/img/* srcset images are declared directly in HTML.
}

/**
 * Ensures the floating Messenger / Book Now button stops floating when the user scrolls to the footer,
 * docking cleanly above the footer border instead of overlapping footer content.
 */
function initFloatingMessengerDock() {
  const btn = document.getElementById("floating-messenger-btn");
  const footer = document.querySelector("footer");
  if (!btn || !footer) return;

  let ticking = false;

  function updateDockPosition() {
    const footerRect = footer.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const baseBottom = window.innerWidth >= 640 ? 24 : 20;
    const overlap = windowHeight - footerRect.top;

    if (overlap > 0) {
      btn.style.bottom = `${baseBottom + overlap}px`;
    } else {
      btn.style.bottom = "";
    }
    ticking = false;
  }

  function onScrollOrResize() {
    if (!ticking) {
      window.requestAnimationFrame(updateDockPosition);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  updateDockPosition();
}
