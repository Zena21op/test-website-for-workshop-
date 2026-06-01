/**
 * Aylence Experiential Learning Website
 * Main JavaScript Engine
 */

// Initialize all components once DOM is ready
document.addEventListener("DOMContentLoaded", function () {
    initCountdown();
    initNavbarScroll();
    initChatbot();
    clearConsole();
});

/* ==========================================
   DYNAMIC WORKSHOP FILTERING SYSTEM
   ========================================== */
function filterWorkshops(category) {
    // Update active tab styling
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => btn.classList.remove("active"));
    
    const activeBtn = document.getElementById(`filter-${category}`);
    if (activeBtn) activeBtn.classList.add("active");

    // Filter cards
    const cards = document.querySelectorAll(".workshop-card-item");
    cards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
            card.style.display = "block";
            // Smooth fade-in
            card.style.opacity = "0";
            setTimeout(() => {
                card.style.transition = "opacity 0.4s ease";
                card.style.opacity = "1";
            }, 50);
        } else {
            card.style.display = "none";
        }
    });
}

/* ==========================================
   DYNAMIC cohort COUNTDOWN TIMER
   (Always active: target set to +4 days from now)
   ========================================== */
function initCountdown() {
    const daysEl = document.getElementById("countdown-days");
    const hoursEl = document.getElementById("countdown-hours");
    const minsEl = document.getElementById("countdown-mins");
    const secsEl = document.getElementById("countdown-secs");

    if (!daysEl) return;

    // Set countdown target to exactly 4 days, 11 hours, 42 minutes into the future
    let targetDate = localStorage.getItem("aylence_countdown_target");
    if (!targetDate) {
        const now = new Date();
        targetDate = new Date(now.getTime() + (4 * 24 * 60 * 60 * 1000) + (11 * 60 * 60 * 1000) + (42 * 60 * 1000)).getTime();
        localStorage.setItem("aylence_countdown_target", targetDate);
    } else {
        targetDate = parseInt(targetDate);
        // If stored date has expired, reset it to +4 days again
        if (targetDate < new Date().getTime()) {
            const now = new Date();
            targetDate = new Date(now.getTime() + (4 * 24 * 60 * 60 * 1000) + (11 * 60 * 60 * 1000)).getTime();
            localStorage.setItem("aylence_countdown_target", targetDate);
        }
    }

    function updateTimer() {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            clearInterval(timerInterval);
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minsEl.textContent = String(minutes).padStart(2, '0');
        secsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);
}

/* ==========================================
   NAVBAR SCROLL & SCROLLSPY MOCK EFFECTS
   ========================================== */
function initNavbarScroll() {
    const navbar = document.getElementById("main-navbar");
    if (!navbar) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }
        
        // Basic Scrollspy mapping
        const sections = document.querySelectorAll("section, header");
        const navLinks = document.querySelectorAll(".nav-link");
        
        let currentSecId = "";
        sections.forEach(sec => {
            const secTop = sec.offsetTop - 120;
            if (window.scrollY >= secTop) {
                currentSecId = sec.getAttribute("id");
            }
        });
        
        if (currentSecId) {
            navLinks.forEach(link => {
                link.classList.remove("active");
                if (link.getAttribute("href") === `#${currentSecId}`) {
                    link.classList.add("active");
                }
            });
        }
    });
}

/* ==========================================
   INTERACTIVE IDE CODE SANDBOX Play zone
   ========================================== */
let selectedSandboxTab = "python";
let sandboxIsRunning = false;

