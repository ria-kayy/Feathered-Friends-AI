import os
import io
import json
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms, models
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

MODEL_PATH = "bird_resnet50.pth"
SPECIES_PATH = "species_names.json"
MAX_FILE_SIZE_MB = 5
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

app = FastAPI(title="Bird Species Classifier API (CUB-200-2011 · ResNet18)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

with open(SPECIES_PATH, "r") as f:
    SPECIES_NAMES = json.load(f)

NUM_CLASSES = len(SPECIES_NAMES)

model = models.resnet50(weights=None)
model.fc = nn.Linear(model.fc.in_features, NUM_CLASSES)
model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model = model.to(DEVICE)
model.eval()

# CenterCrop preserves the bird's real shape instead of squishing it
preprocess = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

@app.get("/")
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model": "ResNet18",
        "dataset": "CUB-200-2011",
        "num_species": NUM_CLASSES,
        "device": str(DEVICE),
    }

@app.post("/predict")
async def predict_top3(file: UploadFile = File(...)):
    filename = file.filename or ""
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Please upload a .jpg, .jpeg, or .png image.",
        )

    contents = await file.read()
    size_mb = len(contents) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"File too large ({size_mb:.2f} MB). Max allowed size is {MAX_FILE_SIZE_MB} MB.",
        )

    try:
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Could not read image file. Please make sure it is a valid photo.",
        )

    # Multi-Crop Test-Time Augmentation (full view + zoomed center view)
    w, h = image.size
    crop_box = (int(w * 0.2), int(h * 0.2), int(w * 0.8), int(h * 0.8))
    zoomed = image.crop(crop_box)

    views = [
        image,
        image.transpose(Image.FLIP_LEFT_RIGHT),
        zoomed,
        zoomed.transpose(Image.FLIP_LEFT_RIGHT),
    ]
    batch = torch.stack([preprocess(v) for v in views]).to(DEVICE)

    with torch.inference_mode():
        logits = model(batch)
        probs = F.softmax(logits, dim=1).mean(dim=0)
        top3_probs, top3_indices = torch.topk(probs, k=min(3, NUM_CLASSES))

    predictions = [
        {
            "species": SPECIES_NAMES[idx.item()],
            "confidence": round(prob.item() * 100, 2),
        }
        for prob, idx in zip(top3_probs, top3_indices)
    ]

    return {
        "status": "ok",
        "predictions": predictions,
    }