from flask import Flask, request, jsonify, send_from_directory
import csv
import os
from datetime import datetime

app = Flask(__name__, static_folder='.', static_url_path='')

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
CSV_PATH = os.path.join(DATA_DIR, 'contact_me.csv')
HEADERS = ['Timestamp', 'Name', 'Email', 'Phone', 'Subject', 'Message']
ADMIN_SECRET = 'krishna@123'


def ensure_csv():
    os.makedirs(DATA_DIR, exist_ok=True)
    if not os.path.isfile(CSV_PATH):
        with open(CSV_PATH, 'w', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow(HEADERS)


def read_sorted_records():
    ensure_csv()
    records = []
    with open(CSV_PATH, 'r', newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            records.append({
                'timestamp': row.get('Timestamp', ''),
                'name': row.get('Name', ''),
                'email': row.get('Email', ''),
                'phone': row.get('Phone', ''),
                'subject': row.get('Subject', ''),
                'message': row.get('Message', '')
            })
    records.sort(key=lambda r: r['timestamp'], reverse=True)
    return records


def write_sorted_records(records):
    ensure_csv()
    records.sort(key=lambda r: r['timestamp'], reverse=True)
    with open(CSV_PATH, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(HEADERS)
        for r in records:
            writer.writerow([
                r['timestamp'], r['name'], r['email'],
                r['phone'], r['subject'], r['message']
            ])


@app.route('/')
def serve_home():
    return send_from_directory('.', 'contact.html')


@app.route('/api/contact', methods=['POST'])
def submit_contact():
    payload = request.get_json(silent=True) or request.form
    entry = {
        'timestamp': payload.get('timestamp') or datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'name': str(payload.get('name', '')).strip(),
        'email': str(payload.get('email', '')).strip(),
        'phone': str(payload.get('phone', '')).strip(),
        'subject': str(payload.get('subject', '')).strip(),
        'message': str(payload.get('message', '')).strip()
    }
    records = read_sorted_records()
    records.insert(0, entry)
    write_sorted_records(records)
    return jsonify({'status': 'ok', 'saved_to': 'data/contact_me.csv'})


@app.route('/api/contacts', methods=['GET'])
def get_contacts():
    # Protected so only logged-in admin can read data/contact_me.csv
    if request.headers.get('X-Admin-Auth') != ADMIN_SECRET:
        return jsonify({'error': 'Unauthorized'}), 403
    return jsonify({'records': read_sorted_records()})


if __name__ == '__main__':
    ensure_csv()
    print('Portfolio server running at http://localhost:5000/contact.html')
    print('Writing submissions newest-first to:', CSV_PATH)
    app.run(port=5000, debug=False)
