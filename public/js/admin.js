/**
 * ============================================================================
 * HavenStay Suites STAYCATION - MINIMALIST ADMIN CONTROLLER
 * Features:
 * 1. Side-by-Side Unit Availability Calendars (Suite A Left, Suite B Right)
 *    - Prominent Large Month Display & Attached Individually Changeable Unit Month Headers
 *    - 1-Click Multi-Date Selection to Mark Unavailable (Block) or Available (Unblock)
 *    - Recursive Booking Tracking: clicking any booked date reveals full guest/booking inspector
 * 2. Auto-Fill Staycation Authorization Letter & Template Messages Generator:
 *    - Text size increased by +3.5pt, dates raised vertically by 3px
 *    - Automatic image generation by default with direct Save Image button + Download PDF option
 *    - Template Messages: Reservation Fee Message & Admin Approval Message with instant copy buttons
 * 3. Parking Authorization Letter Email Template Generator:
 *    - Supports T16 Basement Parking, Open Parking, and Building Parking email templates
 *    - Dedicated Copy to Clipboard buttons for Email Subject & Email Body (no calendar changes)
 * 4. Admin Login Security Gate & Dynamic Email/Password Manager
 * ============================================================================
 */

let activeAdminTab = "calendar";
let adminCalYear = new Date().getFullYear();
let adminCalMonth = new Date().getMonth();

const ADMIN_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Individual calendar view state per unit (attached & independently changeable)
const adminUnitCal = {
  "suite-a": { year: new Date().getFullYear(), month: new Date().getMonth() },
  "suite-b": { year: new Date().getFullYear(), month: new Date().getMonth() }
};

// Multi-Date Selection State per Unit for Block/Unblock
const adminDateSelection = {
  "suite-a": { mode: null, dates: new Set() },
  "suite-b": { mode: null, dates: new Set() }
};

// Holds last generated letter files for easy-access downloads
let lastGeneratedAuthLetter = null;

document.addEventListener("DOMContentLoaded", async () => {
  const now = new Date();
  adminCalYear = now.getFullYear();
  adminCalMonth = now.getMonth();
  adminUnitCal["suite-a"] = { year: adminCalYear, month: adminCalMonth };
  adminUnitCal["suite-b"] = { year: adminCalYear, month: adminCalMonth };

  const getSavedEmail = () =>
    localStorage.getItem("havenstay_local_admin_email") ||
    (window.havenStayDB && window.havenStayDB.state?.settings?.admin_email) ||
    "demo@havenstay.com";

  const loginEmailEl = document.getElementById("login-admin-email");
  if (loginEmailEl) {
    loginEmailEl.value = getSavedEmail();
  }

  await window.havenStayDB.init();

  if (loginEmailEl && (!loginEmailEl.value || loginEmailEl.value === "demo@havenstay.com")) {
    loginEmailEl.value = getSavedEmail();
  }

  initAuthLetterDefaults();
  initParkingAuthDefaults();

  const isAuthed = await window.havenStayDB.verifyAdminSession();
  if (isAuthed) {
    unlockAdminDashboard();
  } else {
    lockAdminDashboard();
  }

  window.havenStayDB.subscribe(() => {
    if (!document.getElementById("admin-protected-shell").classList.contains("hidden")) {
      renderAdminMultiCalendars();
    }
    if (window.havenStayDB.mode === "supabase-cloud") {
      const txt = document.getElementById("admin-sync-text");
      if (txt) txt.textContent = "Supabase Cloud Realtime Connected";
    }
  });

  if (window.lucide) window.lucide.createIcons();
});

// ============================================================================
// 1. ADMIN AUTHENTICATION & SECURITY
// ============================================================================
function unlockAdminDashboard() {
  document.getElementById("admin-auth-gate").classList.add("hidden");
  document.getElementById("admin-protected-shell").classList.remove("hidden");

  const currentAdminEmail =
    localStorage.getItem("havenstay_local_admin_email") ||
    window.havenStayDB.state?.settings?.admin_email ||
    "demo@havenstay.com";

  const secEmailEl = document.getElementById("sec-login-email");
  if (secEmailEl) secEmailEl.value = currentAdminEmail;

  if (window.havenStayDB.mode === "supabase-cloud") {
    const txt = document.getElementById("admin-sync-text");
    if (txt) txt.textContent = "Supabase Cloud Realtime Connected";
  }

  renderAdminMultiCalendars();
  if (window.lucide) window.lucide.createIcons();
}

function lockAdminDashboard() {
  document.getElementById("admin-protected-shell").classList.add("hidden");
  document.getElementById("admin-auth-gate").classList.remove("hidden");
}

async function handleAdminLogin(event) {
  event.preventDefault();
  const emailInput = document.getElementById("login-admin-email");
  const email = (emailInput ? emailInput.value : "").trim();
  const passInput = document.getElementById("login-admin-password") || document.getElementById("login-admin-pass");
  const pass = passInput ? passInput.value : "";

  const btn = document.getElementById("login-submit-btn");
  const errEl = document.getElementById("login-error-box") || document.getElementById("login-error-msg");
  if (errEl) errEl.classList.add("hidden");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Verifying...";
  }

  try {
    const res = await window.havenStayDB.loginAdmin(email, pass);
    if (res.ok) {
      unlockAdminDashboard();
    } else {
      if (errEl) {
        errEl.textContent = res.error || "Incorrect email or password.";
        errEl.classList.remove("hidden");
      }
    }
  } catch (err) {
    if (errEl) {
      errEl.textContent = "Error: " + err.message;
      errEl.classList.remove("hidden");
    }
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Unlock Admin Dashboard";
    }
  }
}

function handleAdminLogout() {
  window.havenStayDB.logoutAdmin();
  lockAdminDashboard();
}

async function handleChangePassword(event) {
  event.preventDefault();
  const emailInput = document.getElementById("sec-login-email");
  const currentPass = document.getElementById("sec-current-pass").value;
  const newPass = document.getElementById("sec-new-pass").value;
  const btn = document.getElementById("sec-save-btn");

  const newEmail = (emailInput?.value || "").trim();
  if (!newEmail) {
    showAdminToast("Please provide a valid login email.", "error");
    return;
  }

  btn.disabled = true;
  btn.textContent = "Updating...";

  try {
    const res = await fetch("/api/admin/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Token": window.havenStayDB.getAdminToken() || ""
      },
      body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass, newEmail: newEmail })
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.ok) {
      localStorage.setItem("havenstay_local_admin_email", newEmail);
      if (newPass) localStorage.setItem("havenstay_local_admin_pass", newPass);
      showAdminToast("Login credentials updated successfully!", "success");
      document.getElementById("sec-current-pass").value = "";
      document.getElementById("sec-new-pass").value = "";
    } else {
      const expectedPass = localStorage.getItem("havenstay_local_admin_pass") || "12345";
      if (currentPass === expectedPass) {
        localStorage.setItem("havenstay_local_admin_email", newEmail);
        if (newPass) localStorage.setItem("havenstay_local_admin_pass", newPass);
        showAdminToast("Login credentials updated locally!", "success");
        document.getElementById("sec-current-pass").value = "";
        document.getElementById("sec-new-pass").value = "";
      } else {
        showAdminToast(data.error || "Could not update credentials. Check your current password.", "error");
      }
    }
  } catch (err) {
    console.error(err);
    showAdminToast("Credentials update error: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Update Login Credentials";
  }
}

// ============================================================================
// 2. TAB NAVIGATION
// ============================================================================
function switchAdminTab(tabKey) {
  activeAdminTab = tabKey;
  const tabs = ["calendar", "auth-letter", "parking-auth", "security"];

  tabs.forEach((key) => {
    const panel = document.getElementById(`panel-${key}`);
    const btn = document.getElementById(`tab-btn-${key}`);
    if (panel) {
      if (key === tabKey) {
        panel.classList.remove("hidden");
      } else {
        panel.classList.add("hidden");
      }
    }
    if (btn) {
      if (key === tabKey) {
        btn.classList.add("bg-forest-600", "text-white");
        btn.classList.remove("text-stone-300", "hover:text-white", "hover:bg-white/10");
      } else {
        btn.classList.remove("bg-forest-600", "text-white");
        btn.classList.add("text-stone-300", "hover:text-white", "hover:bg-white/10");
      }
    }
  });

  if (tabKey === "calendar") {
    renderAdminMultiCalendars();
  } else if (tabKey === "parking-auth") {
    renderParkingEmailOutputs();
  }

  if (window.lucide) window.lucide.createIcons();
}

