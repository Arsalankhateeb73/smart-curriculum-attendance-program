from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import base64
import os
import json
from datetime import datetime
import pickle
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# Ensure directories exist
os.makedirs('face_data', exist_ok=True)
os.makedirs('attendance_records', exist_ok=True)

# File to store student face encodings
FACE_ENCODINGS_FILE = 'face_data/student_encodings.pkl'
ATTENDANCE_FILE = 'attendance_records/attendance.json'

# Load or initialize face encodings
def load_face_encodings():
    if os.path.exists(FACE_ENCODINGS_FILE):
        with open(FACE_ENCODINGS_FILE, 'rb') as f:
            return pickle.load(f)
    return {}

def save_face_encodings(encodings):
    with open(FACE_ENCODINGS_FILE, 'wb') as f:
        pickle.dump(encodings, f)

# Load or initialize attendance records
def load_attendance():
    if os.path.exists(ATTENDANCE_FILE):
        with open(ATTENDANCE_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_attendance(attendance):
    with open(ATTENDANCE_FILE, 'w') as f:
        json.dump(attendance, f, indent=2)

@app.route('/api/test-connection', methods=['GET'])
def test_connection():
    return jsonify({"status": "success", "message": "Face recognition backend is running"})

@app.route('/api/register-face', methods=['POST'])
def register_face():
    try:
        data = request.json
        student_id = data.get('student_id')
        student_name = data.get('student_name')
        image_data = data.get('image')
        
        if not all([student_id, student_name, image_data]):
            return jsonify({"error": "Missing required data"}), 400
        
        # Decode base64 image
        image_data = image_data.split(',')[1]  # Remove data:image/jpeg;base64,
        image_bytes = base64.b64decode(image_data)
        
        # Convert to numpy array and process with OpenCV
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Convert to RGB (face_recognition uses RGB)
        rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Detect face using OpenCV Haar Cascade
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        if not faces:
            return jsonify({"error": "No face detected in the image"}), 400
        
        if len(faces) > 1:
            return jsonify({"error": "Multiple faces detected. Please ensure only one face is visible."}), 400
        
        # Generate simple face encoding
        x, y, w, h = faces[0]
        face_region = gray[y:y+h, x:x+w]
        face_resized = cv2.resize(face_region, (100, 100))
        face_encoding = face_resized.flatten().tolist()
        
        if not face_encoding:
            return jsonify({"error": "Could not generate face encoding"}), 400
        
        # Load existing encodings
        face_encodings_dict = load_face_encodings()
        
        # Save new face encoding
        face_encodings_dict[student_id] = {
            'name': student_name,
            'encoding': face_encoding,
            'registered_date': datetime.now().isoformat()
        }
        
        # Save updated encodings
        save_face_encodings(face_encodings_dict)
        
        # Save face image for reference
        face_filename = f"face_data/{student_id}.jpg"
        cv2.imwrite(face_filename, img)
        
        return jsonify({
            "status": "success", 
            "message": f"Face registered successfully for {student_name}",
            "student_id": student_id
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/verify-face', methods=['POST'])
def verify_face():
    try:
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({"error": "No image provided"}), 400
        
        # Decode base64 image
        image_data = image_data.split(',')[1]  # Remove data:image/jpeg;base64,
        image_bytes = base64.b64decode(image_data)
        
        # Convert to numpy array and process with OpenCV
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Convert to RGB
        rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Detect face using OpenCV Haar Cascade
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        if not faces:
            return jsonify({"error": "No face detected in the image"}), 400
        
        if len(faces) > 1:
            return jsonify({"error": "Multiple faces detected"}), 400
        
        # Generate simple face encoding
        x, y, w, h = faces[0]
        face_region = gray[y:y+h, x:x+w]
        face_resized = cv2.resize(face_region, (100, 100))
        unknown_encoding = face_resized.flatten()
        
        if not unknown_encoding:
            return jsonify({"error": "Could not generate face encoding"}), 400
        
        # Load registered face encodings
        face_encodings_dict = load_face_encodings()
        
        if not face_encodings_dict:
            return jsonify({"error": "No registered faces found"}), 404
        
        # Compare with known faces
        best_match = None
        best_confidence = 0.0
        
        for student_id, student_data in face_encodings_dict.items():
            known_encoding = np.array(student_data['encoding'])
            
            # Calculate cosine similarity
            similarity = np.dot(known_encoding, unknown_encoding) / (
                np.linalg.norm(known_encoding) * np.linalg.norm(unknown_encoding)
            )
            confidence = similarity * 100
            
            # Higher similarity means better match (threshold: 60%)
            if confidence > best_confidence and confidence > 60:
                best_confidence = confidence
                best_match = {
                    'student_id': student_id,
                    'name': student_data['name'],
                    'confidence': round(confidence, 2)
                }
        
        if best_match:
            return jsonify({
                "status": "success",
                "student_id": best_match['student_id'],
                "name": best_match['name'],
                "confidence": best_match['confidence'],
                "message": f"Face recognized as {best_match['name']} with {best_match['confidence']}% confidence"
            })
        else:
            return jsonify({
                "status": "not_found",
                "message": "No matching face found in database"
            })
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/mark-attendance', methods=['POST'])
def mark_attendance():
    try:
        data = request.json
        student_id = data.get('student_id')
        student_name = data.get('student_name')
        method = data.get('method', 'face_recognition')
        subject = data.get('subject', 'General')
        
        if not student_id or not student_name:
            return jsonify({"error": "Student information required"}), 400
        
        # Load attendance records
        attendance = load_attendance()
        
        # Get today's date
        today = datetime.now().strftime('%Y-%m-%d')
        
        # Create attendance record
        attendance_record = {
            'student_id': student_id,
            'student_name': student_name,
            'date': today,
            'time': datetime.now().strftime('%H:%M:%S'),
            'method': method,
            'subject': subject,
            'status': 'present'
        }
        
        # Add to attendance records
        if today not in attendance:
            attendance[today] = []
        
        # Check if student already marked attendance today
        existing_record = next((record for record in attendance[today] if record['student_id'] == student_id), None)
        
        if existing_record:
            return jsonify({
                "status": "already_marked",
                "message": f"Attendance already marked for {student_name} today",
                "record": existing_record
            })
        
        attendance[today].append(attendance_record)
        save_attendance(attendance)
        
        return jsonify({
            "status": "success",
            "message": f"Attendance marked successfully for {student_name}",
            "record": attendance_record
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/students', methods=['GET'])
def get_students():
    try:
        face_encodings_dict = load_face_encodings()
        
        students = []
        for student_id, student_data in face_encodings_dict.items():
            students.append({
                'id': student_id,
                'name': student_data['name'],
                'registered_date': student_data['registered_date']
            })
        
        return jsonify({
            "status": "success",
            "students": students,
            "count": len(students)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/attendance/<student_id>', methods=['GET'])
def get_student_attendance(student_id):
    try:
        attendance = load_attendance()
        
        student_records = []
        for date, records in attendance.items():
            for record in records:
                if record['student_id'] == student_id:
                    student_records.append(record)
        
        # Sort by date (newest first)
        student_records.sort(key=lambda x: x['date'], reverse=True)
        
        return jsonify({
            "status": "success",
            "student_id": student_id,
            "attendance_records": student_records,
            "total_classes": len(student_records),
            "present_classes": len([r for r in student_records if r['status'] == 'present'])
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting Face Recognition Attendance System...")
    print(f"Face encodings file: {FACE_ENCODINGS_FILE}")
    print(f"Attendance file: {ATTENDANCE_FILE}")
    
    # Initialize files if they don't exist
    if not os.path.exists(FACE_ENCODINGS_FILE):
        save_face_encodings({})
        print("Created new face encodings file")
    
    if not os.path.exists(ATTENDANCE_FILE):
        save_attendance({})
        print("Created new attendance file")
    
    app.run(host='0.0.0.0', port=5000, debug=True)