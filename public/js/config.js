/**
 * ============================================================================
 * HAVENSTAY SUITES - HYBRID REAL-TIME DATA, PRICING & SECURITY ENGINE
 * Supports:
 * - 22-Hour Overnight Stays (₱1,800 Weekday / ₱2,000 Weekend, ₱1,000 Deposit)
 * - 10-Hour Express Stays (₱1,200 Weekday / ₱1,400 Weekend, ₱500 Deposit)
 * - 1-Click Calendar Date Blocking & Unblocking
 * - Admin Authentication & Session Token Verification
 * - Supabase Cloud Realtime + Local SSE Server + BroadcastChannel Sync
 * ============================================================================
 */

const DEFAULT_SUPABASE_URL = "https://pgujupukskeyryascwbr.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY = "sb_publishable_zkqcvtKV7-2AhpqZWZxV8w_olCyAiDZ";

const DEFAULT_DB = {
  units: [
    {
      id: "suite-a",
      name: "Suite A",
      slug: "suite-a",
      badge: "Entertainment & Mini Bar Hub",
      tagline: "Queen Bed + Pull-Out • PS5 (26 Games) • Platinum Karaoke • Unique Mini Bar",
      description: "Escape to Suite A at Metro Residences for a total reset. Whether you are here for a non-stop PS5 marathon, a big-screen movie binge, or a vocal battle on the Platinum Karaoke system, this unit combines warm boutique comfort with our signature custom Mini Bar setup.",
      bed_setup: "Queen-Sized Bed + Pull-Out Bed",
      check_in_time: "2:00 PM",
      check_out_time: "12:00 NN",
      duration_hours: 22,
      weekday_rate: 1800,
      weekend_rate: 2000,
      short_weekday_rate: 1200,
      short_weekend_rate: 1400,
      extra_pax_rate: 300,
      reservation_fee: 1000,
      short_reservation_fee: 500,
      base_capacity: 2,
      max_capacity: 4,
      wifi_info: "Unlimited PLDT Fiber (200 Mbps) + Backup Connection",
      tv_info: "55-Inch 4K Smart TV (Netflix, Disney+, YouTube)",
      karaoke_info: "Platinum Karaoke System + Soundbar & Wireless Mics",
      console_info: "PlayStation 5 with 26 Solo & Co-op Games",
      highlights: [
        "Queen Bed + Pull-Out Bed (Sleeps up to 4)",
        "55\" Smart TV with Netflix, Disney+ & YouTube",
        "Platinum Karaoke System + Soundbar",
        "PS5 Console loaded with 26 Solo & Co-op Games",
        "PLDT Fiber 200 Mbps Wi-Fi + Backup Internet",
        "Signature Custom Mini Bar + Free Coffee & Snacks",
        "LED-Lit Vanity Mirror & Bathroom with Hot/Cold Shower + Bidet",
        "22-Hour Stay (2PM–12NN) or 10-Hour Express Stay Available"
      ],
      amenities: [
        "Air Conditioning",
        "55\" Smart TV",
        "PS5 (26 Games)",
        "Platinum Karaoke",
        "200 Mbps PLDT Fiber + Backup",
        "Unique Mini Bar",
        "WFH & Study Desk",
        "Refrigerator & Microwave",
        "Complete Kitchen Wares & Condiments",
        "Unlimited Purified Drinking Water",
        "Hot & Cold Shower + Bidet",
        "LED-Lit Mirror & Vanity",
        "Free Shampoo, Soap, Dental Kit & Tissues",
        "Fresh Towels & Indoor Slippers",
        "Board Games (Scrabble, Monopoly, etc.)",
        "Free Coffee & Snacks"
      ],
      images: [
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=85"
      ]
    },
    {
      id: "suite-b",
      name: "Suite B",
      slug: "suite-b",
      badge: "Dual-Screen Chill Lounge",
      tagline: "Full Double + Sofa Bed • Dual 55\" & 43\" Smart TVs • PS5 (26 Games) • Wireless Karaoke",
      description: "Designed with a clean, bright, minimalist aesthetic, Suite B is our sleek dual-screen chill lounge. Featuring both a 55-inch Living Room Smart TV and a separate 43-inch Bedroom Smart TV, you can stream movies and play PS5 simultaneously without ever fighting over the remote.",
      bed_setup: "Full Double Bed + Sofa Bed",
      check_in_time: "4:00 PM",
      check_out_time: "2:00 PM",
      duration_hours: 22,
      weekday_rate: 1800,
      weekend_rate: 2000,
      short_weekday_rate: 1200,
      short_weekend_rate: 1400,
      extra_pax_rate: 300,
      reservation_fee: 1000,
      short_reservation_fee: 500,
      base_capacity: 2,
      max_capacity: 4,
      wifi_info: "Unlimited Woofy Fiber (200 Mbps) + Backup Connection",
      tv_info: "Dual Setup: 55\" Living Room Smart TV + 43\" Bedroom Smart TV",
      karaoke_info: "Soundbar + Two Wireless Karaoke Microphones",
      console_info: "PlayStation 5 with 26 Solo & Co-op Games",
      highlights: [
        "Full Double Bed + Cozy Sofa Bed (Sleeps up to 4)",
        "Dual Smart TVs: 55\" Living Room + 43\" Bedroom (Stream & Game Simultaneously!)",
        "Two Wireless Karaoke Mics + Soundbar",
        "PS5 Console loaded with 26 Solo & Co-op Games",
        "Woofy Fiber 200 Mbps Wi-Fi + Backup Internet",
        "WFH & Student-Friendly Workspace + Wardrobe & Vanity",
        "Complete Kitchen, Unlimited Purified Water, Free Coffee & Snacks",
        "22-Hour Stay (4PM–2PM) or 10-Hour Express Stay Available"
      ],
      amenities: [
        "Air Conditioning",
        "55\" Living Room Smart TV",
        "43\" Bedroom Smart TV",
        "PS5 (26 Games)",
        "2 Wireless Karaoke Mics + Soundbar",
        "200 Mbps Woofy Fiber + Backup",
        "WFH & Study Desk",
        "Wardrobe & Vanity Space",
        "Refrigerator & Microwave",
        "Complete Kitchen Wares & Condiments",
        "Unlimited Purified Drinking Water",
        "Hot & Cold Shower + Bidet",
        "Free Shampoo, Soap, Dental Kit & Tissues",
        "Fresh Towels & Indoor Slippers",
        "Board Games",
        "Free Coffee & Snacks"
      ],
      images: [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=85"
      ]
    }
  ],
  bookings: [],
  blocked_dates: [],
  settings: {
    property_name: "HavenStay Suites",
    property_location: "Metro Residences, near SM Fairview, Central District",
    admin_email: "demo@havenstay.com",
    facebook_url: "https://example.com",
    pool_weekday_rate: 150,
    pool_weekend_rate: 300,
    pool_hours: "6:00 AM – 10:00 PM",
    payment_channels: {
      gcash: {
        enabled: true,
        label: "GCash",
        account_name: "HAVENSTAY SUITES",
        account_number: "0917 888 4269",
        instructions: "Send the non-refundable reservation fee via GCash and upload your screenshot with the 13-digit Reference Number.",
        qr_url: ""
      },
      maya: {
        enabled: true,
        label: "Maya",
        account_name: "HAVENSTAY SUITES",
        account_number: "0917 888 4269",
        instructions: "Send the non-refundable reservation fee via Maya and upload your transaction screenshot.",
        qr_url: ""
      },
      bank: {
        enabled: true,
        label: "Bank Transfer (BDO / BPI)",
        account_name: "HAVENSTAY SUITES",
        account_number: "BDO: 0045-8912-3456 / BPI: 3129-4810-22",
        instructions: "Transfer the reservation fee via InstaPay and upload the confirmation receipt.",
        qr_url: ""
      }
    },
    cloud_config: {
      supabase_url: DEFAULT_SUPABASE_URL,
      supabase_anon_key: DEFAULT_SUPABASE_ANON_KEY,
      resend_api_key: ""
    }
  }
};