// ============================================================================
// 3. RECURSIVE BOOKING TRACKING ENGINE
// ============================================================================
function getTrackedBookings() {
  try {
    const raw = localStorage.getItem("havenstay_auth_letter_bookings");
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveTrackedBooking(booking) {
  const list = getTrackedBookings().filter((b) => b.id !== booking.id);
  list.unshift(booking);
  localStorage.setItem("havenstay_auth_letter_bookings", JSON.stringify(list));
}

function removeTrackedBookingForDate(unitId, dateStr) {
  const list = getTrackedBookings().filter((b) => {
    if (b.unit_id !== unitId) return true;
    return !(dateStr >= b.check_in && dateStr < b.check_out);
  });
  localStorage.setItem("havenstay_auth_letter_bookings", JSON.stringify(list));
}

function getBookingForDate(unitId, dateStr) {
  // 1. Check local tracked bookings from Auth Letter
  const localList = getTrackedBookings();
  const localFound = localList.find(
    (b) => b.unit_id === unitId && dateStr >= b.check_in && dateStr < b.check_out
  );
  if (localFound) return localFound;

  // 2. Check window.havenStayDB.state.bookings
  if (window.havenStayDB && window.havenStayDB.state?.bookings) {
    const dbFound = window.havenStayDB.state.bookings.find(
      (b) =>
        b.unit_id === unitId &&
        (b.status === "approved" || b.status === "pending") &&
        dateStr >= b.check_in &&
        dateStr < b.check_out
    );
    if (dbFound) {
      return {
        id: dbFound.id,
        unit_id: dbFound.unit_id,
        unit_name: dbFound.unit_name || (unitId === "suite-a" ? "Suite A" : "Suite B"),
        tower_label: unitId === "suite-a" ? "Maple Wing • Unit 101" : "Cedar Wing • Unit 202",
        check_in: dbFound.check_in,
        check_out: dbFound.check_out,
        check_in_time: dbFound.check_in_time || "2:00 PM",
        check_out_time: dbFound.check_out_time || "12:00 PM",
        guest_name: dbFound.guest_name,
        guest_id: dbFound.guest_id || dbFound.valid_id_url || "",
        guest_rel: "",
        guest_facebook: dbFound.guest_facebook || "",
        full_payment_price: dbFound.total_price || "2900",
        creation_date: dbFound.created_at ? dbFound.created_at.split("T")[0] : "",
        guests: [{ name: dbFound.guest_name, id: dbFound.guest_id || "", rel: "" }]
      };
    }
  }
  return null;
}

// ============================================================================
// 4. MINIMALIST SIDE-BY-SIDE AVAILABILITY CALENDARS
//    (Big Month View, Attached Individual Unit Month Controls)
// ============================================================================
function changeAdminMonthAll(delta) {
  adminCalMonth += delta;
  if (adminCalMonth > 11) {
    adminCalMonth = 0;
    adminCalYear += 1;
  } else if (adminCalMonth < 0) {
    adminCalMonth = 11;
    adminCalYear -= 1;
  }
  for (const k in adminUnitCal) {
    adminUnitCal[k].year = adminCalYear;
    adminUnitCal[k].month = adminCalMonth;
  }
  renderAdminMultiCalendars();
}

function changeUnitMonth(unitId, delta) {
  const uState = adminUnitCal[unitId];
  if (!uState) return;
  uState.month += delta;
  if (uState.month > 11) {
    uState.month = 0;
    uState.year += 1;
  } else if (uState.month < 0) {
    uState.month = 11;
    uState.year -= 1;
  }
  renderAdminMultiCalendars();
}

function resetAdminMonthToToday() {
  const now = new Date();
  adminCalYear = now.getFullYear();
  adminCalMonth = now.getMonth();
  for (const k in adminUnitCal) {
    adminUnitCal[k].year = adminCalYear;
    adminUnitCal[k].month = adminCalMonth;
  }
  renderAdminMultiCalendars();
}

function renderAdminMultiCalendars() {
  // 1. Prominent Month Header Anchor
  const label = document.getElementById("admin-cal-month-label");
  if (label) {
    label.textContent = `${ADMIN_MONTH_NAMES[adminCalMonth]} ${adminCalYear}`;
  }

  const container = document.getElementById("admin-multi-calendars");
  if (!container) return;

  // Always keep Suite A on Left and Suite B on Right
  const rawUnits = window.havenStayDB.state.units || [];
  const units = [...rawUnits].sort((a, b) =>
    a.id === "suite-a" ? -1 : b.id === "suite-a" ? 1 : 0
  );

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  container.innerHTML = units
    .map((u) => {
      const uCal = adminUnitCal[u.id] || { year: adminCalYear, month: adminCalMonth };
      const uYear = uCal.year;
      const uMonth = uCal.month;

      const firstDay = new Date(uYear, uMonth, 1).getDay();
      const daysInMonth = new Date(uYear, uMonth + 1, 0).getDate();

      const sel = adminDateSelection[u.id] || { mode: null, dates: new Set() };
      const selectedCount = sel.dates.size;
      const isUnit1 = u.id === "suite-a";
      const displayName = isUnit1 ? "Suite A" : "Suite B";
      const towerLabel = isUnit1 ? "Maple Wing • Unit 101" : "Cedar Wing • Unit 202";

      let cellsHtml = "";
      for (let i = 0; i < firstDay; i++) {
        cellsHtml += `<div class="h-11 sm:h-14 rounded-lg sm:rounded-xl bg-stone-50/60"></div>`;
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${uYear}-${String(uMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const st = window.havenStayDB.getDateStatus(u.id, dateStr);
        const booking = getBookingForDate(u.id, dateStr);
        const isUnavailable = st.status !== "available" || Boolean(booking);
        const isSelected = sel.dates.has(dateStr);
        const isToday = dateStr === todayStr;

        let cellClasses = "";
        let statusText = "";
        let badgeDot = "";

        if (isSelected) {
          cellClasses = "bg-forest-600 text-white border-2 border-forest-800 shadow-md scale-[0.98]";
          statusText = sel.mode === "block" ? "Select → Block" : "Select → Unblock";
        } else if (booking) {
          // Tracked Guest Booking from Auth Letter
          cellClasses = "bg-amber-50 text-amber-950 border-2 border-amber-300 hover:border-amber-600 shadow-xs";
          const firstGuestName = booking.guest_name ? booking.guest_name.split(" ")[0] : "Guest";
          statusText = `👤 ${firstGuestName}`;
          badgeDot = `<span class="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 mb-0.5"></span>`;
        } else if (isUnavailable) {
          // Manually Blocked (Maintenance / Reserved)
          cellClasses = "bg-stone-200/90 text-stone-600 border border-stone-300 hover:border-stone-500";
          statusText = "Unavailable";
        } else {
          // Available
          cellClasses = `bg-forest-50 text-stone-900 border-2 ${isToday ? "border-forest-900" : "border-forest-600/30"} hover:border-forest-600`;
          statusText = "Available";
        }

        cellsHtml += `
          <button
            type="button"
            onclick="handleAdminDateClick('${u.id}', '${dateStr}')"
            title="${dateStr} — ${booking ? `Booked for ${booking.guest_name}` : statusText}"
            class="h-11 sm:h-14 min-w-0 overflow-hidden rounded-lg sm:rounded-xl flex flex-col items-center justify-center transition cursor-pointer select-none ${cellClasses}">
            <div class="flex items-center gap-1 leading-none">
              <span class="text-sm font-bold leading-none">${day}</span>
              ${badgeDot}
            </div>
            <span class="hidden sm:block lg:hidden xl:block max-w-full truncate px-1 text-[9px] font-bold uppercase tracking-wider opacity-90 mt-0.5">${statusText}</span>
          </button>
        `;
      }

      // Action bar when dates are selected
      let selectionBarHtml = "";
      if (selectedCount > 0) {
        if (sel.mode === "block") {
          selectionBarHtml = `
            <div class="px-4 sm:px-5 py-3 bg-stone-900 text-white flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 text-xs">
              <span class="font-semibold">${selectedCount} Available Date(s) Selected</span>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="openAuthLetterWithSelected('${u.id}')" class="px-3 py-1.5 rounded-lg bg-forest-600 hover:bg-forest-700 text-white font-bold transition cursor-pointer">
                  📄 Make Auth Letter
                </button>
                <button type="button" data-date-action onclick="applyAdminDateBlock('${u.id}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold transition cursor-pointer">
                  Mark Unavailable
                </button>
                <button type="button" onclick="clearAdminDateSelection('${u.id}')" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold transition cursor-pointer">
                  Cancel
                </button>
              </div>
            </div>
          `;
        } else {
          selectionBarHtml = `
            <div class="px-4 sm:px-5 py-3 bg-stone-900 text-white flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 text-xs">
              <span class="font-semibold">${selectedCount} Unavailable Date(s) Selected</span>
              <div class="flex flex-wrap items-center gap-2">
                <button type="button" onclick="openAuthLetterWithSelected('${u.id}')" class="px-3 py-1.5 rounded-lg bg-forest-600 hover:bg-forest-700 text-white font-bold transition cursor-pointer">
                  📄 Make Auth Letter
                </button>
                <button type="button" data-date-action onclick="applyAdminDateUnblock('${u.id}')" class="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-stone-950 font-bold transition cursor-pointer">
                  Mark Available
                </button>
                <button type="button" onclick="clearAdminDateSelection('${u.id}')" class="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold transition cursor-pointer">
                  Cancel
                </button>
              </div>
            </div>
          `;
        }
      }

      return `
        <div class="bg-white rounded-3xl border border-stone-200/90 overflow-hidden shadow-sm flex flex-col">
          <!-- Attached Unit Header with Prominent Large Month Display & Switcher -->
          <div class="${isUnit1 ? "bg-forest-600" : "bg-forest-900"} text-white px-4 sm:px-6 py-4 flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <span class="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest opacity-80 block">${towerLabel}</span>
                <span class="text-xs sm:text-sm font-semibold opacity-90">${displayName}</span>
              </div>
              <!-- Per-Unit Month Switcher Buttons -->
              <div class="flex items-center gap-1.5 bg-black/25 rounded-2xl p-1 border border-white/15 shadow-inner shrink-0">
                <button
                  type="button"
                  onclick="changeUnitMonth('${u.id}', -1)"
                  title="Previous Month for ${displayName}"
                  class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white flex items-center justify-center transition cursor-pointer">
                  <i data-lucide="chevron-left" class="w-4 h-4 sm:w-5 sm:h-5"></i>
                </button>
                <button
                  type="button"
                  onclick="changeUnitMonth('${u.id}', 1)"
                  title="Next Month for ${displayName}"
                  class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white flex items-center justify-center transition cursor-pointer">
                  <i data-lucide="chevron-right" class="w-4 h-4 sm:w-5 sm:h-5"></i>
                </button>
              </div>
            </div>

            <!-- Prominent Large Month Header -->
            <div class="pt-1.5 border-t border-white/15 flex items-baseline justify-between gap-2">
              <h2 class="font-serif-editorial font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-white leading-none">
                ${ADMIN_MONTH_NAMES[uMonth]}
                <span class="text-xl sm:text-2xl md:text-3xl font-light opacity-80 ml-1.5 sm:ml-2">${uYear}</span>
              </h2>
            </div>
          </div>

          ${selectionBarHtml}

          <div class="p-3 sm:p-5">
            <div class="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            <div class="grid grid-cols-7 gap-1 sm:gap-1.5">
              ${cellsHtml}
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  if (window.lucide) window.lucide.createIcons();
}

/**
 * Handles clicking a calendar date:
 * - If booked with guest details: Opens the Booking & Guest Inspector Modal!
 * - Else: toggles multi-date selection to mark Available or Unavailable.
 */
function handleAdminDateClick(unitId, dateStr) {
  const sel = adminDateSelection[unitId];
  if (!sel) return;

  // Check if this date has tracked booking details from an Auth Letter
  const booking = getBookingForDate(unitId, dateStr);
  if (booking && sel.dates.size === 0) {
    showBookingDetailsModal(unitId, dateStr, booking);
    return;
  }

  const st = window.havenStayDB.getDateStatus(unitId, dateStr);
  const clickedMode = st.status === "available" ? "block" : "unblock";

  if (sel.dates.has(dateStr)) {
    sel.dates.delete(dateStr);
    if (sel.dates.size === 0) sel.mode = null;
  } else {
    if (sel.mode && sel.mode !== clickedMode) {
      sel.dates.clear();
    }
    sel.mode = clickedMode;
    sel.dates.add(dateStr);
  }

  renderAdminMultiCalendars();
}

function clearAdminDateSelection(unitId) {
  if (adminDateSelection[unitId]) {
    adminDateSelection[unitId].dates.clear();
    adminDateSelection[unitId].mode = null;
  }
  renderAdminMultiCalendars();
}

let adminDateActionBusy = false;

async function runAdminDateAction(unitId, mode) {
  const sel = adminDateSelection[unitId];
  if (!sel || sel.dates.size === 0 || adminDateActionBusy) return;

  adminDateActionBusy = true;
  const dates = Array.from(sel.dates).sort();

  document.querySelectorAll("[data-date-action]").forEach((el) => {
    el.disabled = true;
    el.classList.add("opacity-60", "cursor-wait");
  });

  try {
    const res =
      mode === "block"
        ? await window.havenStayDB.batchBlockDates(unitId, dates, "Unavailable")
        : await window.havenStayDB.batchUnblockDates(unitId, dates);

    if (res && res.ok === false) {
      showAdminToast(res.error || "Could not save changes. Please try again.", "error");
      return;
    }

    if (mode === "unblock") {
      dates.forEach((d) => removeTrackedBookingForDate(unitId, d));
    }

    const label = mode === "block" ? "Unavailable" : "Available";
    clearAdminDateSelection(unitId);
    showAdminToast(`Marked ${dates.length} date(s) as ${label}.`, "success");
  } catch (err) {
    console.error(err);
    showAdminToast("Could not save changes: " + (err.message || err), "error");
  } finally {
    adminDateActionBusy = false;
    renderAdminMultiCalendars();
  }
}

function applyAdminDateBlock(unitId) {
  return runAdminDateAction(unitId, "block");
}

function applyAdminDateUnblock(unitId) {
  return runAdminDateAction(unitId, "unblock");
}

// ============================================================================
// 5. BOOKING & GUEST DETAILS INSPECTOR MODAL
// ============================================================================
function showBookingDetailsModal(unitId, dateStr, booking) {
  const modal = document.getElementById("booking-details-modal");
  if (!modal) return;

  const isUnit1 = unitId === "suite-a";
  const badgeEl = document.getElementById("modal-booking-tower-badge");
  const titleEl = document.getElementById("modal-booking-title");
  const datesEl = document.getElementById("modal-booking-dates");
  const bodyEl = document.getElementById("modal-booking-body");

  if (badgeEl) {
    badgeEl.textContent = isUnit1 ? "Suite A • Maple Wing Unit 101" : "Suite B • Cedar Wing Unit 202";
  }
  if (titleEl) {
    titleEl.textContent = booking.guest_name || "Guest Booking";
  }
  if (datesEl) {
    datesEl.textContent = `${formatFullMonthDate(booking.check_in)} → ${formatFullMonthDate(booking.check_out)}`;
  }

  // Build guest companion list
  let companionRows = "";
  if (booking.guests && booking.guests.length > 1) {
    companionRows = `
      <div class="pt-2">
        <span class="font-bold text-[11px] uppercase tracking-wider text-stone-500 block mb-1.5">Companion Guests</span>
        <div class="space-y-1.5">
          ${booking.guests
        .slice(1)
        .map(
          (g, idx) => `
            <div class="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center justify-between text-xs">
              <span class="font-semibold text-stone-900">${idx + 2}. ${g.name}</span>
              <span class="text-stone-500 font-mono-code">${g.id || "No ID Recorded"} ${g.rel ? `(${g.rel})` : ""}</span>
            </div>
          `
        )
        .join("")}
        </div>
      </div>
    `;
  }

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-forest-50/70 border border-forest-100">
        <div>
          <span class="block text-[10px] font-bold uppercase text-forest-700">Check-in Time</span>
          <span class="text-sm font-bold text-stone-900">${booking.check_in_time || "2:00 PM"}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase text-forest-700">Check-out Time</span>
          <span class="text-sm font-bold text-stone-900">${booking.check_out_time || "12:00 PM"}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase text-forest-700">Full Payment Price</span>
          <span class="text-sm font-bold text-stone-900">₱${Number(booking.full_payment_price || 2900).toLocaleString()}</span>
        </div>
        <div>
          <span class="block text-[10px] font-bold uppercase text-forest-700">Auth Letter Date</span>
          <span class="text-xs font-semibold text-stone-800">${formatFullMonthDate(booking.creation_date) || "Not recorded"}</span>
        </div>
      </div>

      <div class="space-y-2 p-3.5 rounded-2xl bg-stone-50 border border-stone-200/90">
        <span class="font-bold text-[11px] uppercase tracking-wider text-stone-500 block">Primary Guest Information</span>
        <div class="space-y-1">
          <div class="flex items-center justify-between">
            <span class="text-stone-500 font-medium">Full Name:</span>
            <span class="font-bold text-stone-900">${booking.guest_name}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-stone-500 font-medium">Provided Proof of ID:</span>
            <span class="font-semibold text-stone-900 font-mono-code">${booking.guest_id || "None"}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-stone-500 font-medium">Facebook Name / Profile:</span>
            <span class="font-semibold text-forest-700">${booking.guest_facebook || "None provided"}</span>
          </div>
        </div>
      </div>

      ${companionRows}
    `;
  }

  // Wire buttons
  const openAuthBtn = document.getElementById("modal-btn-open-auth");
  if (openAuthBtn) {
    openAuthBtn.onclick = () => {
      loadBookingIntoAuthLetter(booking);
      closeBookingDetailsModal();
    };
  }

  const unblockBtn = document.getElementById("modal-btn-unblock");
  if (unblockBtn) {
    unblockBtn.onclick = async () => {
      await unblockBookedDate(unitId, booking);
      closeBookingDetailsModal();
    };
  }

  modal.classList.remove("hidden");
  if (window.lucide) window.lucide.createIcons();
}

function closeBookingDetailsModal() {
  const modal = document.getElementById("booking-details-modal");
  if (modal) modal.classList.add("hidden");
}

function loadBookingIntoAuthLetter(booking) {
  const radio = document.querySelector(`input[name="auth_unit"][value="${booking.unit_id}"]`);
  if (radio) radio.checked = true;

  if (document.getElementById("auth-date-from")) {
    document.getElementById("auth-date-from").value = booking.check_in;
  }
  if (document.getElementById("auth-date-to")) {
    document.getElementById("auth-date-to").value = booking.check_out;
  }
  if (document.getElementById("auth-creation-date") && booking.creation_date) {
    document.getElementById("auth-creation-date").value = booking.creation_date;
  }
  if (document.getElementById("auth-full-payment")) {
    document.getElementById("auth-full-payment").value = booking.full_payment_price || "";
  }
  if (document.getElementById("auth-guest-fb")) {
    document.getElementById("auth-guest-fb").value = booking.guest_facebook || "";
  }

  // Guest 1
  if (document.getElementById("auth-guest1-name")) {
    document.getElementById("auth-guest1-name").value = booking.guest_name || "";
  }
  if (document.getElementById("auth-guest1-id")) {
    document.getElementById("auth-guest1-id").value = booking.guest_id || "";
  }
  if (document.getElementById("auth-guest1-rel")) {
    document.getElementById("auth-guest1-rel").value = booking.guest_rel || "";
  }

  // Companions 2-4
  for (let i = 2; i <= 4; i++) {
    const comp = booking.guests && booking.guests[i - 1];
    const nEl = document.getElementById(`auth-guest${i}-name`);
    const idEl = document.getElementById(`auth-guest${i}-id`);
    const relEl = document.getElementById(`auth-guest${i}-rel`);
    if (nEl) nEl.value = comp ? comp.name : "";
    if (idEl) idEl.value = comp ? comp.id : "";
    if (relEl) relEl.value = comp ? comp.rel : "";
  }

  switchAdminTab("auth-letter");
  showAdminToast(`Loaded booking for ${booking.guest_name} into Auth Letter Generator`, "info");
}

async function unblockBookedDate(unitId, booking) {
  const days = window.havenStayDB.getDatesBetween(booking.check_in, booking.check_out);
  removeTrackedBookingForDate(unitId, booking.check_in);
  await window.havenStayDB.batchUnblockDates(unitId, days);
  renderAdminMultiCalendars();
  showAdminToast(`Marked dates available and cleared booking for ${booking.guest_name}.`, "success");
}

function quickOpenAuthLetterForUnit(unitId) {
  const radio = document.querySelector(`input[name="auth_unit"][value="${unitId}"]`);
  if (radio) radio.checked = true;
  switchAdminTab("auth-letter");
}

function openAuthLetterWithSelected(unitId) {
  const sel = adminDateSelection[unitId];
  const sorted = sel ? Array.from(sel.dates).sort() : [];
  const radio = document.querySelector(`input[name="auth_unit"][value="${unitId}"]`);
  if (radio) radio.checked = true;

  switchAdminTab("auth-letter");

  if (sorted.length > 0) {
    const startDate = sorted[0];
    const lastDate = sorted[sorted.length - 1];
    const endDate = window.havenStayDB.addOneDay(lastDate);
    document.getElementById("auth-date-from").value = startDate;
    document.getElementById("auth-date-to").value = endDate;
  }
}

// ============================================================================
// 6. AUTO-FILL AUTHORIZATION LETTER & TEMPLATE MESSAGES GENERATOR
// ============================================================================
function toISODateLocal(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats YYYY-MM-DD using the full month name (e.g., "November 7, 2026")
 */
function formatFullMonthDate(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  return `${ADMIN_MONTH_NAMES[m]} ${d}, ${y}`;
}

/**
 * Formats 24h time "HH:MM" into friendly 12h time e.g. "2:00 pm", "7:00 pm", "12:00 pm"
 */
function format12HourTime(timeStr) {
  if (!timeStr) return "2:00 pm";
  const parts = timeStr.split(":");
  let hours = Number(parts[0]);
  const minutes = parts[1] || "00";
  const period = hours >= 12 ? "pm" : "am";

  if (hours === 0) {
    hours = 12;
  } else if (hours > 12) {
    hours -= 12;
  }
  return `${hours}:${minutes} ${period}`;
}

/**
 * Formats a date range for admin submission e.g. "November 7-8, 2026" or "October 31 - November 2, 2026"
 */
function formatApprovalDateRange(fromStr, toStr) {
  if (!fromStr) return "";
  if (!toStr || fromStr === toStr) return formatFullMonthDate(fromStr);

  const [y1, m1, d1] = fromStr.split("-").map(Number);
  const [y2, m2, d2] = toStr.split("-").map(Number);

  const mName1 = ADMIN_MONTH_NAMES[m1 - 1];
  const mName2 = ADMIN_MONTH_NAMES[m2 - 1];

  if (y1 === y2 && m1 === m2) {
    return `${mName1} ${d1}-${d2}, ${y1}`;
  } else if (y1 === y2) {
    return `${mName1} ${d1} - ${mName2} ${d2}, ${y1}`;
  } else {
    return `${mName1} ${d1}, ${y1} - ${mName2} ${d2}, ${y2}`;
  }
}

function getOrdinalDay(dayNum) {
  const n = Number(dayNum);
  if (n > 3 && n < 21) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

function initAuthLetterDefaults() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const creationInput = document.getElementById("auth-creation-date");
  if (creationInput && !creationInput.value) {
    creationInput.value = toISODateLocal(today);
  }

  const fromInput = document.getElementById("auth-date-from");
  const toInput = document.getElementById("auth-date-to");
  if (fromInput && !fromInput.value) {
    fromInput.value = toISODateLocal(today);
  }
  if (toInput && !toInput.value) {
    toInput.value = toISODateLocal(tomorrow);
  }

  const checkinInput = document.getElementById("auth-checkin-time");
  if (checkinInput && !checkinInput.value) {
    checkinInput.value = "14:00";
  }

  const checkoutInput = document.getElementById("auth-checkout-time");
  if (checkoutInput && !checkoutInput.value) {
    checkoutInput.value = "12:00";
  }
}

function getSelectedAuthUnitId() {
  const checked = document.querySelector('input[name="auth_unit"]:checked');
  return checked ? checked.value : "suite-a";
}

function syncToDateMinimum() {
  const fromVal = document.getElementById("auth-date-from").value;
  const toEl = document.getElementById("auth-date-to");
  if (fromVal && toEl) {
    if (!toEl.value || toEl.value < fromVal) {
      toEl.value = window.havenStayDB.addOneDay(fromVal);
    }
  }
}

/**
 * Helper to draw text horizontally centered within [xMin, xMax] at yBaseline
 */
function drawCenteredText(page, text, xMin, xMax, yBaseline, font, size, color) {
  if (!text) return;
  let drawSize = size;
  const maxWidth = xMax - xMin - 8;
  let textWidth = font.widthOfTextAtSize(text, drawSize);

  // Automatically scale down slightly if a very long name or date exceeds box width
  while (textWidth > maxWidth && drawSize > 10) {
    drawSize -= 0.5;
    textWidth = font.widthOfTextAtSize(text, drawSize);
  }

  const centerX = (xMin + xMax) / 2.0;
  const x = Math.max(xMin + 4, centerX - textWidth / 2.0);
  page.drawText(text, {
    x,
    y: yBaseline,
    size: drawSize,
    font,
    color
  });
}

/**
 * Converts filled PDF bytes into a crisp, high-resolution PNG image data URL via PDF.js
 */
async function convertPdfBytesToImage(pdfBytes) {
  if (!window.pdfjsLib) {
    throw new Error("PDF.js library is not available.");
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const loadingTask = window.pdfjsLib.getDocument({ data: pdfBytes });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(1);

  // Render at scale 1.333 for crisp 1649 x 2118 resolution (matches raw template)
  const viewport = page.getViewport({ scale: 1.333 });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d");

  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL("image/png");
}

function downloadDataUrl(dataUrl, fileName) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function downloadGeneratedLetterImage() {
  if (!lastGeneratedAuthLetter || !lastGeneratedAuthLetter.imgDataUrl) {
    showAdminToast("Please generate the authorization letter first.", "error");
    return;
  }
  downloadDataUrl(lastGeneratedAuthLetter.imgDataUrl, lastGeneratedAuthLetter.imgFileName);
  showAdminToast(`Saved image ${lastGeneratedAuthLetter.imgFileName} to device!`, "success");
}

function downloadGeneratedLetterPdf() {
  if (!lastGeneratedAuthLetter || !lastGeneratedAuthLetter.pdfBlob) {
    showAdminToast("Please generate the authorization letter first.", "error");
    return;
  }
  const url = URL.createObjectURL(lastGeneratedAuthLetter.pdfBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = lastGeneratedAuthLetter.pdfFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showAdminToast(`Downloaded PDF ${lastGeneratedAuthLetter.pdfFileName}!`, "success");
}

async function copyTextWithFallback(text) {
  if (window.isSecureContext && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (_) {
      // Fall through to execCommand fallback
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand("copy");
    if (!copied) {
      throw new Error("Clipboard permission denied.");
    }
  } finally {
    textarea.remove();
  }
}

/**
 * Copies template message text with instant button visual feedback
 */
async function copyTemplateMessage(preId, btnEl, toastMsg = "Message copied to clipboard!") {
  const el = document.getElementById(preId);
  if (!el) return;
  const text = el.textContent || "";
  if (!text.trim()) {
    showAdminToast("Nothing to copy yet.", "error");
    return;
  }

  try {
    await copyTextWithFallback(text);

    if (btnEl) {
      if (!btnEl.dataset.origHtml) {
        btnEl.dataset.origHtml = btnEl.innerHTML;
      }
      if (btnEl._copyResetTimer) {
        clearTimeout(btnEl._copyResetTimer);
      }

      btnEl.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Copied to Clipboard!</span>`;
      btnEl.classList.remove("bg-forest-600", "hover:bg-forest-700");
      btnEl.classList.add("bg-emerald-600");
      if (window.lucide) window.lucide.createIcons();

      btnEl._copyResetTimer = setTimeout(() => {
        btnEl.innerHTML = btnEl.dataset.origHtml;
        btnEl.classList.remove("bg-emerald-600");
        btnEl.classList.add("bg-forest-600", "hover:bg-forest-700");
        delete btnEl.dataset.origHtml;
        btnEl._copyResetTimer = null;
        if (window.lucide) window.lucide.createIcons();
      }, 2200);
    }

    showAdminToast(toastMsg || "Message copied to clipboard!", "success");
  } catch (err) {
    showAdminToast("Copy failed: " + err.message, "error");
  }
}

/**
 * Main Controller: Generates Letter (Image by Default & PDF), Generates Template Messages,
 * and Recursively Tracks Booking to Calendar Dates.
 */
async function handleGenerateAuthLetter(event) {
  event.preventDefault();

  const unitId = getSelectedAuthUnitId();
  const dateFrom = document.getElementById("auth-date-from").value;
  const dateTo = document.getElementById("auth-date-to").value;
  const checkInTime = document.getElementById("auth-checkin-time")?.value || "14:00";
  const checkOutTime = document.getElementById("auth-checkout-time")?.value || "12:00";
  const fullPaymentPrice = document.getElementById("auth-full-payment")?.value.trim() || "";
  const guestFbName = document.getElementById("auth-guest-fb")?.value.trim() || "";
  const creationDate = document.getElementById("auth-creation-date").value;
  const guest1Name = document.getElementById("auth-guest1-name").value.trim();
  const guest1Id = document.getElementById("auth-guest1-id").value.trim();
  const guest1Rel = document.getElementById("auth-guest1-rel").value.trim();

  if (!dateFrom || !dateTo || !creationDate || !guest1Name || !guest1Id) {
    showAdminToast("Please fill in Covered Dates, Creation Date, Guest 1 Name, and Guest 1 ID.", "error");
    return;
  }

  const guests = [{ name: guest1Name, id: guest1Id, rel: guest1Rel }];

  for (let i = 2; i <= 4; i++) {
    const gName = document.getElementById(`auth-guest${i}-name`)?.value.trim() || "";
    const gId = document.getElementById(`auth-guest${i}-id`)?.value.trim() || "";
    const gRel = document.getElementById(`auth-guest${i}-rel`)?.value.trim() || "";
    if (gName) {
      guests.push({ name: gName, id: gId, rel: gRel });
    }
  }

  const btn = document.getElementById("auth-generate-btn");
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span>Generating Letter & Messages...</span>`;

  try {
    // Suite A is Maple Wing Unit 101 (SuiteA_AuthLetter.pdf)
    // Suite B is Cedar Wing Unit 202 (SuiteB_AuthLetter.pdf)
    const isUnit1 = unitId === "suite-a";
    const templateFile = isUnit1 ? "SuiteA_AuthLetter.pdf" : "SuiteB_AuthLetter.pdf";

    let res = await fetch(`/templates/${templateFile}`);
    if (!res.ok) {
      res = await fetch(`/${templateFile}`);
    }
    if (!res.ok) {
      throw new Error(`Could not load template ${templateFile}`);
    }
    const pdfBytes = await res.arrayBuffer();

    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const page = pdfDoc.getPages()[0];
    const { height } = page.getSize(); // 1236.75 x 1588.5
    const black = rgb(0, 0, 0);

    // 1. Draw Covered Dates (Raised vertically by 3px: height - 272; Font Size +3.5pt: 20.0pt)
    const fromFormatted = formatFullMonthDate(dateFrom);
    const toFormatted = formatFullMonthDate(dateTo);

    drawCenteredText(page, fromFormatted, 344, 542, height - 272, fontBold, 20.0, black);
    drawCenteredText(page, toFormatted, 572, 781, height - 272, fontBold, 20.0, black);

    // 2. Draw Guest Rows (4 rows in the table; Font Size +3.5pt: Names 20.5pt, ID/Rel 19.5pt)
    const rowTopYs = [401, 443, 486, 526];
    guests.slice(0, 4).forEach((g, idx) => {
      const pdfY = height - rowTopYs[idx];
      // Name of Guest(s) column: x = 58..478
      drawCenteredText(page, g.name, 58, 478, pdfY, fontBold, 20.5, black);

      // Proof of Identification column: x = 736..936
      if (g.id) {
        drawCenteredText(page, g.id, 736, 936, pdfY, fontRegular, 19.5, black);
      }

      // Relationship with Unit Owner column: x = 936..1146 (blank unless specified)
      if (g.rel) {
        drawCenteredText(page, g.rel, 936, 1146, pdfY, fontRegular, 19.5, black);
      }
    });

    // 3. Draw Creation Date (Raised vertically by 3px: height - 677; Font Size +3.5pt: 20.0pt)
    const [cYearStr, cMonthStr, cDayStr] = creationDate.split("-");
    const dayOrdinal = getOrdinalDay(Number(cDayStr));
    const monthFullName = ADMIN_MONTH_NAMES[Number(cMonthStr) - 1] || "";
    const yearTwoDigit = cYearStr.slice(-2);

    drawCenteredText(page, dayOrdinal, 198, 238, height - 677, fontBold, 20.0, black);
    drawCenteredText(page, monthFullName, 294, 398, height - 677, fontBold, 20.0, black);
    drawCenteredText(page, yearTwoDigit, 428, 458, height - 677, fontBold, 20.0, black);

    const filledPdfBytes = await pdfDoc.save();
    const pdfBlob = new Blob([filledPdfBytes], { type: "application/pdf" });

    // 4. Render PDF to Image via PDF.js
    let imgDataUrl = null;
    try {
      imgDataUrl = await convertPdfBytesToImage(filledPdfBytes);
    } catch (imgErr) {
      console.warn("PDF to image conversion warning:", imgErr);
    }

    const safeGuestName = guest1Name.replace(/[^a-zA-Z0-9_-]/g, "_");
    const unitPrefix = isUnit1 ? "Suite_A_MapleWing_Unit101" : "Suite_B_CedarWing_Unit202";
    const imgFileName = `Authorization_Letter_${unitPrefix}_${safeGuestName}_${dateFrom}.png`;
    const pdfFileName = `Authorization_Letter_${unitPrefix}_${safeGuestName}_${dateFrom}.pdf`;

    lastGeneratedAuthLetter = {
      unitId,
      imgDataUrl,
      imgFileName,
      pdfBlob,
      pdfFileName
    };

    // 5. Update Preview Image
    const previewImg = document.getElementById("auth-preview-image");
    if (previewImg && imgDataUrl) {
      previewImg.src = imgDataUrl;
    }

    // 6. Generate Template Messages
    const priceVal = fullPaymentPrice || "2900";
    const inTimeFormatted = format12HourTime(checkInTime);
    const outTimeFormatted = format12HourTime(checkOutTime);
    const towerMsg1 = isUnit1 ? "Maple Wing Unit 101" : "Cedar Wing Unit 202";
    const towerMsg2 = isUnit1 ? "Maple Wing Unit 101" : "Cedar Wing Unit 202";
    const approvalDates = formatApprovalDateRange(dateFrom, dateTo);

    const msg1Text = `Reservation fee 1000
${priceVal} full payment upon check in 

(date) ${fromFormatted} 
Check in ${inTimeFormatted}

(date) ${toFormatted} 
Check out ${outTimeFormatted} 
Refund 1000

${towerMsg1}
Thank you 😊`;

    const msg2Text = `Dear Admin,

Attached is the approval form and government ID's of my guests on ${approvalDates}. ${towerMsg2}.

Thank you.`;

    const msg1El = document.getElementById("msg-reservation-fee");
    const msg2El = document.getElementById("msg-admin-approval");
    if (msg1El) msg1El.textContent = msg1Text;
    if (msg2El) msg2El.textContent = msg2Text;

    // 7. Save and Recursively Track Booking to Calendar Dates
    const bookingRecord = {
      id: "bk-auth-" + Date.now(),
      unit_id: unitId,
      unit_name: isUnit1 ? "Suite A" : "Suite B",
      tower_label: isUnit1 ? "Maple Wing • Unit 101" : "Cedar Wing • Unit 202",
      check_in: dateFrom,
      check_out: dateTo,
      check_in_time: inTimeFormatted,
      check_out_time: outTimeFormatted,
      guest_name: guest1Name,
      guest_id: guest1Id,
      guest_rel: guest1Rel,
      guest_facebook: guestFbName,
      full_payment_price: priceVal,
      creation_date: creationDate,
      guests,
      status: "approved",
      source: "auth_letter",
      created_at: new Date().toISOString()
    };
    saveTrackedBooking(bookingRecord);

    // Also block dates in window.havenStayDB so customer calendar immediately reflects Unavailable
    const rangeDays = window.havenStayDB.getDatesBetween(dateFrom, dateTo);
    if (rangeDays.length > 0) {
      await window.havenStayDB.batchBlockDates(unitId, rangeDays, `Booked: ${guest1Name}`);
    }

    // 8. Reveal Results Panel and Scroll to it
    const resultsPanel = document.getElementById("auth-results-panel");
    if (resultsPanel) {
      resultsPanel.classList.remove("hidden");
      resultsPanel.scrollIntoView({ behavior: "smooth" });
    }

    // 9. Default Download as Image
    if (imgDataUrl) {
      downloadDataUrl(imgDataUrl, imgFileName);
      showAdminToast(`Generated & downloaded ${imgFileName}!`, "success");
    } else {
      downloadGeneratedLetterPdf();
      showAdminToast(`Generated & downloaded ${pdfFileName}!`, "success");
    }
  } catch (err) {
    console.error(err);
    showAdminToast("Failed to generate letter & messages: " + err.message, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalHtml;
    if (window.lucide) window.lucide.createIcons();
  }
}

// ============================================================================
// 7. PARKING AUTHORIZATION LETTER EMAIL TEMPLATES (NO CALENDAR IMPACT)
// ============================================================================
const ADMIN_SHORT_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

const PARKING_TEMPLATES = {
  "t16-basement": {
    key: "t16-basement",
    label: "T16 Basement Parking",
    slotCode: "B16P105",
    defaultTowerUnit: "T21-332",
    signatory: "Iana Hernandez Baron",
    showVehicleKind: false,
    placeholders: {
      dateCovered: "e.g. NOV 13-15",
      driverName: "e.g. LOUIE MARTIN",
      driverPhone: "e.g. 09603076063",
      plateNumber: "e.g. 853QBW",
      towerUnit: "e.g. T21-332",
      vehicleModel: "e.g. HONDA CLICK",
      vehicleColor: "e.g. WHITE"
    }
  },
  "open-parking": {
    key: "open-parking",
    label: "Open Parking",
    slotCode: "P02-110",
    defaultTowerUnit: "tower 2 unit 733",
    signatory: "Iana Hernandez Baron",
    showVehicleKind: false,
    placeholders: {
      dateCovered: "e.g. Nov 9-10",
      driverName: "e.g. Eduard Paolo Malto",
      driverPhone: "e.g. 09273224631",
      plateNumber: "e.g. NDF 8788",
      towerUnit: "e.g. tower 2 unit 733",
      vehicleModel: "e.g. FORD WILDTRAK",
      vehicleColor: "e.g. SILVER"
    }
  },
  "building-parking": {
    key: "building-parking",
    label: "Building Parking",
    slotCode: "BP704029",
    defaultTowerUnit: "Tower 11 Unit 552",
    signatory: "Iana Baron",
    showVehicleKind: true,
    placeholders: {
      dateCovered: "e.g. 01 July 2026 - 01 July 2027",
      driverName: "e.g. Cid Penaloza",
      driverPhone: "e.g. 09171702712",
      plateNumber: "e.g. NBM 5448",
      towerUnit: "e.g. Tower 11 Unit 552",
      vehicleModel: "e.g. Fortuner",
      vehicleColor: "e.g. white"
    }
  }
};

let parkingDateCoveredManual = false;

function parseIsoDateParts(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, monthIndex: m - 1, day: d };
}

function parseTimeParts(timeStr) {
  if (!timeStr || !timeStr.includes(":")) return null;
  const [hStr, minStr] = timeStr.split(":");
  const hours = Number(hStr);
  const minutes = Number(minStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return {
    hours,
    minutes,
    minPadded: String(minutes).padStart(2, "0")
  };
}

function addIsoDaysLocal(isoDateStr, deltaDays) {
  if (deltaDays === 1 && window.havenStayDB && typeof window.havenStayDB.addOneDay === "function") {
    return window.havenStayDB.addOneDay(isoDateStr);
  }
  const p = parseIsoDateParts(isoDateStr);
  if (!p) return isoDateStr;
  const dt = new Date(p.year, p.monthIndex, p.day + deltaDays);
  return toISODateLocal(dt);
}

function formatT16TimeSingle(timeStr) {
  const t = parseTimeParts(timeStr);
  if (!t) return "";
  const period = t.hours >= 12 ? "PM" : "AM";
  let h12 = t.hours % 12;
  if (h12 === 0) h12 = 12;
  return t.minutes === 0 ? `${h12}${period}` : `${h12}:${t.minPadded}${period}`;
}

function formatT16TimeRange(timeIn, timeOut) {
  const start = formatT16TimeSingle(timeIn);
  const end = formatT16TimeSingle(timeOut);
  if (start && end) return `${start}-${end}`;
  return start || end || "";
}

function formatOpenParkingDate(dateStr) {
  const p = parseIsoDateParts(dateStr);
  if (!p) return dateStr || "";
  return `${ADMIN_SHORT_MONTHS[p.monthIndex]} ${p.day}`;
}

function formatOpenParkingTime(timeStr) {
  const t = parseTimeParts(timeStr);
  if (!t) return "";
  if (t.hours === 12 && t.minutes === 0) return "12noon";
  if (t.hours === 0 && t.minutes === 0) return "12midnight";
  const period = t.hours >= 12 ? "pm" : "am";
  let h12 = t.hours % 12;
  if (h12 === 0) h12 = 12;
  return t.minutes === 0 ? `${h12}${period}` : `${h12}:${t.minPadded}${period}`;
}

function formatBuildingParkingDate(dateStr) {
  const p = parseIsoDateParts(dateStr);
  if (!p) return dateStr || "";
  const dayPadded = String(p.day).padStart(2, "0");
  return `${dayPadded} ${ADMIN_MONTH_NAMES[p.monthIndex]} ${p.year}`;
}

function formatBuildingParkingTime(timeStr) {
  const t = parseTimeParts(timeStr);
  if (!t) return "";
  const period = t.hours >= 12 ? "PM" : "AM";
  let h12 = t.hours % 12;
  if (h12 === 0) h12 = 12;
  return `${h12}:${t.minPadded}${period}`;
}

function formatParkingDateCovered(templateKey, dateIn, dateOut) {
  if (!dateIn && !dateOut) return "";
  const startIso = dateIn || dateOut;
  const endIso = dateOut || dateIn;

  if (templateKey === "building-parking") {
    if (!dateOut || startIso === endIso) {
      return formatBuildingParkingDate(startIso);
    }
    return `${formatBuildingParkingDate(startIso)} - ${formatBuildingParkingDate(endIso)}`;
  }

  const p1 = parseIsoDateParts(startIso);
  const p2 = parseIsoDateParts(endIso);
  if (!p1 || !p2) {
    return startIso === endIso ? startIso : `${startIso} - ${endIso}`;
  }

  const m1Raw = ADMIN_SHORT_MONTHS[p1.monthIndex];
  const m2Raw = ADMIN_SHORT_MONTHS[p2.monthIndex];
  const m1 = templateKey === "t16-basement" ? m1Raw.toUpperCase() : m1Raw;
  const m2 = templateKey === "t16-basement" ? m2Raw.toUpperCase() : m2Raw;

  if (startIso === endIso) {
    return `${m1} ${p1.day}`;
  }
  if (p1.year === p2.year && p1.monthIndex === p2.monthIndex) {
    return `${m1} ${p1.day}-${p2.day}`;
  }
  if (p1.year === p2.year) {
    return `${m1} ${p1.day} - ${m2} ${p2.day}`;
  }
  return `${m1} ${p1.day}, ${p1.year} - ${m2} ${p2.day}, ${p2.year}`;
}

function getSelectedParkingTemplateKey() {
  const checked = document.querySelector('input[name="parking_template"]:checked');
  return checked && PARKING_TEMPLATES[checked.value] ? checked.value : "t16-basement";
}

function syncParkingDateCoveredFromPickers() {
  const dateIn = document.getElementById("park-date-in")?.value || "";
  const dateOut = document.getElementById("park-date-out")?.value || "";
  const coveredEl = document.getElementById("park-date-covered");
  if (!coveredEl) return;

  const templateKey = getSelectedParkingTemplateKey();
  coveredEl.value = formatParkingDateCovered(templateKey, dateIn, dateOut);
}

function syncParkingTemplateUI({ updateTowerUnit = false, updateDateCovered = false } = {}) {
  const templateKey = getSelectedParkingTemplateKey();
  const tmpl = PARKING_TEMPLATES[templateKey] || PARKING_TEMPLATES["t16-basement"];

  const kindWrapper = document.getElementById("park-vehicle-kind-wrapper");
  const kindInput = document.getElementById("park-vehicle-kind");
  if (kindWrapper) {
    kindWrapper.classList.toggle("hidden", !tmpl.showVehicleKind);
  }
  if (kindInput) {
    kindInput.required = Boolean(tmpl.showVehicleKind);
  }

  const badge = document.getElementById("park-active-template-badge");
  if (badge) {
    badge.textContent = tmpl.label;
  }

  const towerUnitEl = document.getElementById("park-tower-unit");
  if (towerUnitEl && updateTowerUnit) {
    towerUnitEl.value = tmpl.defaultTowerUnit;
  }

  const placeholderMap = {
    "park-date-covered": tmpl.placeholders.dateCovered,
    "park-driver-name": tmpl.placeholders.driverName,
    "park-driver-phone": tmpl.placeholders.driverPhone,
    "park-plate-number": tmpl.placeholders.plateNumber,
    "park-tower-unit": tmpl.placeholders.towerUnit,
    "park-vehicle-model": tmpl.placeholders.vehicleModel,
    "park-vehicle-color": tmpl.placeholders.vehicleColor
  };
  Object.entries(placeholderMap).forEach(([id, ph]) => {
    const el = document.getElementById(id);
    if (el && ph) el.placeholder = ph;
  });

  if (updateDateCovered) {
    syncParkingDateCoveredFromPickers();
  }

  renderParkingEmailOutputs();
}

function initParkingAuthDefaults() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const dateInEl = document.getElementById("park-date-in");
  const dateOutEl = document.getElementById("park-date-out");
  const timeInEl = document.getElementById("park-time-in");
  const timeOutEl = document.getElementById("park-time-out");

  if (dateInEl && !dateInEl.value) {
    dateInEl.value = toISODateLocal(today);
  }
  if (dateOutEl && !dateOutEl.value) {
    dateOutEl.value = toISODateLocal(tomorrow);
  }
  if (timeInEl && !timeInEl.value) {
    timeInEl.value = "14:00";
  }
  if (timeOutEl && !timeOutEl.value) {
    timeOutEl.value = "12:00";
  }

  parkingDateCoveredManual = false;
  syncParkingTemplateUI({ updateTowerUnit: true, updateDateCovered: true });
}

function onParkingTemplateChange() {
  syncParkingTemplateUI({
    updateTowerUnit: true,
    updateDateCovered: !parkingDateCoveredManual
  });
}

function onParkingDateTimeChanged() {
  const dateInEl = document.getElementById("park-date-in");
  const dateOutEl = document.getElementById("park-date-out");
  if (dateInEl && dateOutEl && dateInEl.value) {
    if (!dateOutEl.value || dateOutEl.value < dateInEl.value) {
      dateOutEl.value = addIsoDaysLocal(dateInEl.value, 1);
    }
  }
  if (!parkingDateCoveredManual) {
    syncParkingDateCoveredFromPickers();
  }
  renderParkingEmailOutputs();
}

function onParkingDateCoveredInput() {
  const coveredEl = document.getElementById("park-date-covered");
  parkingDateCoveredManual = Boolean(coveredEl && coveredEl.value.trim().length > 0);
  renderParkingEmailOutputs();
}

function resetParkingDateCoveredAuto() {
  parkingDateCoveredManual = false;
  syncParkingDateCoveredFromPickers();
  renderParkingEmailOutputs();
}

function onParkingFieldInput() {
  renderParkingEmailOutputs();
}

function readParkingFormValues() {
  const templateKey = getSelectedParkingTemplateKey();
  const tmpl = PARKING_TEMPLATES[templateKey] || PARKING_TEMPLATES["t16-basement"];

  return {
    templateKey,
    dateIn: document.getElementById("park-date-in")?.value || "",
    dateOut: document.getElementById("park-date-out")?.value || "",
    timeIn: document.getElementById("park-time-in")?.value || "",
    timeOut: document.getElementById("park-time-out")?.value || "",
    dateCovered: (document.getElementById("park-date-covered")?.value || "").trim(),
    driverName: (document.getElementById("park-driver-name")?.value || "").trim(),
    driverPhone: (document.getElementById("park-driver-phone")?.value || "").trim(),
    plateNumber: (document.getElementById("park-plate-number")?.value || "").trim(),
    towerUnit: (document.getElementById("park-tower-unit")?.value || "").trim() || tmpl.defaultTowerUnit,
    vehicleModel: (document.getElementById("park-vehicle-model")?.value || "").trim(),
    vehicleColor: (document.getElementById("park-vehicle-color")?.value || "").trim(),
    vehicleKind: (document.getElementById("park-vehicle-kind")?.value || "").trim()
  };
}

function buildParkingEmailOutputs(data) {
  const templateKey = data.templateKey && PARKING_TEMPLATES[data.templateKey] ? data.templateKey : "t16-basement";
  const tmpl = PARKING_TEMPLATES[templateKey];

  const dateCovered =
    (data.dateCovered || "").trim() ||
    formatParkingDateCovered(templateKey, data.dateIn, data.dateOut);
  const driverName = (data.driverName || "").trim();
  const driverPhone = (data.driverPhone || "").trim();
  const plateNumber = (data.plateNumber || "").trim();
  const towerUnit = (data.towerUnit || "").trim() || tmpl.defaultTowerUnit;
  const vehicleModel = (data.vehicleModel || "").trim();
  const vehicleColor = (data.vehicleColor || "").trim();
  const vehicleKind = (data.vehicleKind || "").trim();

  if (templateKey === "open-parking") {
    const subject = `Open Parking: PARKING AUTHORIZATION For Open Parking Slot P02-110 ${dateCovered || "[Date Covered]"}`;
    const dateInLabel = formatOpenParkingDate(data.dateIn) || "[Date IN]";
    const timeInLabel = formatOpenParkingTime(data.timeIn) || "[Time IN]";
    const dateOutLabel = formatOpenParkingDate(data.dateOut) || "[Date OUT]";
    const timeOutLabel = formatOpenParkingTime(data.timeOut) || "[Time OUT]";

    const body = [
      "Good day,",
      "",
      "Please kindly inform the guard on duty that I am giving my consent to my guest to use my parking lot, located at Open Parking Slot P02-110.",
      "",
      "𝐏𝐚𝐫𝐤𝐢𝐧𝐠 𝐅𝐨𝐫𝐦::",
      "",
      `Driver's/Owner's Name: ${driverName || "[Full Name]"}`,
      `Contact Number: ${driverPhone || "[Contact Number]"}`,
      `Vehicle Model & Color: ${vehicleModel || "[Make/Model]"} (${vehicleColor || "[Color]"})`,
      `Plate Number: ${plateNumber || "[Plate Number]"}`,
      `Tower & Unit: ${towerUnit}`,
      `Date & Time IN: ${dateInLabel} - ${timeInLabel}`,
      `Date & Time OUT: ${dateOutLabel} - ${timeOutLabel}`,
      "Thank you,",
      "",
      "Iana Hernandez Baron"
    ].join("\n");

    return { subject, body };
  }

  if (templateKey === "building-parking") {
    const subject = `Building Parking: Parking Authorization for BP704029 (${dateCovered || "[Date Covered]"})`;
    const checkInDateLabel = formatBuildingParkingDate(data.dateIn) || "[Check-in Date]";
    const checkInTimeLabel = formatBuildingParkingTime(data.timeIn) || "[Check-in Time]";
    const checkOutDateLabel = formatBuildingParkingDate(data.dateOut) || "[Check-out Date]";
    const checkOutTimeLabel = formatBuildingParkingTime(data.timeOut) || "[Check-out Time]";

    const body = [
      "Good day,",
      "",
      "Kindly inform the guard on duty that I am giving my consent for my tenant to use my designated parking slot, located at Building Parking 4th Floor, Lot No. 29.",
      "",
      `Check in: ${checkInDateLabel} at ${checkInTimeLabel}`,
      `Check out: ${checkOutDateLabel} at ${checkOutTimeLabel}`,
      "",
      "",
      `Full Name: ${driverName || "[Full Name]"}`,
      `Kind of Vehicle: ${vehicleKind || "[Kind of Vehicle]"}`,
      `Model & Color: ${vehicleModel || "[Make/Model]"}, ${vehicleColor || "[Color]"}`,
      `Plate Number: ${plateNumber || "[Plate Number]"}`,
      `Contact details: ${driverPhone || "[Contact Number]"}`,
      "",
      "Tower & Unit:",
      towerUnit,
      "",
      "",
      "Thank you.",
      "",
      "",
      "Kind regards,",
      "",
      "Iana Baron"
    ].join("\n");

    return { subject, body };
  }

  const subject = `T16: PARKING AUTHORIZATION For B16P105 ${dateCovered || "[Date Covered]"}`;
  const timeRange = formatT16TimeRange(data.timeIn, data.timeOut) || "[Time Range]";

  const body = [
    "Good day,",
    "",
    "Please kindly inform the guard on duty that I am giving my consent to my guest to use my parking lot, located at Tower 16 lower ground lot 05.",
    "",
    "Parking Details",
    "",
    dateCovered || "[Date Covered]",
    timeRange,
    towerUnit,
    "",
    plateNumber || "[Plate Number]",
    vehicleModel || "[Make/Model]",
    vehicleColor || "[Color]",
    "",
    driverName || "[Full Name]",
    driverPhone || "[Contact Number]",
    "",
    "Thank you,",
    "",
    "Iana Hernandez Baron"
  ].join("\n");

  return { subject, body };
}

function renderParkingEmailOutputs() {
  const subjectEl = document.getElementById("park-output-subject");
  const bodyEl = document.getElementById("park-output-body");
  if (!subjectEl || !bodyEl) return;

  const data = readParkingFormValues();
  const { subject, body } = buildParkingEmailOutputs(data);

  subjectEl.textContent = subject;
  bodyEl.textContent = body;
}

function handleGenerateParkingAuth(event) {
  event.preventDefault();
  const data = readParkingFormValues();

  if (
    !data.dateIn ||
    !data.dateOut ||
    !data.timeIn ||
    !data.timeOut ||
    !data.dateCovered ||
    !data.driverName ||
    !data.driverPhone ||
    !data.plateNumber ||
    !data.towerUnit ||
    !data.vehicleModel ||
    !data.vehicleColor ||
    (data.templateKey === "building-parking" && !data.vehicleKind)
  ) {
    showAdminToast("Please fill in all required parking authorization fields.", "error");
    return;
  }

  renderParkingEmailOutputs();

  const resultsPanel = document.getElementById("parking-results-panel");
  if (resultsPanel) {
    resultsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const tmpl = PARKING_TEMPLATES[data.templateKey] || PARKING_TEMPLATES["t16-basement"];
  showAdminToast(`${tmpl.label} email subject & body ready to copy!`, "success");
}

function resetParkingAuthForm() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const tmpl = PARKING_TEMPLATES[getSelectedParkingTemplateKey()] || PARKING_TEMPLATES["t16-basement"];

  const fieldDefaults = {
    "park-date-in": toISODateLocal(today),
    "park-date-out": toISODateLocal(tomorrow),
    "park-time-in": "14:00",
    "park-time-out": "12:00",
    "park-driver-name": "",
    "park-driver-phone": "",
    "park-plate-number": "",
    "park-tower-unit": tmpl.defaultTowerUnit,
    "park-vehicle-model": "",
    "park-vehicle-color": "",
    "park-vehicle-kind": ""
  };

  Object.entries(fieldDefaults).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });

  parkingDateCoveredManual = false;
  syncParkingTemplateUI({ updateTowerUnit: true, updateDateCovered: true });
  showAdminToast("Parking authorization fields cleared.", "info");
}

// ============================================================================
// 8. TOAST NOTIFICATIONS
// ============================================================================
function showAdminToast(message, type = "info") {
  const container = document.getElementById("admin-toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  const bg =
    type === "error"
      ? "bg-red-800 border-red-600"
      : "bg-forest-900 border-forest-600";

  toast.className = `pointer-events-auto p-4 rounded-2xl ${bg} text-white border shadow-xl flex items-center justify-between gap-3 text-xs font-semibold transition-all duration-300`;
  toast.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" class="text-white/70 hover:text-white">✕</button>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 4500);
}