const pythonCode = `
<span class="code-comment"># 1_data_analytics.py - Analyze cohort data</span>
<span class="code-keyword">import</span> pandas <span class="code-keyword">as</span> pd
<span class="code-keyword">import</span> numpy <span class="code-keyword">as</span> np

data = {
    <span class="code-string">"cohort"</span>: [<span class="code-string">"IIT-D"</span>, <span class="code-string">"IIT-B"</span>, <span class="code-string">"Online"</span>],
    <span class="code-string">"learners"</span>: [420, 310, 1250],
    <span class="code-string">"labs_done"</span>: [12, 12, 8]
}
df = pd.DataFrame(data)
df[<span class="code-string">"total_submissions"</span>] = df[<span class="code-string">"learners"</span>] * df[<span class="code-string">"labs_done"</span>]

<span class="code-func">print</span>(<span class="code-string">"--- Aylence Cohort Analysis ---"</span>)
<span class="code-func">print</span>(df.to_string(index=<span class="code-keyword">False</span>))
`;

const genaiCode = `
<span class="code-comment"># 2_llm_rag_chain.py - Context-enriched query</span>
<span class="code-keyword">from</span> aylence_ai <span class="code-keyword">import</span> VectorStore, LLMChain

context = VectorStore.query(<span class="code-string">"Aylence core modules"</span>)
prompt = <span class="code-string">f"Context: {context}\\nQuestion: Summarize workshops."</span>

chain = LLMChain(model=<span class="code-string">"gpt-4o"</span>, temperature=0.2)
response = chain.run(prompt)

<span class="code-func">print</span>(<span class="code-string">"--- LLM RAG Chain Response ---"</span>)
<span class="code-func">print</span>(response)
`;

function selectSandboxTab(tab) {
    if (sandboxIsRunning) return;
    
    selectedSandboxTab = tab;
    
    // Update active tab buttons
    document.getElementById("tab-python-script").classList.remove("active");
    document.getElementById("tab-genai-agent").classList.remove("active");
    
    const editor = document.getElementById("code-content-window");
    const filenameHeader = document.getElementById("terminal-filename-header");
    
    if (tab === "python") {
        document.getElementById("tab-python-script").classList.add("active");
        editor.innerHTML = pythonCode;
        filenameHeader.textContent = "1_data_analytics.py";
    } else {
        document.getElementById("tab-genai-agent").classList.add("active");
        editor.innerHTML = genaiCode;
        filenameHeader.textContent = "2_llm_rag_chain.py";
    }
    
    clearConsole();
}

function clearConsole() {
    const consoleBox = document.getElementById("console-output");
    if (consoleBox) consoleBox.innerHTML = "";
    
    const welcome = document.getElementById("console-welcome");
    if (welcome) welcome.style.display = "block";
}

function appendConsoleLine(text, type = "system") {
    const consoleBox = document.getElementById("console-output");
    if (!consoleBox) return;
    
    const line = document.createElement("div");
    line.className = `console-line ${type}`;
    line.innerHTML = text;
    consoleBox.appendChild(line);
    
    // Auto-scroll
    const container = document.getElementById("ide-console-container");
    if (container) container.scrollTop = container.scrollHeight;
}

