# USAGE
# python scan.py --image images/page.jpg

# import the necessary packages
from pyimagesearch.transform import four_point_transform
from skimage.filters import threshold_local
import numpy as np
import argparse
import cv2
import imutils

# Note: These imports were duplicated in your file, which is fine but unnecessary.
# import numpy as np
# import cv2
# import cv2
# import numpy as np

def is_straight_line(contour, tolerance=5.0, min_length=30):
    """
    Returns True if the contour is a fairly straight, long line.
    
    tolerance: how far (in pixels) points can deviate from the fitted line
    min_length: minimum contour length (in pixels) to count as 'long'
    """
    if len(contour) < 2:
        return False

    # Fit a line to the contour
    [vx, vy, x0, y0] = cv2.fitLine(contour, cv2.DIST_L2, 0, 0.01, 0.01)
    vx, vy, x0, y0 = float(vx), float(vy), float(x0), float(y0)

    line_dir = np.array([vx, vy])
    points = contour.reshape(-1, 2)

    # Compute perpendicular distance from each point to the line
    diffs = points - np.array([x0, y0])
    perp_dists = np.abs(np.cross(line_dir, diffs) / np.linalg.norm(line_dir))

    # Measure how straight it is (mean deviation)
    mean_dev = np.mean(perp_dists)

    # Measure total contour length (distance between extremes)
    x, y, w, h = cv2.boundingRect(contour)
    length = max(w, h)

    # Must be both straight and long
    return mean_dev < tolerance and length > min_length

# import numpy as np
# import cv2

def safe_unpack_line(line):
    """
    Unpack a line from HoughLinesP regardless of shape.
    Returns x1, y1, x2, y2
    """
    line = np.array(line).flatten()
    if len(line) != 4:
        raise ValueError(f"Invalid line shape: {line}")
    return line[0], line[1], line[2], line[3]

def line_length(x1, y1, x2, y2):
    return np.linalg.norm(np.array([x2, y2]) - np.array([x1, y1]))

def extend_line(x1, y1, x2, y2, img_shape):
    h, w = img_shape[:2]
    if x2 - x1 == 0:  # vertical
        return (x1, 0, x1, h)
    m = (y2 - y1) / (x2 - x1)
    b = y1 - m*x1
    x0 = 0
    y0 = int(b)
    x1_ext = w
    y1_ext = int(m*x1_ext + b)
    return (x0, y0, x1_ext, y1_ext)

def line_params(x1, y1, x2, y2):
    """
    Returns A, B, C for the line equation Ax + By = C
    """
    A = y2 - y1
    B = x1 - x2
    C = A*x1 + B*y1
    return A, B, C

def intersection(line1, line2):
    A1, B1, C1 = line_params(*line1)
    A2, B2, C2 = line_params(*line2)
    det = A1*B2 - A2*B1
    if det == 0:
        return None
    x = (C1*B2 - C2*B1) / det
    y = (A1*C2 - A2*C1) / det
    return (int(x), int(y))

