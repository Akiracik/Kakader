import cv2
import numpy as np

# Load the user's image
img = cv2.imread('public/kakader.jpg')
if img is None:
    print("Could not load image")
    exit()

# Convert to HSV to find the orange card
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
lower_orange = np.array([5, 100, 100])
upper_orange = np.array([25, 255, 255])
mask = cv2.inRange(hsv, lower_orange, upper_orange)

# Find contours
contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
if not contours:
    print("No orange card found")
    exit()

# Get the largest contour
c = max(contours, key=cv2.contourArea)

# Approximate the contour to a polygon
peri = cv2.arcLength(c, True)
approx = cv2.approxPolyDP(c, 0.02 * peri, True)

if len(approx) == 4:
    pts = approx.reshape(4, 2)
    
    # Order points: top-left, top-right, bottom-right, bottom-left
    rect = np.zeros((4, 2), dtype="float32")
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]
    rect[2] = pts[np.argmax(s)]
    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]
    rect[3] = pts[np.argmax(diff)]
    
    width = 500
    height = 315
    dst = np.array([
        [0, 0],
        [width - 1, 0],
        [width - 1, height - 1],
        [0, height - 1]], dtype="float32")
        
    M = cv2.getPerspectiveTransform(rect, dst)
    warped = cv2.warpPerspective(img, M, (width, height))
else:
    # Fallback if not 4 corners
    x,y,w,h = cv2.boundingRect(c)
    warped = img[y:y+h, x:x+w]
    warped = cv2.resize(warped, (500, 315))

# Now we have a 500x315 image. Let's create a mask to inpaint the handwritten text.
# The text is dark and located roughly at x: 120-300, y: 140-270
inpaint_mask = np.zeros(warped.shape[:2], dtype=np.uint8)

# Create a region of interest
roi = warped[140:270, 120:300]
# Convert ROI to grayscale and threshold to find dark text
gray_roi = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
_, thresh = cv2.threshold(gray_roi, 100, 255, cv2.THRESH_BINARY_INV)

# Dilate the text mask a bit to cover edges
kernel = np.ones((3,3), np.uint8)
dilated = cv2.dilate(thresh, kernel, iterations=2)

inpaint_mask[140:270, 120:300] = dilated

# Also erase the photo area (x: 330-480, y: 120-300)
# Instead of inpainting the photo, we just let it be, because the React app places the new photo over it!
# But to be safe, let's just blank it with orange
warped[110:300, 320:490] = [34, 140, 219] # BGR for orange #db8c22

# Inpaint the text
cleaned = cv2.inpaint(warped, inpaint_mask, 3, cv2.INPAINT_TELEA)

cv2.imwrite('public/kakader_clean.jpg', cleaned)
print("Saved clean template to public/kakader_clean.jpg")
