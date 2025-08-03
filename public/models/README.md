# Face-API.js Models

This directory should contain the face-api.js model files required for facial expression detection.

## Required Models

The following model files need to be downloaded from the face-api.js repository and placed in this directory:

1. **tiny_face_detector_model-weights_manifest.json**
2. **tiny_face_detector_model-shard1**
3. **face_expression_model-weights_manifest.json**
4. **face_expression_model-shard1**

## Download Instructions

You can download these models from the official face-api.js repository:
https://github.com/justadudewhohacks/face-api.js/tree/master/weights

Or use the following commands to download them:

```bash
# Create models directory if it doesn't exist
mkdir -p public/models

# Download TinyFaceDetector models
curl -o public/models/tiny_face_detector_model-weights_manifest.json https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
curl -o public/models/tiny_face_detector_model-shard1 https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1

# Download FaceExpressionNet models
curl -o public/models/face_expression_model-weights_manifest.json https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-weights_manifest.json
curl -o public/models/face_expression_model-shard1 https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_expression_model-shard1
```

## Model Files

- **TinyFaceDetector**: Lightweight face detection model optimized for performance
- **FaceExpressionNet**: Model for detecting facial expressions (happy, sad, angry, fearful, disgusted, surprised, neutral)

These models are required for the `useFacialAnalysis` hook to function properly.