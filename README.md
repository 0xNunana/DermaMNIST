<div align="center">
  <h1>🔬 DermaMNIST AI</h1>
  <p><strong>An educational demo of skin-lesion image classification</strong></p>

  <p>
    <a href="https://pytorch.org/"><img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" alt="PyTorch" /></a>
    <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI" /></a>
    <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
    <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" /></a>
  </p>
</div>

<br />

> **⚠️ Research & Demonstration Only:** This system is an educational benchmark trained on the [MedMNIST v2](https://medmnist.com/) DermaMNIST dataset. It is **not** an FDA-approved medical diagnostic device and must never be used for actual clinical decision-making.

---

## 📖 Overview

DermaMNIST AI is a deployed educational prototype that classifies dermatoscopic images into one of 7 skin-lesion categories. It puts a small model from a summer-school notebook behind a FastAPI service with a Next.js web interface. It is not clinically validated.

### 🧠 Model
- **Input Tensor:** `3 × 28 × 28` (RGB)
- **Architecture:** SimpleCNN, two convolutional blocks and a linear classifier, 7 classes (the code can also load a ResNet18)

The deployed weights are the project's baseline run (5 epochs, seed 0), not its best configuration. Results on the **validation** split:

| Metric | Value |
|---|---|
| Accuracy | 0.700 |
| Balanced accuracy | 0.265 |
| Macro one-vs-rest AUC | 0.880 |

Accuracy is misleading here: about 67% of the images are melanocytic nevi, so always predicting that class would already score about 0.67. Balanced accuracy, the mean recall over the 7 classes, shows how weak the model is on the rarer lesions (always predicting one class would score 0.143).

---

## 🛠️ Architecture & Tech Stack

The application is decoupled into a frontend client and a stateless backend inference API, connected seamlessly via Docker.

### Frontend (`/frontend`)
- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS (Dark HUD / Glassmorphic Aesthetic)
- **Language:** TypeScript
- **Features:** Drag-and-drop file upload, fluid animations, dynamic layout shifts, visual probability distribution bars.

### Backend (`/backend`)
- **Framework:** FastAPI
- **ML Engine:** PyTorch (`torch`, `torchvision`)
- **Features:** Asynchronous request handling, deterministic preprocessing pipeline, CORS configuration, isolated virtual environment (Dockerized).

---

## 🚀 Running Locally

The easiest way to run the entire stack locally is using Docker.

### Prerequisites
- [Docker](https://www.docker.com/products/docker-desktop/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/0xNunana/DermaMNIST.git
   cd DermaMNIST
   ```

2. **Spin up the services:**
   ```bash
   docker-compose up --build
   ```

3. **Access the application:**
   - **Frontend UI:** [http://localhost:3000](http://localhost:3000)
   - **Backend API Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🌍 Deployment Strategy

This repository is structured for effortless cloud deployment using split hosting.

### 1. Backend API (Render / Google Cloud Run)
The backend requires a Docker container environment to serve the PyTorch model.
1. Connect your GitHub repository to [Render](https://render.com/).
2. Create a new **Web Service**.
3. Set the Root Directory to `backend`.
4. Render will automatically build the `Dockerfile` and expose your API.
5. *Note the generated URL (e.g., `https://your-api.onrender.com`).*

### 2. Frontend UI (Vercel)
Next.js applications deploy natively to [Vercel](https://vercel.com/) with zero configuration.
1. Connect your GitHub repository to Vercel.
2. Select the `frontend` folder as the Root Directory.
3. Add the Environment Variable:
   - `NEXT_PUBLIC_API_URL` = `https://your-api.onrender.com`
4. Deploy!

> **Security Tip:** Once the frontend is live, go back to your backend hosting platform and set the `ALLOWED_ORIGINS` environment variable to your frontend's Vercel URL, so that only your site can call the API from a browser. CORS does not stop direct requests, and it does not replace authentication, rate limiting or server-side checks.

---

## 🔬 Supported Lesion Classes
1. Actinic Keratoses and Intraepithelial Carcinoma
2. Basal Cell Carcinoma
3. Benign Keratosis-like Lesions
4. Dermatofibroma
5. Melanoma *(High Risk)*
6. Melanocytic Nevi
7. Vascular Lesions

---

## 🏛️ Research & Attribution

The underlying DermaMNIST model and experimental work were developed as part of a collaborative academic project at the **OTH Regensburg** as part of the **International Summer School 2026: Trustworthy AI – Machine Learning Meets Blockchain** programme, under the supervision of **Tobias Rueckert**.

### Model & Research Contributors
- Sean Chye
- Tan Xian Guang
- Paul Yao Kudaya
- Tan Zheng Liang

### Deployment & Engineering
- Paul Yao Kudaya

> This deployment extends the original collaborative research work with a web interface and model inference service, providing an interactive demonstration of the trained computer vision model.

