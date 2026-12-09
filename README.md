# HavenStay Suites — Real-Time Booking Website & Admin Dashboard

Modern, real-time booking platform and multi-unit management dashboard built for **HavenStay Suites** at **Metro Residences, near SM Fairview, Central District**.

---

## ✨ Key Features Included

### 1. Customer Booking Website (`/`)
* **Bright Minimalist Staycation Aesthetic**: Airy alabaster, tropical Metro Residences greens, and warm oak accents.
* **Side-by-Side Unit Showcase (`Suite A` & `Suite B`)**:
  * **Suite A**: Queen Bed + Pull-out Bed • 2:00 PM Check-in / 12:00 NN Check-out (22h) • 55" Smart TV • Platinum Karaoke • PS5 (26 Games) • PLDT Fiber 200Mbps + Backup • Unique Mini Bar.
  * **Suite B**: Full Double + Sofa Bed • 4:00 PM Check-in / 2:00 PM Check-out (22h) • Dual 55" & 43" Smart TVs • 2 Wireless Karaoke Mics • PS5 (26 Games) • Woofy Fiber 200Mbps + Backup.
* **Live Availability Calendar & Smart Nightly Quote Calculator**:
  * Automatically prices **Mon–Thu nights at ₱1,800** and **Fri–Sun nights at ₱2,000** (for 2 Pax).
  * Adds **+₱300 / extra guest / night** up to 4 Pax max.
  * Optional **Swimming Pool Access** toggle (₱150/head weekdays, ₱300/head weekends, 6AM–10PM) and **On-Site Parking** request.
  * Collects **Metro Residences Lobby Companion Full Names** dynamically based on guest count.
  * Displays **GCash**, **Maya**, and **Bank Transfer** payment details for the **₱1,000 Reservation Fee** with screenshot upload.
* **Real-Time Booking Tracker & Guest Pass**:
  * Guests receive a reference code (`HVN-XXXX`) and can track live admin approval and print their SMDC Condo Guest Pass.

### 2. Real-Time Admin Dashboard (`/admin`)
* **Instant Real-Time Request Feed**: New customer bookings appear immediately with an audio chime and toast notification.
* **One-Click Guard Pass Copy**: Formats the guest & companion list ready to send to Metro Residences administration/lobby guard.
* **Zoomable Payment Receipt Inspector**: Inspect uploaded GCash/Maya/Bank screenshots before clicking **Approve** or **Reject**.
* **Multi-Unit Booked vs. Free Calendar**: Side-by-side monthly calendars for **Suite A** and **Suite B**, plus a manual **Date Blocker** and **Direct FB / Walk-in Booking Logger**.
* **Live Editor for Units, Pricing & Payment Accounts**: Update rates, photos, or GCash/Maya/Bank numbers anytime.

---

## 🚀 How to Run Locally Right Now

```powershell
cd HavenStayDemo
python server.py
```

* **Customer Website**: `http://localhost:3000`
* **Admin Dashboard**: `http://localhost:3000/admin`

---

## ☁️ Step-by-Step Free Cloud Backend & Hosting Setup

You can also complete this setup directly inside the **"Backend & Free Deployment Setup"** tab of your Admin Dashboard (`/admin`):

1. **Supabase (100% Free Database & Real-Time Sync)**:
   * Create a free project at [supabase.com](https://supabase.com).
   * Open **SQL Editor** &rarr; paste the contents of [`supabase/schema.sql`](./supabase/schema.sql) &rarr; click **Run**.
   * Copy your **Project URL** and **anon public key** from **Project Settings &rarr; API** and paste them into the Admin Dashboard's **Backend & Free Deployment Setup** tab.
2. **Resend (100% Free Instant Email Notifications — 3,000 emails/mo)**:
   * Create a free account at [resend.com](https://resend.com) and generate an API key (`re_...`).
   * Paste the key into the Admin Dashboard's Cloud Setup tab to receive instant email alerts on your phone whenever a guest requests dates.
3. **Vercel (100% Free Website Hosting)**:
   * Upload the `HavenStayDemo` folder to GitHub and import it into [vercel.com](https://vercel.com) (Hobby Free tier).
