# AI Image Predictor 📸🤖

Welcome to the AI Image Predictor! This project provides a simple, beautiful, and easy-to-use web interface to classify images using a powerful pre-trained artificial intelligence model.

## What does it do?

You can upload any image (like a picture of your dog, a car, or a coffee mug), and the AI will analyze it and tell you what it thinks the image contains, along with how confident it is in its prediction. 

Under the hood, it uses a deep learning model called **ResNet50**, which has been trained on over a million images to recognize 1,000 different categories of objects.

## Features ✨

*   **Sleek Web Interface:** A modern, dark-mode design with smooth animations and drag-and-drop support.
*   **Fast API:** Built with FastAPI for quick and efficient image processing.
*   **Accurate Predictions:** Leverages PyTorch and the ResNet50 architecture for reliable image classification.
*   **Developer Friendly:** Includes built-in Swagger documentation for the API endpoints.

## How to run it locally 💻

If you want to run this project on your own computer, follow these simple steps:

### Prerequisites
Make sure you have Python installed on your computer.

### 1. Set up the environment
It's best practice to create a virtual environment to keep dependencies organized:

```bash
# Create a virtual environment
python3 -m venv .venv

# Activate it (on Mac/Linux)
source .venv/bin/activate
# Or on Windows:
# .venv\Scripts\activate
```

### 2. Install dependencies
Install the required packages using pip:

```bash
pip install -r requirements.txt
```
*(Note: This might take a minute or two as PyTorch is a large package).*

### 3. Start the server
Run the FastAPI application using uvicorn:

```bash
uvicorn main:app --reload
```
*(The `--reload` flag means the server will automatically restart if you make any changes to the code).*

### 4. Try it out!
Open your favorite web browser and go to:
**http://127.0.0.1:8000/**

You can also view the technical API documentation at:
**http://127.0.0.1:8000/docs**

## Technologies Used 🛠️

*   **Backend:** Python, FastAPI, Uvicorn
*   **Machine Learning:** PyTorch, Torchvision (ResNet50)
*   **Image Processing:** Pillow (PIL)
*   **Frontend:** Vanilla HTML, CSS, and JavaScript