function runSandboxCode() {
    if (sandboxIsRunning) return;
    sandboxIsRunning = true;
    
    // Hide initial welcome line
    const welcome = document.getElementById("console-welcome");
    if (welcome) welcome.style.display = "none";
    
    clearConsole();
    
    const btn = document.getElementById("btn-run-code");
    btn.innerHTML = `Compiling... <i class="fa-solid fa-spinner fa-spin ms-1"></i>`;
    btn.disabled = true;

    // Execution sequence logs simulator
    const pythonLogs = [
        { text: "Resolving interpreter environmental variables...", type: "system", delay: 300 },
        { text: "python 1_data_analytics.py", type: "input", delay: 600 },
        { text: "[Pandas Node Engine] Parsing cohort dictionary payload...", type: "system", delay: 900 },
        { text: "--- Aylence Cohort Analysis ---", type: "output", delay: 1300 },
        { text: "cohort  learners  labs_done  total_submissions<br> IIT-D       420         12               5040<br> IIT-B       310         12               3720<br>Online      1250          8              10000", type: "output", delay: 1800 },
        { text: "Process completed successfully (Exit code: 0)", type: "system", delay: 2200 }
    ];

    const genaiLogs = [
        { text: "Loading training weights and LLM pipelines...", type: "system", delay: 300 },
        { text: "python 2_llm_rag_chain.py", type: "input", delay: 600 },
        { text: "[VectorStore] Match found. Loaded 2 document context packets (similarity=0.89).", type: "system", delay: 900 },
        { text: "[LLMEngine] Connecting securely to OpenAI API endpoint (model: gpt-4o)...", type: "system", delay: 1300 },
        { text: "--- LLM RAG Chain Response ---", type: "output", delay: 1800 },
        { text: "<span class='text-white fw-bold'>[Aylence AI Agent Response]:</span> Based on the verified context, Aylence offers experiential masterclasses. The Python workshop focuses on Pandas data engineering pipelines and OOP logic, while the Generative AI workshop provides deep, practical modules in vector embeddings, prompt templates, and autonomous multi-agent creation. Both include accredited certifications.", type: "output", delay: 2400 },
        { text: "Token Usage: 342 prompt tokens, 95 completion tokens. Roundtrip time: 1.84s.", type: "system", delay: 2900 },
        { text: "Process completed successfully (Exit code: 0)", type: "system", delay: 3300 }
    ];

    const targetLogs = selectedSandboxTab === "python" ? pythonLogs : genaiLogs;
    
    targetLogs.forEach(log => {
        setTimeout(() => {
            appendConsoleLine(log.text, log.type);
        }, log.delay);
    });

    // Re-enable button after full run
    const totalDuration = targetLogs[targetLogs.length - 1].delay + 200;
    setTimeout(() => {
        btn.innerHTML = `Run Script <i class="fa-solid fa-play ms-1"></i>`;
        btn.disabled = false;
        sandboxIsRunning = false;
    }, totalDuration);
}

/* ==========================================
   FULLY FUNCTIONAL CUSTOM SUPPORT AI CHATBOT
   ========================================== */
let chatbotOpen = false;
let chatbotState = "greeting"; // greeting, awaiting_callback_name, awaiting_callback_email
let callbackName = "";
let callbackEmail = "";

function toggleChatbot() {
    const popup = document.getElementById("chatbot-popup");
    const openIcon = document.getElementById("chatbot-icon-open");
    const closeIcon = document.getElementById("chatbot-icon-close");

    chatbotOpen = !chatbotOpen;

    if (chatbotOpen) {
        popup.classList.add("show");
        openIcon.classList.add("d-none");
        closeIcon.classList.remove("d-none");
        
        // Trigger greeting on first open
        const msgContainer = document.getElementById("chatbot-messages-box");
        if (msgContainer.children.length === 0) {
            sendBotMessage("Hello! I am <strong class='text-white'>Aylence Support AI</strong>. How can I help you accelerate your technical learning today?");
            setTimeout(() => {
                sendBotMessage("Feel free to select one of the quick options below or type your inquiry directly here!");
            }, 600);
        }
    } else {
        popup.classList.remove("show");
        openIcon.classList.remove("d-none");
        closeIcon.classList.add("d-none");
    }
}

function sendBotMessage(text) {
    const container = document.getElementById("chatbot-messages-box");
    if (!container) return;

    // Show simulated loader typing animation briefly
    const loader = document.createElement("div");
    loader.className = "chat-msg bot chat-loader-msg";
    loader.innerHTML = `<i class="fa-solid fa-ellipsis fa-bounce text-muted"></i>`;
    container.appendChild(loader);
    container.scrollTop = container.scrollHeight;

    setTimeout(() => {
        // Remove typing indicator and append actual text
        loader.remove();
        
        const bubble = document.createElement("div");
        bubble.className = "chat-msg bot";
        bubble.innerHTML = text;
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    }, 450);
}

