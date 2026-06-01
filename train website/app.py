import os
import json
from datetime import datetime
from flask import Flask, request, jsonify, render_template

# Initialize Flask Application
app = Flask(__name__)

# Configure local JSON database storage paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')

# Create database directory if it does not exist
if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

# ==========================================
# DATABASE HELPER FUNCTIONS
# ==========================================
def load_db(filename):
    """Load JSON database records into a Python list."""
    filepath = os.path.join(DATA_DIR, filename)
    if not os.path.exists(filepath):
        return []
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []

def save_db(filename, records):
    """Write updated records to the JSON database file."""
    filepath = os.path.join(DATA_DIR, filename)
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(records, f, indent=4, ensure_ascii=False)
        return True
    except Exception:
        return False

# ==========================================
# TEMPLATE ROUTE
# ==========================================
@app.route('/')
def index():
    """Render and serve the main high-fidelity landing page template."""
    return render_template('index.html')

# ==========================================
# API CONTROLLERS
# ==========================================
@app.route('/api/register', methods=['POST'])
def api_register():
    """Process and log workshop bookings in data/enrollments.json."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "message": "Empty payload received"}), 400
            
        course = data.get('course')
        name = data.get('name')
        email = data.get('email')
        phone = data.get('phone')
        
        # Simple backend validation
        if not all([course, name, email, phone]):
            return jsonify({"status": "error", "message": "All registration fields are required"}), 400
            
        records = load_db('enrollments.json')
        new_record = {
            "id": len(records) + 1,
            "course": course,
            "name": name,
            "email": email,
            "phone": phone,
            "timestamp": datetime.now().isoformat()
        }
        records.append(new_record)
        save_db('enrollments.json', records)
        
        return jsonify({"status": "success", "message": "Registration successfully saved to database"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/contact', methods=['POST'])
def api_contact():
    """Process and store general inquiries in data/contacts.json."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"status": "error", "message": "Empty payload received"}), 400
            
        name = data.get('name')
        email = data.get('email')
        subject = data.get('subject')
        message = data.get('message')
        
        if not all([name, email, subject, message]):
            return jsonify({"status": "error", "message": "All message fields are required"}), 400
            
        records = load_db('contacts.json')
        new_record = {
            "id": len(records) + 1,
            "name": name,
            "email": email,
            "subject": subject,
            "message": message,
            "timestamp": datetime.now().isoformat()
        }
        records.append(new_record)
        save_db('contacts.json', records)
        
        return jsonify({"status": "success", "message": "Message successfully saved to database"})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/run', methods=['POST'])
