# Feathered Friends AI — CUB-200-2011 Bird Species Classifier

An end-to-end deep learning web application that identifies **200 bird species** from uploaded photographs using a fine-tuned **PyTorch ResNet18** model served via **FastAPI** and a tactile, retro field-guide zine frontend.

## Key Features
- **Top-3 Species Prediction:** Returns ranked softmax probabilities to handle visually similar lookalikes.
- **Multi-Crop Test-Time Augmentation (TTA):** Averages predictions across 4 views (original, horizontal flip, zoomed center crop, and zoomed flip) with aspect-ratio-preserving `CenterCrop(224)`.
- **Input Validation:** Enforces `.jpg`, `.jpeg`, and `.png` formats, 5 MB file size limit, and safe RGB conversion for grayscale/RGBA images.
- **Model Diagnostics:** Displays live evaluation metrics and a 200×200 confusion matrix modal loaded directly from Colab training exports.
- **Graceful Fallback:** Automatically runs in `DEMO MODE` with sample birds if the API is unreachable.

## Dataset & Model Performance
- **Dataset:** `Donghyun99/CUB-200-2011` (Hugging Face) — 11,788 images across 200 species (5,994 train / 5,794 test).
- **Architecture:** PyTorch ResNet18 (transfer learning on Google Colab T4 GPU).
- **Evaluation Results:**
  - **Top-1 Accuracy:** 68.17%
  - **Top-3 Accuracy:** 84.95%
  - **Top-5 Accuracy:** 89.51%

## Tech Stack
- **Frontend:** HTML, Tailwind CSS, Vite (`http://localhost:5173`)
- **Backend:** Python, FastAPI, Uvicorn, PyTorch, Torchvision, Pillow (`http://localhost:8000`)

## How to Run Locally

### 1. Start the Backend (FastAPI)
```bash
cd BirdPredictorBackend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload