from flask import Flask, render_template, request, jsonify, redirect, url_for, session
import sqlite3
from datetime import datetime
import logging
import os
from functools import wraps

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this-in-production'  # Change this in production

def init_db():
    """Initialize the database with required tables and sample data"""
    conn = sqlite3.connect('cybersecurity.db')
    cursor = conn.cursor()
    
    # Create feedback table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create resources table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS resources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            url TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL
        )
    ''')
    
    # Insert sample resources if table is empty
    cursor.execute('SELECT COUNT(*) FROM resources')
    if cursor.fetchone()[0] == 0:
        sample_resources = [
            ("NIST Cybersecurity Framework", "https://www.nist.gov/cyberframework", 
             "Comprehensive framework for improving cybersecurity", "General"),
            ("Cybersecurity & Infrastructure Security Agency", "https://www.cisa.gov/", 
             "Official US cybersecurity guidance and alerts", "General"),
            ("Have I Been Pwned", "https://haveibeenpwned.com/", 
             "Check if your email has been compromised in data breaches", "Password Security"),
            ("Google Safety Center", "https://safety.google.com/", 
             "Tips for staying safe online from Google", "Online Safety"),
            ("Microsoft Security Intelligence", "https://www.microsoft.com/security/", 
             "Latest threat intelligence and security updates", "Malware"),
            ("KnowBe4 Security Awareness Training", "https://www.knowbe4.com/", 
             "Phishing simulation and security awareness resources", "Phishing"),
            ("StaySafeOnline.org", "https://staysafeonline.org/", 
             "National Cyber Security Alliance resources", "General"),
            ("Federal Trade Commission Identity Theft", "https://www.consumer.ftc.gov/features/feature-0014-identity-theft", 
             "Guide to preventing and recovering from identity theft", "Identity Protection"),
            ("Norton Cyber Security Center", "https://us.norton.com/internetsecurity", 
             "Educational articles on various cybersecurity topics", "General"),
            ("Krebs on Security", "https://krebsonsecurity.com/", 
             "In-depth reporting on cybersecurity news and trends", "News")
        ]
        
        cursor.executemany(
            'INSERT INTO resources (title, url, description, category) VALUES (?, ?, ?, ?)',
            sample_resources
        )
    
    conn.commit()
    conn.close()
    logger.info("Database initialized successfully")

def require_auth(f):
    """Decorator for admin authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('admin_logged_in'):
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/')
def index():
    """Homepage route"""
    return render_template('index.html')

@app.route('/resources')
def resources():
    """Resources page route"""
    try:
        conn = sqlite3.connect('cybersecurity.db')
        cursor = conn.cursor()
        cursor.execute('SELECT title, url, description, category FROM resources ORDER BY category, title')
        resource_list = cursor.fetchall()
        conn.close()
        
        # Organize resources by category
        organized_resources = {}
        for title, url, description, category in resource_list:
            if category not in organized_resources:
                organized_resources[category] = []
            organized_resources[category].append({
                'title': title,
                'url': url,
                'description': description
            })
        
        return render_template('resources.html', resources=organized_resources)
    except Exception as e:
        logger.error(f"Error loading resources: {e}")
        return render_template('resources.html', resources={})

@app.route('/quiz')
def quiz():
    """Quiz page route"""
    return render_template('quiz.html')

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    """Contact page route with form handling"""
    if request.method == 'POST':
        try:
            # Get form data (JSON for AJAX requests)
            if request.is_json:
                data = request.get_json()
                name = data.get('name', '').strip()
                email = data.get('email', '').strip()
                message = data.get('message', '').strip()
            else:
                # Fallback for regular form submission
                name = request.form.get('name', '').strip()
                email = request.form.get('email', '').strip()
                message = request.form.get('message', '').strip()
            
            # Basic validation
            if not all([name, email, message]):
                return jsonify({'success': False, 'error': 'All fields are required'}), 400
            
            if '@' not in email or '.' not in email:
                return jsonify({'success': False, 'error': 'Please enter a valid email address'}), 400
            
            # Store in database using parameterized query to prevent SQL injection
            conn = sqlite3.connect('cybersecurity.db')
            cursor = conn.cursor()
            cursor.execute(
                'INSERT INTO feedback (name, email, message) VALUES (?, ?, ?)',
                (name, email, message)
            )
            conn.commit()
            conn.close()
            
            logger.info(f"New feedback received from {email}")
            return jsonify({'success': True, 'message': 'Thank you for your feedback!'})
            
        except Exception as e:
            logger.error(f"Error processing contact form: {e}")
            return jsonify({'success': False, 'error': 'An error occurred. Please try again.'}), 500
    
    return render_template('contact.html')

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    """Simple admin login (in production, use proper authentication)"""
    if request.method == 'POST':
        password = request.form.get('password')
        # Simple password check (use proper authentication in production)
        if password == 'admin123':  # Change this password!
            session['admin_logged_in'] = True
            return redirect(url_for('admin_dashboard'))
        else:
            return render_template('admin_login.html', error='Invalid password')
    
    return render_template('admin_login.html')

@app.route('/admin')
@require_auth
def admin_dashboard():
    """Admin dashboard to view feedback submissions"""
    try:
        conn = sqlite3.connect('cybersecurity.db')
        cursor = conn.cursor()
        cursor.execute(
            'SELECT id, name, email, message, timestamp FROM feedback ORDER BY timestamp DESC'
        )
        feedback_list = cursor.fetchall()
        conn.close()
        
        return render_template('admin.html', feedback=feedback_list)
    except Exception as e:
        logger.error(f"Error loading admin dashboard: {e}")
        return render_template('admin.html', feedback=[])

@app.route('/admin/logout')
def admin_logout():
    """Admin logout"""
    session.pop('admin_logged_in', None)
    return redirect(url_for('index'))

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    logger.error(f"Internal server error: {error}")
    return render_template('500.html'), 500

if __name__ == '__main__':
    # Initialize database on startup
    init_db()
    
    # Run the application
    app.run(debug=True, host='0.0.0.0', port=5000)
