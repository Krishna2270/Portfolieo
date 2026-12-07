from flask import Flask, request, Response, send_file
import csv
import os
import datetime

app = Flask(__name__)
CSV_FILE = 'hidden_contacts.csv'
ADMIN_USERS = {'krishna', 'tadekrishna631@gmail.com', 'balkrushna'}
ADMIN_PASS = 'krishna@123'


@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    return response


@app.route('/submit', methods=['POST', 'OPTIONS'])
def submit():
    if request.method == 'OPTIONS':
        return ('', 204)

    name = request.form.get('name', '').strip()
    email = request.form.get('email', '').strip()
    subject = request.form.get('subject', 'Portfolio Inquiry').strip()
    message = request.form.get('message', '').strip()
    date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    file_exists = os.path.isfile(CSV_FILE)
    rows = []
    if file_exists:
        with open(CSV_FILE, 'r', newline='', encoding='utf-8') as f:
            reader = list(csv.reader(f))
            if len(reader) > 1:
                rows = reader[1:]

    # Insert newest entry at the top and rewrite sorted newest-first
    rows.insert(0, [date, name, email, subject, message])
    rows.sort(key=lambda x: x[0], reverse=True)

    with open(CSV_FILE, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow(['Date', 'Name', 'Email', 'Subject', 'Message'])
        writer.writerows(rows)

    return {"status": "success", "message": "Saved to hidden_contacts.csv (newest first)"}, 200


@app.route('/view', methods=['GET', 'POST'])
def view_contacts():
    # Simple Admin Login gate for hidden CSV viewer
    if request.method == 'GET':
        return """
        <!DOCTYPE html>
        <html>
        <head>
            <title>Admin Login | Hidden Contacts CSV</title>
            <style>
                body { background:#111; color:#fff; font-family:Nunito, Arial, sans-serif; display:flex; justify-content:center; align-items:center; height:100vh; margin:0; }
                .box { background:#1a1a1a; padding:30px; border-radius:10px; border:1px solid #f9ca24; width:360px; }
                h2 { color:#f9ca24; margin-top:0; }
                input { width:100%; padding:10px; margin:8px 0; background:#222; border:1px solid #444; color:#fff; border-radius:5px; box-sizing:border-box; }
                button { width:100%; padding:10px; background:#f9ca24; color:#111; font-weight:bold; border:none; border-radius:5px; cursor:pointer; margin-top:10px; }
            </style>
        </head>
        <body>
            <form method="POST" class="box">
                <h2>Admin Login (Hidden CSV)</h2>
                <input type="text" name="user" placeholder="Username or Email" required>
                <input type="password" name="password" placeholder="Password" required>
                <button type="submit">View Sorted Contacts</button>
            </form>
        </body>
        </html>
        """

    user = request.form.get('user', '').strip().lower()
    password = request.form.get('password', '').strip()
    if user not in ADMIN_USERS or password != ADMIN_PASS:
        return "<h2 style='color:#e74c3c; background:#111; padding:40px; font-family:Arial;'>Invalid credentials. <a href='/view' style='color:#f9ca24;'>Try again</a></h2>", 401

    if not os.path.isfile(CSV_FILE):
        return "<h2 style='color:#f9ca24; background:#111; padding:40px; font-family:Arial;'>No contacts recorded yet.</h2>"

    with open(CSV_FILE, 'r', encoding='utf-8') as f:
        reader = list(csv.reader(f))
        headers = reader[0]
        data = reader[1:]

    data.sort(key=lambda x: x[0], reverse=True)

    html = """
    <!DOCTYPE html>
    <html>
    <head>
        <title>Hidden Contacts CSV (Newest First)</title>
        <style>
            body { background:#111; color:#eee; font-family:Nunito, Arial, sans-serif; padding:30px; }
            h2 { color:#f9ca24; }
            table { width:100%; border-collapse:collapse; margin-top:20px; background:#1a1a1a; }
            th, td { border:1px solid #333; padding:12px; text-align:left; }
            th { background:#262626; color:#f9ca24; }
            a.btn { display:inline-block; padding:10px 18px; background:#f9ca24; color:#111; text-decoration:none; font-weight:bold; border-radius:5px; margin-right:10px; }
        </style>
    </head>
    <body>
        <h2>Hidden Contact Submissions (Sorted Newest First)</h2>
        <a class="btn" href="/download-csv">Download hidden_contacts.csv</a>
        <table><tr>
    """
    for h in headers:
        html += f"<th>{h}</th>"
    html += "</tr>"
    for row in data:
        html += "<tr>" + "".join(f"<td>{col}</td>" for col in row) + "</tr>"
    html += "</table></body></html>"
    return html


@app.route('/download-csv', methods=['GET'])
def download_csv():
    if not os.path.isfile(CSV_FILE):
        return Response("Date,Name,Email,Subject,Message\n", mimetype="text/csv",
                        headers={"Content-Disposition": "attachment;filename=hidden_contacts.csv"})
    return send_file(CSV_FILE, as_attachment=True, download_name='hidden_contacts.csv')


if __name__ == '__main__':
    print("==============================================")
    print("Portfolio Backend running at http://localhost:5000")
    print("Admin CSV Viewer: http://localhost:5000/view")
    print("==============================================")
    app.run(port=5000)