class HavenStayBackend {
  constructor() {
    this.state = JSON.parse(JSON.stringify(DEFAULT_DB));
    this.listeners = new Set();
    this.supabase = null;
    this.mode = "local-realtime";
    this.channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("havenstay_realtime_bus") : null;
    this.eventSource = null;

    if (this.channel) {
      this.channel.onmessage = (event) => {
        if (event.data && event.data.type === "STATE_UPDATED") {
          this.refreshState(false, event.data.eventDetail);
        }
      };
    }

    window.addEventListener("storage", (e) => {
      if (e.key === "havenstay_db_cache" && e.newValue) {
        try {
          this.state = JSON.parse(e.newValue);
          this.notifyListeners({ type: "STORAGE_SYNC" });
        } catch (_) {}
      }
    });
  }

  getAdminToken() {
    return sessionStorage.getItem("havenstay_admin_token") || "";
  }

  async init() {
    let loadedFromServer = false;
    try {
      const res = await fetch("/api/state", {
        cache: "no-store",
        headers: this.getAdminToken() ? { "X-Admin-Token": this.getAdminToken() } : {}
      });
      if (res.ok) {
        const serverData = await res.json();
        this.state = serverData;
        localStorage.setItem("havenstay_db_cache", JSON.stringify(this.state));
        loadedFromServer = true;
        this.connectSSE();
      }
    } catch (_) {}

    if (!loadedFromServer) {
      const cached = localStorage.getItem("havenstay_db_cache");
      if (cached) {
        try {
          this.state = JSON.parse(cached);
        } catch (_) {}
      } else {
        localStorage.setItem("havenstay_db_cache", JSON.stringify(this.state));
      }
    }

    // Ensure 10hr defaults exist on all units
    for (const u of this.state.units || []) {
      if (!u.short_weekday_rate) u.short_weekday_rate = 1200;
      if (!u.short_weekend_rate) u.short_weekend_rate = 1400;
      if (!u.short_reservation_fee) u.short_reservation_fee = 500;
    }

    if (!this.state.settings) {
      this.state.settings = JSON.parse(JSON.stringify(DEFAULT_DB.settings));
    }
    if (!this.state.settings.cloud_config) {
      this.state.settings.cloud_config = {
        supabase_url: DEFAULT_SUPABASE_URL,
        supabase_anon_key: DEFAULT_SUPABASE_ANON_KEY,
        resend_api_key: ""
      };
    }

    const savedCloud = localStorage.getItem("havenstay_cloud_config");
    if (savedCloud) {
      try {
        const parsed = JSON.parse(savedCloud);
        if (parsed.supabase_url && parsed.supabase_anon_key) {
          this.state.settings.cloud_config = parsed;
        }
      } catch (_) {}
    }

    // Always fall back to the built-in Supabase project credentials if empty in cache
    if (!this.state.settings.cloud_config.supabase_url) {
      this.state.settings.cloud_config.supabase_url = DEFAULT_SUPABASE_URL;
    }
    if (!this.state.settings.cloud_config.supabase_anon_key) {
      this.state.settings.cloud_config.supabase_anon_key = DEFAULT_SUPABASE_ANON_KEY;
    }

    const cfg = this.state.settings.cloud_config;
    if (cfg && cfg.supabase_url && cfg.supabase_anon_key && window.supabase) {
      await this.connectSupabase(cfg.supabase_url, cfg.supabase_anon_key);
    }

    this.notifyListeners({ type: "INIT" });
    return this.state;
  }