def api_run():
    """Simulate sandbox visual terminal compilation and execution on the server."""
    try:
        data = request.get_json() or {}
        tab = data.get('tab', 'python')
        
        # Structure compiler console logs depending on language selection
        if tab == "python":
            logs = [
                {"text": "Resolving interpreter environmental variables...", "type": "system", "delay": 200},
                {"text": "python 1_data_analytics.py", "type": "input", "delay": 500},
                {"text": "[Pandas Node Engine] Parsing cohort dictionary payload...", "type": "system", "delay": 800},
                {"text": "--- Aylence Cohort Analysis ---", "type": "output", "delay": 1100},
                {"text": "cohort  learners  labs_done  total_submissions<br> IIT-D       420         12               5040<br> IIT-B       310         12               3720<br>Online      1250          8              10000", "type": "output", "delay": 1500},
                {"text": "Process completed successfully (Exit code: 0)", "type": "system", "delay": 1900}
            ]
        else:
            logs = [
                {"text": "Loading training weights and LLM pipelines...", "type": "system", "delay": 200},
                {"text": "python 2_llm_rag_chain.py", "type": "input", "delay": 500},
                {"text": "[VectorStore] Match found. Loaded 2 document context packets (similarity=0.89).", "type": "system", "delay": 800},
                {"text": "[LLMEngine] Connecting securely to OpenAI API endpoint (model: gpt-4o)...", "type": "system", "delay": 1100},
                {"text": "--- LLM RAG Chain Response ---", "type": "output", "delay": 1500},
                {"text": "<span class='text-white fw-bold'>[Aylence AI Agent Response]:</span> Based on the verified context, Aylence offers experiential masterclasses. The Python workshop focuses on Pandas data engineering pipelines and OOP logic, while the Generative AI workshop provides deep, practical modules in vector embeddings, prompt templates, and autonomous multi-agent creation. Both include accredited certifications.", "type": "output", "delay": 2000},
                {"text": "Token Usage: 342 prompt tokens, 95 completion tokens. Roundtrip time: 1.84s.", "type": "system", "delay": 2400},
                {"text": "Process completed successfully (Exit code: 0)", "type": "system", "delay": 2700}
            ]
            
        return jsonify({"status": "success", "logs": logs})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def api_chat():
    """NLP keyword chatbot engine processing messages & managing interactive callback callbacks."""
    try:
        data = request.get_json() or {}
        message = data.get('message', '').strip()
        state = data.get('state', 'greeting')
        callback_name = data.get('callbackName', '')
        
        # State Machine: Interactive callback collection
        if state == "awaiting_callback_name":
            return jsonify({
                "response": f"Got it, <strong class='text-white'>{message}</strong>. Now, please enter a valid <strong class='text-white'>Email Address</strong> to register the callback request.",
                "state": "awaiting_callback_email",
                "callbackName": message
            })
            
        if state == "awaiting_callback_email":
            # Simple server-side email validation
            if "@" not in message or "." not in message:
                return jsonify({
                    "response": "That doesn't look like a valid email. Please check and re-type your email address so we can register the callback accurately.",
                    "state": "awaiting_callback_email",
                    "callbackName": callback_name
                })
            
            # Valid Email -> Save Lead to leads.json database
            leads = load_db('leads.json')
            new_lead = {
                "id": len(leads) + 1,
                "name": callback_name,
                "email": message,
                "timestamp": datetime.now().isoformat()
            }
            leads.append(new_lead)
            save_db('leads.json', leads)
            
            return jsonify({
                "response": "Success! Your callback request has been securely logged. <br><br>A senior cohort manager will contact you within 2 business hours. Thank you!",
                "state": "greeting",
                "callbackName": ""
            })
            
        # Default State: Routing typical question keywords
        norm = message.lower()
        
        if "python" in norm or "1_data" in norm:
            res = "Our <strong class='text-white'>Python for Professionals</strong> masterclass is a highly practical, 2-day intensive program. It covers OOP patterns, Pandas/NumPy pipelines, and automated scraping labs. The course fee is only <strong class='text-white'>&#8377;999</strong> (inclusive of all course material)."
        elif "ai" in norm or "generative" in norm or "llm" in norm or "rag" in norm:
            res = "The <strong class='text-white'>Generative AI & LLM Application Engineering</strong> bootcamp is hosted online & offline at IIT campus rooms. You'll write prompt engineering pipelines, configure Retrieval-Augmented Generation (RAG) datasets, and build custom chatbot instances using LangChain. Fee: <strong class='text-white'>&#8377;1,499</strong>."
        elif "certif" in norm or "accredit" in norm or "credential" in norm:
            res = "Absolutely! All workshops include dual accredited physical credentials. Every certificate is co-branded by partner student college organizations, verified training partners, and our parent legal entity <strong class='text-white'>Edunautic Technologies LLP</strong>."
        elif "callback" in norm or "register" in norm or "call" in norm or "contact" in norm:
            return jsonify({
                "response": "I would be happy to register a callback request for you! First, please enter your <strong class='text-white'>Full Name</strong>:",
                "state": "awaiting_callback_name",
                "callbackName": ""
            })
        elif "price" in norm or "fee" in norm or "cost" in norm or "charge" in norm:
            res = "Aylence is structured to be highly affordable: <br>• Python Workshop: <strong>&#8377;999</strong><br>• GenAI Workshop: <strong>&#8377;1,499</strong><br>• Business Strategy: <strong>&#8377;799</strong>."
        elif "hello" in norm or "hi " in norm or "hey" in norm:
            res = "Hello! Let me know if you are interested in our Python or Generative AI workshop programs!"
        else:
            res = "I appreciate your question! For custom enterprise setups or quick enrollment guidelines, click <strong>'Register Callback'</strong> in the quick options to log your contact info, or email us directly at <strong class='text-white'>contact@aylence.com</strong>."
            
        return jsonify({
            "response": res,
            "state": "greeting",
            "callbackName": ""
        })
    except Exception as e:
        return jsonify({"status": "error", "response": f"Server encountered error: {str(e)}"}), 500

# ==========================================
# SERVER INVOCATION
# ==========================================
if __name__ == '__main__':
    # Bind to localhost on standard Flask port 5000
    app.run(host='127.0.0.1', port=5000, debug=True)
