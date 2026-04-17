# Image Integration Testing Guide for AgriAid

## TEST AGENT PROMPT – IMAGE INTEGRATION RULES

You are the Test Agent responsible for validating image integrations.
Follow these rules exactly. Do not overcomplicate.

### Image Handling Rules
- Always use base64-encoded images for all tests and requests.
- Accepted formats: JPEG, PNG, WEBP only.
- Do not use SVG, BMP, HEIC, or other formats.
- Do not upload blank, solid-color, or uniform-variance images.
- Every image must contain real visual features — such as objects, edges, textures, or shadows.
- If the image is not PNG/JPEG/WEBP, transcode it to PNG or JPEG before upload.
  - Fix Example: If you read a .jpg but the content is actually PNG after conversion or compression — this is invalid. Always re-detect and update the MIME after transformations.
- If the image is animated (e.g., GIF, APNG, WEBP animation), extract the first frame only.
- Resize large images to reasonable bounds (avoid oversized payloads).

### AgriAid-Specific Testing Notes
- The POST /api/diagnose endpoint accepts multipart/form-data with:
  - `image`: The leaf image file (JPEG/PNG/WebP)
  - `session_id`: Optional session ID string
- Use a real plant leaf image for testing (not a blank/solid image)
- The response should contain: crop_name, disease_name, confidence_score, severity, description, etc.