# --- REPLACED FUNCTION ---
def rectangle_fill_ratio(rect, orig_lines, dist_thresh=5.0, angle_thresh_deg=5.0):
    """
    Calculates the fraction of a rectangle's perimeter that is "covered"
    by the original line segments.

    rect: List of 4 points [tl, tr, br, bl]
    orig_lines: The raw output from cv2.HoughLinesP
    dist_thresh: Max average distance (in px) a segment can be from an edge
    angle_thresh_deg: Max angle (in deg) a segment can deviate from an edge
    """
    edges = [
        (rect[0], rect[1]),  # top
        (rect[1], rect[2]),  # right
        (rect[2], rect[3]),  # bottom
        (rect[3], rect[0])   # left
    ]
    
    total_len = 0
    covered_len = 0
    angle_thresh_rad = np.deg2rad(angle_thresh_deg)
    cos_thresh = np.cos(angle_thresh_rad) # We want cos(angle) > cos_thresh

    for e_start, e_end in edges:
        e_start, e_end = np.array(e_start), np.array(e_end)
        edge_vec = e_end - e_start
        edge_len = np.linalg.norm(edge_vec)

        if edge_len == 0:
            continue
        
        total_len += edge_len
        edge_unit_vec = edge_vec / edge_len

        # Get line equation for the edge
        A, B, C = line_params(e_start[0], e_start[1], e_end[0], e_end[1])
        norm_AB = np.sqrt(A**2 + B**2)
        if norm_AB == 0:
            continue

        edge_overlaps = [] # Stores 1D overlap intervals [start, end]

        for l in orig_lines:
            x1, y1, x2, y2 = safe_unpack_line(l)
            
            # 1. Check proximity
            # Find distance of both line segment endpoints to the edge's infinite line
            d1 = abs(A*x1 + B*y1 - C) / norm_AB
            d2 = abs(A*x2 + B*y2 - C) / norm_AB
            avg_dist = (d1 + d2) / 2
            
            if avg_dist > dist_thresh:
                continue # Segment is too far from the edge

            # 2. Check angle
            line_vec = np.array([x2, y2]) - np.array([x1, y1])
            line_seg_len = np.linalg.norm(line_vec)
            
            if line_seg_len == 0:
                continue

            # abs() handles lines going in opposite directions
            cos_theta = abs(np.dot(edge_unit_vec, line_vec / line_seg_len)) 
            
            if cos_theta < cos_thresh:
                continue # Segment is not parallel enough

            # 3. Find 1D overlap
            # Project segment endpoints onto the edge's 1D axis
            p1 = np.dot(np.array([x1, y1]) - e_start, edge_unit_vec)
            p2 = np.dot(np.array([x2, y2]) - e_start, edge_unit_vec)
            
            # Find the overlap of the segment [p1, p2] with the edge [0, edge_len]
            overlap_start = max(0, min(p1, p2))
            overlap_end = min(edge_len, max(p1, p2))

            if overlap_end > overlap_start:
                edge_overlaps.append((overlap_start, overlap_end))

        # Merge overlapping intervals
        if not edge_overlaps:
            continue

        edge_overlaps.sort()
        merged = [edge_overlaps[0]]
        for current_start, current_end in edge_overlaps[1:]:
            last_start, last_end = merged[-1]
            if current_start <= last_end: # They overlap
                merged[-1] = (last_start, max(last_end, current_end))
            else:
                merged.append((current_start, current_end))
        
        # Sum the lengths of the merged, covered portions
        for start, end in merged:
            covered_len += (end - start)

    if total_len == 0:
        return 0
    return covered_len / total_len
# --- END REPLACED FUNCTION ---


def find_largest_box(lines, img_shape, min_fill=0.65):
    """
    Find the largest rectangle from Hough lines with at least `min_fill`
    fraction of edges covered by original lines.
    """
    if lines is None or len(lines) < 4:
        return None

    h_lines, v_lines = [], []

    # classify and extend lines
    for l in lines:
        x1, y1, x2, y2 = safe_unpack_line(l)
        ex_line = extend_line(x1, y1, x2, y2, img_shape)
        dx = abs(ex_line[2] - ex_line[0])
        dy = abs(ex_line[3] - ex_line[1])
        if dx >= dy: # More horizontal
            h_lines.append(ex_line)
        else: # More vertical
            v_lines.append(ex_line)

    if len(h_lines) < 2 or len(v_lines) < 2:
        return None

    # generate rectangle candidates
    candidates = []
    for i in range(len(h_lines)):
        for j in range(i+1, len(h_lines)):
            for k in range(len(v_lines)):
                for l in range(k+1, len(v_lines)):
                    h1, h2 = h_lines[i], h_lines[j]
                    v1, v2 = v_lines[k], v_lines[l]
                    
                    # Find the 4 intersection points
                    tl = intersection(h1, v1)
                    tr = intersection(h1, v2)
                    bl = intersection(h2, v1)
                    br = intersection(h2, v2)
                    
                    if None in [tl, tr, bl, br]:
                        continue
                        
                    # Order the points to be consistent [tl, tr, br, bl]
                    pts = np.array([tl, tr, bl, br])
                    
                    # Sort by y-coordinate (top to bottom)
                    y_sorted = pts[np.argsort(pts[:, 1]), :]
                    
                    # Sort top 2 by x-coordinate (tl, tr)
                    top_pts = y_sorted[:2]
                    top_pts = top_pts[np.argsort(top_pts[:, 0]), :]
                    
                    # Sort bottom 2 by x-coordinate (bl, br)
                    bottom_pts = y_sorted[2:]
                    bottom_pts = bottom_pts[np.argsort(bottom_pts[:, 0]), :]

                    # Re-assign ordered points
                    (tl, tr) = top_pts
                    (bl, br) = bottom_pts
                    
                    rect = [tuple(tl), tuple(tr), tuple(br), tuple(bl)]

                    width = np.linalg.norm(tr - tl)
                    height = np.linalg.norm(bl - tl)
                    area = width * height
                    
                    if area > 0:
                        candidates.append((area, rect))

    if not candidates:
        return None

    # sort by area
    candidates = sorted(candidates, key=lambda x: x[0], reverse=True)

    # select first rectangle meeting min_fill
    for area, rect in candidates:
        # Pass the *original* hough lines (lines) to check against
        fill = rectangle_fill_ratio(rect, lines) 
        
        if fill >= min_fill:
            print(f"Found box with area {area} and fill ratio {fill:.2f}")
            return rect

    print(f"No box found with fill_ratio >= {min_fill}. Best was {rectangle_fill_ratio(candidates[0][1], lines):.2f}")
    return None


