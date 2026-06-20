from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import torch
import torchvision.transforms as transforms
from torchvision.models import resnet50, ResNet50_Weights
from PIL import Image
import io
import json
import urllib.request
import os

app = FastAPI(title="Image Prediction API", description="An API to classify images using a pre-trained ResNet50 model.")

# Mount the static directory
os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# --- Model Loading and Initialization ---
# Load the pre-trained ResNet50 model
weights = ResNet50_Weights.DEFAULT
model = resnet50(weights=weights)
model.eval() # Set model to evaluation mode

# Get the preprocessing transforms from the weights
preprocess = weights.transforms()

# Load ImageNet labels
# Download ImageNet class labels
IMAGENET_LABELS_URL = "https://raw.githubusercontent.com/pytorch/hub/master/imagenet_classes.txt"
try:
    with urllib.request.urlopen(IMAGENET_LABELS_URL) as response:
        categories = [s.strip() for s in response.read().decode('utf-8').splitlines()]
except Exception as e:
    print(f"Warning: Failed to load ImageNet labels from URL. Using default fallback. Error: {e}")
    categories = [f"Class {i}" for i in range(1000)] # Fallback

def get_prediction(image_bytes: bytes) -> list[dict]:
    """
    Runs the prediction pipeline on the given image bytes.
    """
    try:
        # Load image
        img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        
        # Preprocess the image
        img_t = preprocess(img)
        batch_t = torch.unsqueeze(img_t, 0) # Create a mini-batch as expected by the model

        # Run model
        with torch.no_grad():
            output = model(batch_t)
            
        # Get top 5 probabilities
        probabilities = torch.nn.functional.softmax(output[0], dim=0)
        top5_prob, top5_catid = torch.topk(probabilities, 5)
        
        results = []
        for i in range(top5_prob.size(0)):
            results.append({
                "class": categories[top5_catid[i]],
                "confidence": round(top5_prob[i].item() * 100, 2)
            })
            
        return results

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

# --- API Endpoints ---

@app.get("/", response_class=HTMLResponse)
async def root():
    with open("static/index.html", "r") as f:
        return f.read()

@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    """
    Upload an image to get the top 5 predicted classes.
    """
    # Validate file extension (basic check)
    if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PNG, JPG, or WEBP image.")
    
    try:
        # Read the file bytes
        contents = await file.read()
        
        # Run prediction
        predictions = get_prediction(contents)
        
        return JSONResponse(content={
            "filename": file.filename,
            "predictions": predictions
        })
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