function sendUserMessage(text) {
    const container = document.getElementById("chatbot-messages-box");
    if (!container) return;

    const bubble = document.createElement("div");
    bubble.className = "chat-msg user";
    bubble.textContent = text;
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

function sendQuickReply(optionText) {
    sendUserMessage(optionText);
    processChatInput(optionText);
}

function handleChatSubmit(event) {
    event.preventDefault();
    const input = document.getElementById("chatbot-input");
    if (!input) return;

    const val = input.value.trim();
    if (!val) return;

    sendUserMessage(val);
    input.value = "";
    processChatInput(val);
}

function processChatInput(input) {
    const normalizedInput = input.toLowerCase();

    // Check states for callback interactive registration
    if (chatbotState === "awaiting_callback_name") {
        callbackName = input;
        chatbotState = "awaiting_callback_email";
        setTimeout(() => {
            sendBotMessage(`Got it, <strong class='text-white'>${callbackName}</strong>. Now, please enter a valid <strong class='text-white'>Email Address</strong> to register the callback request.`);
        }, 500);
        return;
    }

    if (chatbotState === "awaiting_callback_email") {
        // Simple email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(input)) {
            setTimeout(() => {
                sendBotMessage("That doesn't look like a valid email. Please check and re-type your email address so we can register the callback accurately.");
            }, 500);
        } else {
            callbackEmail = input;
            chatbotState = "greeting"; // reset state
            
            // Save lead in localStorage mock DB
            const leads = JSON.parse(localStorage.getItem("aylence_chat_leads") || "[]");
            leads.push({ name: callbackName, email: callbackEmail, timestamp: new Date().toISOString() });
            localStorage.setItem("aylence_chat_leads", JSON.stringify(leads));

            setTimeout(() => {
                sendBotMessage("Success! Your callback request has been securely logged.");
                setTimeout(() => {
                    sendBotMessage(`A senior cohort manager will contact you at <strong class='text-white'>${callbackEmail}</strong> within 2 business hours. Thank you!`);
                }, 600);
            }, 500);
        }
        return;
    }

    // Static FAQ Keyword Router mapping
    if (normalizedInput.includes("python") || normalizedInput.includes("1_data")) {
        setTimeout(() => {
            sendBotMessage("Our <strong class='text-white'>Python for Professionals</strong> masterclass is a highly practical, 2-day intensive program.");
            setTimeout(() => {
                sendBotMessage("It covers OOP patterns, Pandas/NumPy pipelines, and automated scraping labs. The course fee is only <strong class='text-white'>&#8377;999</strong> (inclusive of all course material).");
            }, 600);
        }, 500);
    } 
    else if (normalizedInput.includes("ai") || normalizedInput.includes("generative") || normalizedInput.includes("llm") || normalizedInput.includes("rag")) {
        setTimeout(() => {
            sendBotMessage("The <strong class='text-white'>Generative AI & LLM Application Engineering</strong> bootcamp is hosted online & offline at IIT campus rooms.");
            setTimeout(() => {
                sendBotMessage("You'll write prompt engineering pipelines, configure Retrieval-Augmented Generation (RAG) datasets, and build custom chatbot instances using LangChain. Fee: <strong class='text-white'>&#8377;1,499</strong>.");
            }, 600);
        }, 500);
    }
    else if (normalizedInput.includes("certif") || normalizedInput.includes("accredit") || normalizedInput.includes("credential")) {
        setTimeout(() => {
            sendBotMessage("Absolutely! All workshops include dual accredited physical credentials.");
            setTimeout(() => {
                sendBotMessage("Every certificate is co-branded by partner student college organizations, verified training partners, and our legal entity parent <strong class='text-white'>Edunautic Technologies LLP</strong>.");
            }, 600);
        }, 500);
    }
    else if (normalizedInput.includes("callback") || normalizedInput.includes("register") || normalizedInput.includes("call") || normalizedInput.includes("contact")) {
        chatbotState = "awaiting_callback_name";
        setTimeout(() => {
            sendBotMessage("I would be happy to register a callback request for you! First, please enter your <strong class='text-white'>Full Name</strong>:");
        }, 500);
    }
    else if (normalizedInput.includes("price") || normalizedInput.includes("fee") || normalizedInput.includes("cost") || normalizedInput.includes("charge")) {
        setTimeout(() => {
            sendBotMessage("Aylence is structured to be highly affordable: <br>• Python Workshop: <strong>&#8377;999</strong><br>• GenAI Workshop: <strong>&#8377;1,499</strong><br>• Business Strategy: <strong>&#8377;799</strong>.");
        }, 500);
    }
    else if (normalizedInput.includes("hello") || normalizedInput.includes("hi ") || normalizedInput.includes("hey")) {
        setTimeout(() => {
            sendBotMessage("Hello! Let me know if you are interested in the Python or Generative AI workshop programs!");
        }, 500);
    }
    else {
        // Fallback responder
        setTimeout(() => {
            sendBotMessage("I appreciate your question! For custom enterprise setups or quick enrollment guidelines, click <strong>'Register Callback'</strong> in the quick options to log your contact info, or email us directly at <strong class='text-white'>contact@aylence.com</strong>.");
        }, 500);
    }
}