  // ==========================================================================
  // ADMIN SECURITY & AUTHENTICATION
  // ==========================================================================
  async loginAdmin(email, password) {
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.token) {
          sessionStorage.setItem("havenstay_admin_token", data.token);
          sessionStorage.setItem("havenstay_admin_email", email);
          await this.refreshState(false);
          return { ok: true };
        }
        return { ok: false, error: data.error || "Invalid credentials" };
      }

      // If server returned 401, 404, or 405, check client-side stored credentials
      // (Allows admin to change email/password dynamically in dashboard without needing redeploy)
      const clientAuth = this.clientSideLoginAdmin(email, password);
      if (clientAuth.ok) {
        return clientAuth;
      }

      const errData = await res.json().catch(() => ({}));
      return { ok: false, error: errData.error || "Invalid admin email or password." };
    } catch (_) {
      // Network or offline fallback
      return this.clientSideLoginAdmin(email, password);
    }
  }

  clientSideLoginAdmin(email, password) {
    const expectedEmail = (
      localStorage.getItem("havenstay_local_admin_email") ||
      this.state.settings?.admin_email ||
      "demo@havenstay.com"
    ).trim().toLowerCase();
    const expectedPass = localStorage.getItem("havenstay_local_admin_pass") || "12345";

    if ((email || "").trim().toLowerCase() === expectedEmail && (password || "").trim() === expectedPass) {
      const token = "adm_local_" + Date.now() + "_" + Math.random().toString(36).substring(2);
      sessionStorage.setItem("havenstay_admin_token", token);
      sessionStorage.setItem("havenstay_admin_email", email);
      return { ok: true };
    }
    return { ok: false, error: "Invalid admin email or password." };
  }

  async verifyAdminSession() {
    const token = this.getAdminToken();
    if (!token) return false;
    try {
      const res = await fetch("/api/admin/verify", {
        method: "GET",
        headers: { "X-Admin-Token": token }
      });
      if (res.ok) {
        const data = await res.json();
        return Boolean(data.ok);
      }
      if (res.status === 404) {
        return Boolean(token && (token.startsWith("adm_") || token.startsWith("local-tok-") || token.length >= 20));
      }
      return false;
    } catch (_) {
      return Boolean(token && (token.startsWith("adm_") || token.startsWith("local-tok-") || token.length >= 20));
    }
  }

  async changeAdminCredentials(currentPassword, newPassword, newEmail) {
    const token = this.getAdminToken();
    const cleanEmail = (newEmail || "").trim().toLowerCase();
    const cleanNewPass = (newPassword || "").trim();
    const expectedPass = localStorage.getItem("havenstay_local_admin_pass") || "12345";

    let serverOk = false;
    let serverError = null;

    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": token
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: cleanNewPass,
          new_email: cleanEmail
        })
      });
      if (res.ok) {
        serverOk = true;
      } else {
        const data = await res.json().catch(() => ({}));
        serverError = data.error;
      }
    } catch (_) {}

    // Verify current password locally if server check was unavailable or failed
    if (!serverOk) {
      if ((currentPassword || "").trim() !== expectedPass) {
        return { ok: false, error: serverError || "Current password did not match." };
      }
    }

    if (cleanEmail) {
      localStorage.setItem("havenstay_local_admin_email", cleanEmail);
      sessionStorage.setItem("havenstay_admin_email", cleanEmail);
      if (this.state.settings) {
        this.state.settings.admin_email = cleanEmail;
      }
    }
    if (cleanNewPass) {
      localStorage.setItem("havenstay_local_admin_pass", cleanNewPass);
    }

    await this.updateSettings({
      admin_email: cleanEmail || this.state.settings?.admin_email || "demo@havenstay.com"
    });

    return { ok: true };
  }

  async changeAdminPassword(currentPassword, newPassword, newEmail) {
    return this.changeAdminCredentials(currentPassword, newPassword, newEmail);
  }

  logoutAdmin() {
    sessionStorage.removeItem("havenstay_admin_token");
    sessionStorage.removeItem("havenstay_admin_email");
  }

  // ==========================================================================
  // REALTIME SYNC (SSE + SUPABASE)
  // ==========================================================================
  connectSSE() {
    if (this.eventSource) return;
    try {
      this.eventSource = new EventSource("/api/events");
      this.eventSource.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload.type !== "HEARTBEAT") {
            this.refreshState(false, payload);
          }
        } catch (_) {}
      };
    } catch (_) {}
  }

  async connectSupabase(url, anonKey) {
    try {
      this.supabase = window.supabase.createClient(url, anonKey);
      const { data: unitsData, error: unitsErr } = await this.supabase.from("units").select("*");
      if (!unitsErr && unitsData) {
        if (unitsData.length === 0) {
          await this.seedSupabase();
        } else {
          await this.pullFromSupabase();
        }
        this.mode = "supabase-cloud";

        this.supabase
          .channel("havenstay-realtime-channel")
          .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, async (payload) => {
            await this.pullFromSupabase();
            this.notifyListeners({
              type: payload.eventType === "INSERT" ? "NEW_BOOKING" : "BOOKING_UPDATED",
              booking: payload.new
            });
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "blocked_dates" }, async () => {
            await this.pullFromSupabase();
            this.notifyListeners({ type: "BLOCKED_DATES_UPDATED" });
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "units" }, async () => {
            await this.pullFromSupabase();
            this.notifyListeners({ type: "UNITS_UPDATED" });
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "settings" }, async () => {
            await this.pullFromSupabase();
            this.notifyListeners({ type: "SETTINGS_UPDATED" });
          })
          .subscribe();
        return { ok: true };
      }
      return { ok: false, error: unitsErr?.message || "Could not query units table." };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async seedSupabase() {
    if (!this.supabase) return;
    for (const u of this.state.units) {
      const { badge, ...unitRow } = u;
      await this.supabase.from("units").upsert(unitRow);
    }
    await this.supabase.from("settings").upsert({
      id: "default",
      property_name: this.state.settings.property_name,
      property_location: this.state.settings.property_location,
      admin_email: this.state.settings.admin_email,
      facebook_url: this.state.settings.facebook_url,
      pool_weekday_rate: this.state.settings.pool_weekday_rate,
      pool_weekend_rate: this.state.settings.pool_weekend_rate,
      payment_channels: this.state.settings.payment_channels
    });
  }

  async pullFromSupabase() {
    if (!this.supabase) return;
    const [uRes, bRes, blkRes, sRes] = await Promise.all([
      this.supabase.from("units").select("*").order("id"),
      this.supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      this.supabase.from("blocked_dates").select("*").order("start_date"),
      this.supabase.from("settings").select("*").eq("id", "default").maybeSingle()
    ]);

    if (uRes.data && uRes.data.length > 0) {
      this.state.units = uRes.data
        .map((u) => {
          const defUnit = DEFAULT_DB.units.find((d) => d.id === u.id);
          return {
            ...(defUnit || {}),
            ...u,
            name: u.id === "suite-b" ? "Suite B" : (u.name || defUnit?.name),
            badge: u.badge || defUnit?.badge || u.name
          };
        })
        // Keep Suite A first, Suite B second (Supabase orders by id alphabetically)
        .sort((a, b) => (a.id === "suite-a" ? -1 : b.id === "suite-a" ? 1 : 0));
    }
    if (bRes.data) this.state.bookings = bRes.data;
    if (blkRes.data) this.state.blocked_dates = blkRes.data;
    if (sRes.data) {
      this.state.settings = { ...this.state.settings, ...sRes.data };
    }
    localStorage.setItem("havenstay_db_cache", JSON.stringify(this.state));
  }

  async refreshState(broadcast = false, eventDetail = null) {
    if (this.mode === "supabase-cloud" && this.supabase) {
      await this.pullFromSupabase();
    } else {
      try {
        const res = await fetch("/api/state", {
          cache: "no-store",
          headers: this.getAdminToken() ? { "X-Admin-Token": this.getAdminToken() } : {}
        });
        if (res.ok) {
          this.state = await res.json();
          localStorage.setItem("havenstay_db_cache", JSON.stringify(this.state));
        }
      } catch (_) {
        const cached = localStorage.getItem("havenstay_db_cache");
        if (cached) this.state = JSON.parse(cached);
      }
    }
    this.notifyListeners(eventDetail || { type: "REFRESH" });
    if (broadcast && this.channel) {
      this.channel.postMessage({ type: "STATE_UPDATED", eventDetail });
    }
  }

  async persistState(eventDetail = { type: "UPDATED" }, isPublicBooking = false) {
    localStorage.setItem("havenstay_db_cache", JSON.stringify(this.state));
    try {
      const headers = { "Content-Type": "application/json" };
      if (this.getAdminToken()) {
        headers["X-Admin-Token"] = this.getAdminToken();
      }
      await fetch(isPublicBooking ? "/api/bookings" : "/api/state", {
        method: "POST",
        headers,
        body: JSON.stringify(
          isPublicBooking
            ? { booking: eventDetail.booking }
            : { state: this.state, event: eventDetail }
        )
      });
    } catch (_) {}

    if (this.channel) {
      this.channel.postMessage({ type: "STATE_UPDATED", eventDetail });
    }
    this.notifyListeners(eventDetail);
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners(eventDetail) {
    for (const cb of this.listeners) {
      try {
        cb(this.state, eventDetail);
      } catch (e) {
        console.error(e);
      }
    }
  }

  // ==========================================================================
  // DATE & PRICING ENGINE (22-HOUR & 10-HOUR STAYS)
  // ==========================================================================

  /**
   * Computes Check-Out time 10 hours after a given 24h hour integer (e.g. 14 -> "4:00 PM" or "12:00 AM")
   */
  formatHour12(hour24) {
    const h = ((hour24 % 24) + 24) % 24;
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:00 ${ampm}`;
  }

  get10HrSchedule(startHour24) {
    const startH = Number(startHour24);
    const endH = startH + 10;
    const checkInFormatted = this.formatHour12(startH);
    const checkOutFormatted =
      endH >= 24 ? `${this.formatHour12(endH)} (Next Day)` : this.formatHour12(endH);
    return {
      checkInTime: checkInFormatted,
      checkOutTime: checkOutFormatted
    };
  }

  getDateStatus(unitId, dateStr) {
    for (const blk of this.state.blocked_dates) {
      if (blk.unit_id === unitId) {
        if (dateStr >= blk.start_date && dateStr < blk.end_date) {
          return { status: "blocked", detail: blk };
        }
      }
    }

    for (const bk of this.state.bookings) {
      if (bk.unit_id === unitId && (bk.status === "approved" || bk.status === "pending")) {
        if (dateStr >= bk.check_in && dateStr < bk.check_out) {
          return {
            status: bk.status === "approved" ? "booked" : "pending",
            detail: bk
          };
        }
      }
    }

    return { status: "available", detail: null };
  }

  isRangeAvailable(unitId, checkInStr, checkOutStr) {
    if (!checkInStr || !checkOutStr || checkOutStr <= checkInStr) return false;
    const nights = this.getDatesBetween(checkInStr, checkOutStr);
    for (const d of nights) {
      const st = this.getDateStatus(unitId, d);
      if (st.status !== "available") return false;
    }
    return true;
  }

  getDatesBetween(startStr, endStr) {
    const dates = [];
    const curr = new Date(startStr + "T00:00:00");
    const end = new Date(endStr + "T00:00:00");
    while (curr < end) {
      const y = curr.getFullYear();
      const m = String(curr.getMonth() + 1).padStart(2, "0");
      const d = String(curr.getDate()).padStart(2, "0");
      dates.push(`${y}-${m}-${d}`);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  }

  addOneDay(dateStr) {
    const dt = new Date(dateStr + "T00:00:00");
    dt.setDate(dt.getDate() + 1);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  /**
   * Calculates quote for both '22hr' and '10hr' stays
   */
  calculateQuote(unitId, checkInStr, checkOutStr, pax = 2, poolAccess = false, poolPax = 2, stayType = "22hr") {
    const unit = this.state.units.find((u) => u.id === unitId) || this.state.units[0];
    if (!checkInStr) return null;

    if (stayType === "10hr") {
      const dt = new Date(checkInStr + "T00:00:00");
      const dow = dt.getDay();
      const isWeekend = dow === 5 || dow === 6 || dow === 0;
      const roomSubtotal = isWeekend
        ? Number(unit.short_weekend_rate || 1400)
        : Number(unit.short_weekday_rate || 1200);

      const extraGuests = Math.max(0, Number(pax) - Number(unit.base_capacity || 2));
      const extraPaxFee = extraGuests * Number(unit.extra_pax_rate || 300);

      const poolRatePerHead = isWeekend
        ? Number(this.state.settings.pool_weekend_rate || 300)
        : Number(this.state.settings.pool_weekday_rate || 150);
      const poolFee = poolAccess && poolPax > 0 ? poolPax * poolRatePerHead : 0;

      const totalPrice = roomSubtotal + extraPaxFee + poolFee;
      const reservationFee = Number(unit.short_reservation_fee || 500);
      const balanceDue = Math.max(0, totalPrice - reservationFee);

      return {
        unit,
        stayType: "10hr",
        nights: 1,
        weekdayNights: isWeekend ? 0 : 1,
        weekendNights: isWeekend ? 1 : 0,
        roomSubtotal,
        extraGuests,
        extraPaxFee,
        poolAccess,
        poolPax: poolAccess ? poolPax : 0,
        poolRatePerHead,
        poolFee,
        totalPrice,
        reservationFee,
        balanceDue
      };
    }

    // 22-Hour Overnight Stay (1 or more nights)
    if (!checkOutStr || checkOutStr <= checkInStr) return null;

    const nightDates = this.getDatesBetween(checkInStr, checkOutStr);
    let weekdayNights = 0;
    let weekendNights = 0;
    let roomSubtotal = 0;

    for (const dStr of nightDates) {
      const dt = new Date(dStr + "T00:00:00");
      const dow = dt.getDay();
      const isWeekend = dow === 5 || dow === 6 || dow === 0;
      if (isWeekend) {
        weekendNights++;
        roomSubtotal += Number(unit.weekend_rate || 2000);
      } else {
        weekdayNights++;
        roomSubtotal += Number(unit.weekday_rate || 1800);
      }
    }

    const nights = nightDates.length;
    const extraGuests = Math.max(0, Number(pax) - Number(unit.base_capacity || 2));
    const extraPaxFee = extraGuests * Number(unit.extra_pax_rate || 300) * nights;

    const isWeekendStay = weekendNights > 0;
    const poolRatePerHead = isWeekendStay
      ? Number(this.state.settings.pool_weekend_rate || 300)
      : Number(this.state.settings.pool_weekday_rate || 150);
    const poolFee = poolAccess && poolPax > 0 ? poolPax * poolRatePerHead : 0;

    const totalPrice = roomSubtotal + extraPaxFee + poolFee;
    const reservationFee = Number(unit.reservation_fee || 1000);
    const balanceDue = Math.max(0, totalPrice - reservationFee);

    return {
      unit,
      stayType: "22hr",
      nights,
      weekdayNights,
      weekendNights,
      roomSubtotal,
      extraGuests,
      extraPaxFee,
      poolAccess,
      poolPax: poolAccess ? poolPax : 0,
      poolRatePerHead,
      poolFee,
      totalPrice,
      reservationFee,
      balanceDue
    };
  }

  // ==========================================================================
  // MUTATIONS (Create Booking, 1-Click Block/Unblock, Settings)
  // ==========================================================================

  async createBooking(payload) {
    if (!this.isRangeAvailable(payload.unit_id, payload.check_in, payload.check_out)) {
      throw new Error("One or more selected dates were just booked or blocked. Please select different dates.");
    }

    const refCode = "ICNZ-" + Math.floor(1000 + Math.random() * 9000);
    const newBooking = {
      id: "bk-" + Date.now(),
      reference_code: refCode,
      stay_type: payload.stay_type || "22hr",
      check_in_time: payload.check_in_time || "2:00 PM",
      check_out_time: payload.check_out_time || "12:00 NN",
      ...payload,
      status: "pending",
      balance_paid: false,
      created_at: new Date().toISOString()
    };

    if (this.mode === "supabase-cloud" && this.supabase) {
      const { error } = await this.supabase.from("bookings").insert(newBooking);
      if (error) throw new Error(error.message);
      await this.pullFromSupabase();
      this.notifyListeners({ type: "NEW_BOOKING", booking: newBooking });
    } else {
      this.state.bookings.unshift(newBooking);
      await this.persistState({ type: "NEW_BOOKING", booking: newBooking }, true);
    }

    try {
      await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "NEW_BOOKING_REQUEST",
          booking: newBooking,
          admin_email: this.state.settings.admin_email,
          resend_api_key: this.state.settings?.cloud_config?.resend_api_key || ""
        })
      });
    } catch (_) {}

    return newBooking;
  }

  async updateBookingStatus(bookingId, newStatus) {
    const idx = this.state.bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) return null;

    this.state.bookings[idx].status = newStatus;
    this.state.bookings[idx].updated_at = new Date().toISOString();
    const updated = this.state.bookings[idx];

    if (this.mode === "supabase-cloud" && this.supabase) {
      await this.supabase.from("bookings").update({ status: newStatus }).eq("id", bookingId);
      await this.pullFromSupabase();
      this.notifyListeners({ type: "BOOKING_STATUS_CHANGED", booking: updated });
    } else {
      await this.persistState({ type: "BOOKING_STATUS_CHANGED", booking: updated });
    }
    return updated;
  }

  async toggleBalancePaid(bookingId) {
    const idx = this.state.bookings.findIndex((b) => b.id === bookingId);
    if (idx === -1) return null;

    const nextVal = !this.state.bookings[idx].balance_paid;
    this.state.bookings[idx].balance_paid = nextVal;

    if (this.mode === "supabase-cloud" && this.supabase) {
      await this.supabase.from("bookings").update({ balance_paid: nextVal }).eq("id", bookingId);
      await this.pullFromSupabase();
      this.notifyListeners({ type: "BOOKING_UPDATED", booking: this.state.bookings[idx] });
    } else {
      await this.persistState({ type: "BOOKING_UPDATED", booking: this.state.bookings[idx] });
    }
    return this.state.bookings[idx];
  }

  async deleteBooking(bookingId) {
    this.state.bookings = this.state.bookings.filter((b) => b.id !== bookingId);
    if (this.mode === "supabase-cloud" && this.supabase) {
      await this.supabase.from("bookings").delete().eq("id", bookingId);
      await this.pullFromSupabase();
      this.notifyListeners({ type: "BOOKING_DELETED", bookingId });
    } else {
      await this.persistState({ type: "BOOKING_DELETED", bookingId });
    }
  }

  /**
   * Groups a list of YYYY-MM-DD days into contiguous [start, end) ranges.
   */
  mergeDaysToRanges(days) {
    const sorted = Array.from(new Set(days)).sort();
    const ranges = [];
    let start = null;
    let prev = null;
    for (const d of sorted) {
      if (start === null) {
        start = d;
      } else if (d !== this.addOneDay(prev)) {
        ranges.push({ start, end: this.addOneDay(prev) });
        start = d;
      }
      prev = d;
    }
    if (start !== null) ranges.push({ start, end: this.addOneDay(prev) });
    return ranges;
  }

  newBlockId(i = 0) {
    return "blk-" + Date.now() + "-" + i + "-" + Math.random().toString(36).slice(2, 6);
  }

  /**
   * Mark dates UNAVAILABLE for a unit (admin calendar).
   * Returns { ok, count, error }.
   */
  async batchBlockDates(unitId, dateStrings, reason = "Unavailable") {
    const freeDays = (dateStrings || []).filter(
      (d) => this.getDateStatus(unitId, d).status === "available"
    );
    if (freeDays.length === 0) return { ok: true, count: 0 };

    const nowIso = new Date().toISOString();
    const newBlocks = this.mergeDaysToRanges(freeDays).map((r, i) => ({
      id: this.newBlockId(i),
      unit_id: unitId,
      start_date: r.start,
      end_date: r.end,
      reason: reason || "Unavailable",
      created_at: nowIso
    }));

    if (this.mode === "supabase-cloud" && this.supabase) {
      const { error } = await this.supabase.from("blocked_dates").insert(newBlocks);
      if (error) {
        console.error("Block dates failed:", error);
        await this.pullFromSupabase();
        this.notifyListeners({ type: "BLOCKED_DATE_ERROR" });
        return { ok: false, error: error.message || "Could not save unavailable dates." };
      }
      await this.pullFromSupabase();
      this.notifyListeners({ type: "BLOCKED_DATE_ADDED", count: freeDays.length });
    } else {
      this.state.blocked_dates.push(...newBlocks);
      await this.persistState({ type: "BLOCKED_DATE_ADDED", count: freeDays.length });
    }
    return { ok: true, count: freeDays.length };
  }

  /**
   * Mark dates AVAILABLE again for a unit (admin calendar).
   * - Trims/splits any blocked range that overlaps the chosen dates.
   * - Also clears any leftover pending/approved bookings on those dates
   *   (the booking feature was removed, so they only cause "stuck" unavailable dates).
   * Returns { ok, count, error }.
   */
  async batchUnblockDates(unitId, dateStrings) {
    const toRemove = new Set(dateStrings || []);
    if (toRemove.size === 0) return { ok: true, count: 0 };

    // 1) Blocked ranges that overlap -> delete them, re-insert the leftover pieces
    const affectedBlockIds = [];
    const leftoverDays = [];
    const reasonByDay = {};
    for (const blk of this.state.blocked_dates) {
      if (blk.unit_id !== unitId) continue;
      const days = this.getDatesBetween(blk.start_date, blk.end_date);
      if (!days.some((d) => toRemove.has(d))) continue;
      affectedBlockIds.push(blk.id);
      for (const d of days) {
        if (!toRemove.has(d)) {
          leftoverDays.push(d);
          reasonByDay[d] = blk.reason || "Unavailable";
        }
      }
    }

    const nowIso = new Date().toISOString();
    const leftoverBlocks = this.mergeDaysToRanges(leftoverDays).map((r, i) => ({
      id: this.newBlockId(i),
      unit_id: unitId,
      start_date: r.start,
      end_date: r.end,
      reason: reasonByDay[r.start] || "Unavailable",
      created_at: nowIso
    }));

    // 2) Leftover bookings that overlap the dates
    const affectedBookingIds = (this.state.bookings || [])
      .filter((bk) => {
        if (bk.unit_id !== unitId) return false;
        if (bk.status !== "approved" && bk.status !== "pending") return false;
        return this.getDatesBetween(bk.check_in, bk.check_out).some((d) => toRemove.has(d));
      })
      .map((bk) => bk.id);

    if (this.mode === "supabase-cloud" && this.supabase) {
      let error = null;

      if (affectedBlockIds.length > 0) {
        const r = await this.supabase.from("blocked_dates").delete().in("id", affectedBlockIds);
        error = r.error;
      }
      if (!error && leftoverBlocks.length > 0) {
        const r = await this.supabase.from("blocked_dates").insert(leftoverBlocks);
        error = r.error;
      }
      if (!error && affectedBookingIds.length > 0) {
        const r = await this.supabase.from("bookings").delete().in("id", affectedBookingIds);
        error = r.error;
      }

      if (error) {
        console.error("Unblock dates failed:", error);
        await this.pullFromSupabase();
        this.notifyListeners({ type: "BLOCKED_DATE_ERROR" });
        return { ok: false, error: error.message || "Could not mark dates available." };
      }
      await this.pullFromSupabase();
      this.notifyListeners({ type: "BLOCKED_DATE_REMOVED" });
    } else {
      const affectedSet = new Set(affectedBlockIds);
      this.state.blocked_dates = this.state.blocked_dates
        .filter((b) => !affectedSet.has(b.id))
        .concat(leftoverBlocks);
      const bkSet = new Set(affectedBookingIds);
      this.state.bookings = (this.state.bookings || []).filter((b) => !bkSet.has(b.id));
      await this.persistState({ type: "BLOCKED_DATE_REMOVED" });
    }
    return { ok: true, count: toRemove.size };
  }

  async updateUnit(unitId, updatedFields) {
    const idx = this.state.units.findIndex((u) => u.id === unitId);
    if (idx === -1) return null;

    this.state.units[idx] = { ...this.state.units[idx], ...updatedFields };
    if (this.mode === "supabase-cloud" && this.supabase) {
      const { badge, ...dbFields } = updatedFields;
      await this.supabase.from("units").update(dbFields).eq("id", unitId);
      await this.pullFromSupabase();
      this.notifyListeners({ type: "UNIT_UPDATED", unit: this.state.units[idx] });
    } else {
      await this.persistState({ type: "UNIT_UPDATED", unit: this.state.units[idx] });
    }
    return this.state.units[idx];
  }

  async updateSettings(newSettings) {
    this.state.settings = {
      ...this.state.settings,
      ...newSettings
    };
    if (newSettings.cloud_config) {
      localStorage.setItem("havenstay_cloud_config", JSON.stringify(newSettings.cloud_config));
    }

    if (this.mode === "supabase-cloud" && this.supabase) {
      await this.supabase.from("settings").upsert({
        id: "default",
        property_name: this.state.settings.property_name,
        property_location: this.state.settings.property_location,
        admin_email: this.state.settings.admin_email,
        facebook_url: this.state.settings.facebook_url,
        pool_weekday_rate: this.state.settings.pool_weekday_rate,
        pool_weekend_rate: this.state.settings.pool_weekend_rate,
        payment_channels: this.state.settings.payment_channels
      });
      await this.pullFromSupabase();
      this.notifyListeners({ type: "SETTINGS_UPDATED" });
    } else {
      await this.persistState({ type: "SETTINGS_UPDATED" });
    }
    return this.state.settings;
  }
}

window.havenStayDB = new HavenStayBackend();

/**
 * Portfolio Demo Mode handler for the floating "Book Now!" Messenger button.
 * Displays a friendly toast notification instead of opening an external client link.
 */
window.showDemoMessengerNotice = function () {
  let toast = document.getElementById("demo-messenger-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "demo-messenger-toast";
    toast.className =
      "fixed bottom-20 right-5 sm:right-6 z-50 max-w-xs sm:max-w-sm bg-stone-900 text-white px-4 py-3.5 rounded-2xl shadow-2xl border border-white/15 flex items-start gap-3 text-xs sm:text-sm transition-all duration-300 opacity-0 translate-y-2";
    toast.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-[#0084FF] text-white flex items-center justify-center shrink-0 mt-0.5">
        <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.91 1.455 5.518 3.735 7.184V22l3.415-1.874c.905.251 1.865.388 2.85.388 5.523 0 10-4.145 10-9.256C22 6.145 17.523 2 12 2zm1.066 12.443l-2.556-2.727-4.988 2.727 5.485-5.824 2.62 2.727 4.924-2.727-5.485 5.824z"/>
        </svg>
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-bold text-white leading-snug">Demo Mode: Opens Messenger Chat</p>
        <p class="text-stone-300 text-[11px] sm:text-xs mt-0.5 leading-relaxed">In a live client deployment, this button launches the property's Facebook Messenger booking chat.</p>
      </div>
      <button type="button" onclick="this.parentElement.remove()" class="text-stone-400 hover:text-white text-xs font-bold px-1 cursor-pointer">&times;</button>
    `;
    document.body.appendChild(toast);
  }

  requestAnimationFrame(() => {
    toast.classList.remove("opacity-0", "translate-y-2");
  });

  clearTimeout(window._demoMessengerTimer);
  window._demoMessengerTimer = setTimeout(() => {
    const el = document.getElementById("demo-messenger-toast");
    if (el) {
      el.classList.add("opacity-0", "translate-y-2");
      setTimeout(() => el.remove(), 300);
    }
  }, 4200);
};