def scan_document(file_path):
    # construct the argument parser and parse the arguments

    image = cv2.imread(file_path)
    ratio = image.shape[0] / 500.0
    orig = image.copy()
    image = imutils.resize(image, height = 500)

    # convert the image to grayscale, blur it, and find edges
    # in the image
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray) # Helps with contrast
    # cv2.imshow("Edged", gray)
    # cv2.waitKey(0)
    # cv2.destroyAllWindows()
    gray = cv2.GaussianBlur(gray, (7, 7), 0)
    edged = cv2.Canny(gray, 100, 200) # You can tune these thresholds

    # --- This findContours was not used by the Hough logic ---
    # cnts = cv2.findContours(edged.copy(), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    # cnts = imutils.grab_contours(cnts)
    # --- This one was also redundant ---
    # contours, hierarchy = cv2.findContours(edged.copy(), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)


    # Detect lines using Probabilistic Hough Transform
    lines = cv2.HoughLinesP(edged, 
                            rho=1, 
                            theta=np.pi/180, 
                            threshold=30,   # min votes
                            minLineLength=50,  # minimum line length
                            maxLineGap=10,
                            )      # allow small gaps

    # Draw detected lines
    output = image.copy()
    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = safe_unpack_line(line)
            cv2.line(output, (x1, y1), (x2, y2), (0, 0, 255), 2) # Red lines

    cv2.imshow("Detected Hough Lines", edged)
    cv2.waitKey(0)
    cv2.destroyAllWindows()
    cv2.imshow("Detected Hough Lines", output)
    cv2.waitKey(0)
    cv2.destroyAllWindows()


    # --- THIS IS THE FIXED LINE ---
    # Passed `lines` and `image.shape` in the correct order
    largest_box = find_largest_box(lines, image.shape) 


    # Draw the box if found
    if largest_box is not None:

        output = image.copy()
        
        # Convert the box points to a NumPy array
        box_points = np.array(largest_box, dtype=np.int32)
        
        # Draw the polygon
        # True means we want to draw a closed shape
        cv2.polylines(output, [box_points], isClosed=True, color=(0, 255, 0), thickness=3)
        
        # Display the result
        print("Found largest box. Displaying result...")
        cv2.imshow("Largest Box", output)
        cv2.waitKey(0)
        cv2.destroyAllWindows()

        
        print("Found largest box. Warping image...")
        output = image.copy()
        cv2.polylines(output, [np.array(largest_box)], isClosed=True, color=(0,255,0), thickness=3)
        # cv2.imshow("Largest Box", output)
        # cv2.waitKey(0)
        
        # --- COMBINED WARPING LOGIC ---
        
        # 1. Apply the four point transform to the *original* image
        # 2. Scale the box coordinates by the *ratio*
        # 3. Convert largest_box to a numpy array for the transform
        warped = four_point_transform(orig, np.array(largest_box) * ratio)
        
        # 4. Convert the warped image to grayscale
        warped_gray = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)
        
        # 5. Apply adaptive thresholding (from your original script)
        # This is much better for scans than a simple threshold
        T = threshold_local(warped_gray, 11, offset = 10, method = "gaussian")
        scanned_image = (warped_gray > T).astype("uint8") * 255
        
        # 6. Show the final results
        print("Displaying original and scanned images. Press any key to exit.")
        cv2.imshow("Original", imutils.resize(orig, height = 650))
        cv2.imshow("Scanned", imutils.resize(scanned_image, height = 650))
        cv2.waitKey(0)
        cv2.destroyAllWindows()
        
    else:
        print("No largest box found. Cannot warp image.")
        cv2.destroyAllWindows()