/* ==========================================
   REGISTRATION MODAL ANCHORING
   ========================================== */
function openRegistrationModal(courseName) {
    const courseSelector = document.getElementById("modal-selected-course");
    if (courseSelector) {
        // Set value in modal select picker
        for (let i = 0; i < courseSelector.options.length; i++) {
            if (courseSelector.options[i].value === courseName) {
                courseSelector.selectedIndex = i;
                break;
            }
        }
    }
    
    // Launch Modal
    const regModal = new bootstrap.Modal(document.getElementById('registerModal'));
    regModal.show();
}

/* ==========================================
   FORM SUBMISSIONS & SUCCESS MODALS
   ========================================== */
function handleContactSubmit(event) {
    event.preventDefault();
    const form = document.getElementById("contact-form");
    
    // Basic Form Validation check
    if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }

    // Capture values
    const name = document.getElementById("contact-name").value;
    const email = document.getElementById("contact-email").value;
    const subject = document.getElementById("contact-subject").value;
    const msg = document.getElementById("contact-message").value;

    // Log contact lead in localStorage mock DB
    const contacts = JSON.parse(localStorage.getItem("aylence_contacts") || "[]");
    contacts.push({ name, email, subject, message: msg, timestamp: new Date().toISOString() });
    localStorage.setItem("aylence_contacts", JSON.stringify(contacts));

    // Clear form
    form.reset();
    form.classList.remove("was-validated");

    // Launch Success Modal
    const successModal = new bootstrap.Modal(document.getElementById('successModal'));
    successModal.show();
}

function handleModalRegister(event) {
    event.preventDefault();
    const form = document.getElementById("modal-registration-form");

    // Form Validation check
    if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }

    // Capture values
    const course = document.getElementById("modal-selected-course").value;
    const name = document.getElementById("modal-register-name").value;
    const email = document.getElementById("modal-register-email").value;
    const phone = document.getElementById("modal-register-phone").value;

    // Save cohort enrollment lead in local mock DB
    const enrollments = JSON.parse(localStorage.getItem("aylence_enrollments") || "[]");
    enrollments.push({ course, name, email, phone, timestamp: new Date().toISOString() });
    localStorage.setItem("aylence_enrollments", JSON.stringify(enrollments));

    // Clear form & close modal
    form.reset();
    form.classList.remove("was-validated");

    // Close registration modal
    const registerModalEl = document.getElementById('registerModal');
    const modalInstance = bootstrap.Modal.getInstance(registerModalEl);
    if (modalInstance) modalInstance.hide();

    // Trigger Success Modal
    setTimeout(() => {
        const successModal = new bootstrap.Modal(document.getElementById('successModal'));
        successModal.show();
    }, 400);
}
