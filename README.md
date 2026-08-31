# Campus Lost-ID Reporting & AI Auto-Matching System

A full-stack, cloud-based application built for college campuses to streamline lost student ID card reporting, verification, and recovery. Powered by **Google Cloud Platform (GCP) Cloud Vision API**, **Cloud Run**, **Firestore**, and **Firebase Authentication**.

---

## 🌟 Key Features

1. **GCP Cloud Vision OCR & Auto-Matching**: Automatically scans uploaded photos of found ID cards, extracts text (Roll Number, Student Name, Department), and cross-references against open lost reports using fuzzy string similarity.
2. **Campus Domain Auth**: Restricts student registration to verified college email domains (`@campus.edu`).
3. **Public Samaritan Found ID Form**: Open access form allowing anyone on campus to quickly upload a found ID card photo without logging in.
4. **Student Portal**: Track lost ID status, view active match notifications with confidence scores, and mark cards as claimed.
5. **Campus Security Admin Dashboard**: Real-time management interface with analytics charts (resolution rate %, location heatmaps, average time-to-match), manual match approval/rejection, and inventory controls.
6. **Automated Notifications**: Dispatches SendGrid email alerts to students when a high-confidence match (≥50%) is detected.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (React), Tailwind CSS, Lucide Icons, Recharts Analytics, Framer Motion.
- **Backend API**: Node.js, Express, Multer, String-Similarity engine, containerized with Docker for GCP Cloud Run.
- **Database**: Google Cloud Firestore (NoSQL document store).
- **Authentication**: Firebase Authentication (Email/Password with domain restriction).
- **Storage**: Google Cloud Storage (GCS) for secure ID photo uploads.
- **AI/OCR**: Google Cloud Vision API (`textDetection`).
- **Cloud Functions**: Firebase / GCP Cloud Functions v2 for background Firestore write triggers.

---

## 📁 Repository Directory Structure

```
campus-lost-id/
├── backend/                  # Node.js Express API Server
│   ├── src/
│   │   ├── config/           # Firebase admin & GCP config
│   │   ├── routes/           # API routes (reports, matches, analytics)
│   │   ├── services/         # Storage, Cloud Vision OCR, Matching & Email services
│   │   ├── app.js
│   │   └── server.js
│   ├── Dockerfile            # Container configuration for Cloud Run
│   └── package.json
├── frontend/                 # Next.js App Router Frontend
│   ├── src/
│   │   ├── app/              # App router pages (Auth, Lost, Found, Dashboards)
│   │   ├── components/       # Shared UI components (Navbar, Cards, Charts)
│   │   ├── lib/              # Firebase & API client helpers
│   │   └── styles/
│   └── package.json
├── functions/                # Cloud Functions v2 for Firestore Triggers
│   ├── index.js
│   └── package.json
├── scripts/
│   └── seed.js               # Demo data pre-population script
├── firestore.rules           # Security rules for Cloud Firestore
├── firebase.json             # Firebase Hosting & Functions config
├── .env.example              # Environment variables template
└── README.md
```

---

## 🚀 Local Quickstart Guide

### 1. Prerequisites
- Node.js v20+ installed
- NPM v10+

### 2. Environment Setup
Copy `.env.example` to `backend/.env` and `frontend/.env.local`:
```bash
cp .env.example backend/.env
```

### 3. Start Backend Server
```bash
cd backend
npm install
npm run dev
# Server will start on http://localhost:8080
```

### 4. Start Frontend Application
```bash
cd frontend
npm install
npm run dev
# Next.js will start on http://localhost:3000
```

### 5. Seed Sample Demo Data
In a separate terminal:
```bash
node scripts/seed.js
```

---

## ☁️ GCP & Firebase Cloud Deployment Guide

### Phase A: GCP Project Setup
1. Create a GCP Project and enable billing:
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   ```
2. Enable required GCP Cloud APIs:
   ```bash
   gcloud services enable vision.googleapis.com \
                          run.googleapis.com \
                          containerregistry.googleapis.com \
                          firestore.googleapis.com \
                          storage.googleapis.com
   ```
3. Create Cloud Storage Bucket for ID Photos:
   ```bash
   gsutil mb -l us-central1 gs://campus-lost-id-photos
   ```

### Phase B: Deploy Backend to GCP Cloud Run
1. Build and submit Docker container image to Artifact Registry / GCR:
   ```bash
   gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/campus-lost-id-backend ./backend
   ```
2. Deploy to Cloud Run:
   ```bash
   gcloud run deploy campus-lost-id-backend \
     --image gcr.io/YOUR_PROJECT_ID/campus-lost-id-backend \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars GCS_BUCKET_NAME=campus-lost-id-photos,SENDGRID_API_KEY=YOUR_KEY
   ```

### Phase C: Deploy Frontend to Firebase Hosting
1. Login to Firebase CLI:
   ```bash
   npx firebase-tools login
   ```
2. Deploy Security Rules & Frontend:
   ```bash
   npx firebase-tools deploy --only firestore:rules,hosting
   ```

---

## 🧪 Demo & Test Walkthrough

1. **Student Loss Report**: Navigate to `http://localhost:3000/report-lost`, enter Name: `Alex Rivers`, Roll Number: `2024CS101`, Location: `Central Library`.
2. **Public Found Report**: Navigate to `http://localhost:3000/report-found`, upload an ID card photo or submit reporter name `Alex Rivers` with Roll No `2024CS101`.
3. **AI OCR Extraction**: The backend automatically runs Cloud Vision text detection, extracts `2024CS101`, and matches it against Alex's report.
4. **Admin Dashboard**: Open `http://localhost:3000/dashboard/admin` to review the 95% confidence score match and click **Approve**.
5. **Student Portal**: Open `http://localhost:3000/dashboard/student` to view match confirmation and click **Claim My ID**.
