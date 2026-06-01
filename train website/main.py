import os
import psycopg2
import psycopg2.extras
from datetime import datetime
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, EmailStr

# Initialize FastAPI Application
app = FastAPI(
    title="Apollo AI Technologies Platform Engine",
    description="FastAPI Web server connected to PostgreSQL live database",
    version="1.0.0"
)

# Configure directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# PostgreSQL Database Configuration Credentials
DB_HOST = "db.quantbots.co"
DB_PORT = 5432
DB_NAME = "apolloit"
DB_USER = "apolloit"
DB_PASSWORD = "apolloit7060"

def get_db_connection():
    """Establish and return a synchronous connection to the PostgreSQL database."""
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD
    )
    return conn

def init_db():
    """Create PostgreSQL database tables automatically on server startup if they do not exist."""
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # 1. Create enrollments table
        cur.execute("""
            CREATE TABLE IF NOT EXISTS enrollments (
                id SERIAL PRIMARY KEY,
                course VARCHAR(255) NOT NULL,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                phone VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        # 2. Create contacts table
        cur.execute("""
            CREATE TABLE IF NOT EXISTS contacts (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                subject VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        # 3. Create leads table
        cur.execute("""
            CREATE TABLE IF NOT EXISTS leads (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        conn.commit()
        cur.close()
        print("[Database] Successfully verified and initialized PostgreSQL schema tables.")
    except Exception as e:
        print(f"[Database Error] Failed to initialize database: {e}")
    finally:
        if conn:
            conn.close()

# Hook database initialization into FastAPI's startup event
@app.on_event("startup")
def startup_event():
    init_db()

# ==========================================
# PYDANTIC SCHEMAS FOR API VALIDATIONS
# ==========================================
class RegisterSchema(BaseModel):
    course: str
    name: str
    email: EmailStr
    phone: str

class ContactSchema(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str

class ChatPayloadSchema(BaseModel):
    message: str
    state: str = "greeting"
    callbackName: str = ""

class SandboxPayloadSchema(BaseModel):
    tab: str = "python"

# ==========================================
# FRONT-END TEMPLATE ROUTE
# ==========================================
@app.get("/", response_class=HTMLResponse)
def serve_home(request: Request):
    """Serve the rebranded index page template compiled via Jinja2."""
    return templates.TemplateResponse("index.html", {"request": request})

# ==========================================
# API POST ENDPOINTS (PostgreSQL Transactions)
# ==========================================
@app.post("/api/register")
def register_enrollment(payload: RegisterSchema):
    """Log a workshop booking in the PostgreSQL 'enrollments' table."""
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        query = "INSERT INTO enrollments (course, name, email, phone) VALUES (%s, %s, %s, %s)"
        cur.execute(query, (payload.course, payload.name, payload.email, payload.phone))
        
        conn.commit()
        cur.close()
        return JSONResponse(content={"status": "success", "message": "Booking recorded successfully in database."})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database transaction error: {str(e)}")
    finally:
        if conn:
            conn.close()

@app.post("/api/contact")
def create_inquiry(payload: ContactSchema):
    """Log general inquiries in the PostgreSQL 'contacts' table."""
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        query = "INSERT INTO contacts (name, email, subject, message) VALUES (%s, %s, %s, %s)"
        cur.execute(query, (payload.name, payload.email, payload.subject, payload.message))
        
        conn.commit()
        cur.close()
        return JSONResponse(content={"status": "success", "message": "Inquiry successfully logged in database."})
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database transaction error: {str(e)}")
    finally:
        if conn:
            conn.close()

@app.post("/api/run")
def simulate_sandbox(payload: SandboxPayloadSchema):
    """Simulate sandbox visual compiler execution and outputs."""
    tab = payload.tab
    if tab == "python":
        logs = [
            {"text": "Resolving interpreter environmental variables...", "type": "system", "delay": 200},
            {"text": "python 1_data_analytics.py", "type": "input", "delay": 500},
            {"text": "[Pandas Node Engine] Parsing cohort dictionary payload...", "type": "system", "delay": 800},
            {"text": "--- Apollo AI Cohort Analysis ---", "type": "output", "delay": 1100},
            {"text": "cohort        learners  labs_done  total_submissions<br>MIT Kothrud        420         12               5040<br>Corporate          310         12               3720<br>Online            1250          8              10000", "type": "output", "delay": 1500},
            {"text": "Process completed successfully (Exit code: 0)", "type": "system", "delay": 1900}
        ]
    else:
        logs = [
            {"text": "Loading training weights and LLM pipelines...", "type": "system", "delay": 200},
            {"text": "python 2_llm_rag_chain.py", "type": "input", "delay": 500},
            {"text": "[VectorStore] Match found. Loaded 2 document context packets (similarity=0.89).", "type": "system", "delay": 800},
            {"text": "[LLMEngine] Connecting securely to OpenAI API endpoint (model: gpt-4o)...", "type": "system", "delay": 1100},
            {"text": "--- LLM RAG Chain Response ---", "type": "output", "delay": 1500},
            {"text": "<span class='text-white fw-bold'>[Apollo AI Agent Response]:</span> Based on the verified database contexts, Apollo AI Technologies offers high-end experiential modules in Python and Generative AI at MIT EDU Kothrud. Topics emphasize prompt engineering pipelines, vectorized memory RAG loops, and active chatbot structures. Enrollment flat pricing is ₹4,200.", "type": "output", "delay": 2000},
            {"text": "Token Usage: 342 prompt tokens, 95 completion tokens. Roundtrip time: 1.84s.", "type": "system", "delay": 2400},
            {"text": "Process completed successfully (Exit code: 0)", "type": "system", "delay": 2700}
        ]
    return JSONResponse(content={"status": "success", "logs": logs})

@app.post("/api/chat")
def handle_chatbot_interaction(payload: ChatPayloadSchema):
    """Chatbot dialog mapping engine utilizing state machines and writing to PostgreSQL 'leads'."""
    message = payload.message.strip()
    state = payload.state
    callback_name = payload.callbackName
    
    # State 1: Awaiting user name
    if state == "awaiting_callback_name":
        return JSONResponse(content={
            "response": f"Got it, <strong class='text-white'>{message}</strong>. Now, please enter a valid <strong class='text-white'>Email Address</strong> to register the callback request.",
            "state": "awaiting_callback_email",
            "callbackName": message
        })
        
    # State 2: Awaiting user email (performs verification and logs in remote database)
    if state == "awaiting_callback_email":
        if "@" not in message or "." not in message:
            return JSONResponse(content={
                "response": "That doesn't look like a valid email. Please check and re-type your email address so we can register the callback accurately.",
                "state": "awaiting_callback_email",
                "callbackName": callback_name
            })
        
        # Insert Lead registration into live Postgres DB
        conn = None
        try:
            conn = get_db_connection()
            cur = conn.cursor()
            query = "INSERT INTO leads (name, email) VALUES (%s, %s)"
            cur.execute(query, (callback_name, message))
            conn.commit()
            cur.close()
            
            return JSONResponse(content={
                "response": "Success! Your callback request has been securely logged in the Apollo PostgreSQL database. <br><br>An Apollo AI technologies cohort manager will contact you within 2 business hours. Thank you!",
                "state": "greeting",
                "callbackName": ""
            })
        except Exception as e:
            return JSONResponse(content={
                "response": f"Support failed to write to PostgreSQL. Local log: {str(e)}",
                "state": "greeting",
                "callbackName": ""
            })
        finally:
            if conn:
                conn.close()

    # Default State: NLP Routing
    norm = message.lower()
    
    if "python" in norm or "1_data" in norm:
        res = "Our <strong class='text-white'>Python Data Analytics</strong> workshop is a high-fidelity 2-day intensive program hosted live. It covers professional OOP paradigms, clean Pandas compilation scripts, and dataset parsing operations. Enrollment fee is flat <strong class='text-white'>&#8377;4,200/-</strong>."
    elif "ai" in norm or "generative" in norm or "llm" in norm or "rag" in norm:
        res = "The <strong class='text-white'>Generative AI Masterclass</strong> is a co-certified practical workshop. Learn advanced prompt formatting, context retrieval models (RAG), LangChain orchestration pipelines, and deploy custom agents. Fee: flat <strong class='text-white'>&#8377;4,200/-</strong>."
    elif "consult" in norm or "agency" in norm or "service" in norm:
        res = "Apollo AI Technologies provides executive AI consultancy and custom enterprise workshops for organizations. If you want specialized enterprise packages, select **'Register Callback'** to log your request."
    elif "mit" in norm or "kothrud" in norm or "venue" in norm or "where" in norm:
        res = "All our hands-on workshops are held at the premium campus rooms inside <strong class='text-white'>MIT EDU Kothrud (Pune)</strong>. Online hybrid streaming options are also available."
    elif "price" in norm or "fee" in norm or "cost" in norm or "charge" in norm:
        res = "All certified workshops (Python & Generative AI) are priced uniformly at flat <strong class='text-white'>&#8377;4,200/-</strong>, including certifications, materials, and support access."
    elif "certif" in norm or "accredit" in norm or "credential" in norm:
        res = "Yes! Every participant receives high-fidelity co-branded course credentials. Certificates are accredited by campus student councils and our training unit <strong class='text-white'>Apollo AI Technologies</strong>."
    elif "callback" in norm or "register" in norm or "call" in norm or "contact" in norm:
        return JSONResponse(content={
            "response": "I would be happy to register a callback request for you! First, please enter your <strong class='text-white'>Full Name</strong>:",
            "state": "awaiting_callback_name",
            "callbackName": ""
        })
    elif "hello" in norm or "hi " in norm or "hey" in norm:
        res = "Hello! Welcome to Apollo AI Support. Let me know if you would like info on our Python/AI workshops, consultancy services, or campus schedules."
    else:
        res = "I appreciate your message! For direct answers regarding workshops, trainers, or consultancy, click **'Register Callback'** to log your details, or contact us directly at <strong class='text-white'>contact@apolloit.co</strong>."
        
    return JSONResponse(content={
        "response": res,
        "state": "greeting",
        "callbackName": ""
    })

# ==========================================
# LOCAL SERVICE RUNNER
# ==========================================
if __name__ == '__main__':
    import uvicorn
    # Start ASGI container server
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
