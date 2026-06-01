/**
 * Apollo AI Technologies Web Application
 * Main Javascript Engine connected to FastAPI Backend
 */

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
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach(btn => btn.classList.remove("active"));
    
    const activeBtn = document.getElementById(`filter-${category}`);
    if (activeBtn) activeBtn.classList.add("active");

    const cards = document.querySelectorAll(".workshop-card-item");
    cards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
            card.style.display = "block";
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
   DYNAMIC COHORT COUNTDOWN TIMER
   (Always active: target set to +4 days from now)
   ========================================== */
function initCountdown() {
    const daysEl = document.getElementById("countdown-days");
    const hoursEl = document.getElementById("countdown-hours");
    const minsEl = document.getElementById("countdown-mins");
    const secsEl = document.getElementById("countdown-secs");

    if (!daysEl) return;

    let targetDate = localStorage.getItem("apollo_countdown_target");
    if (!targetDate) {
        const now = new Date();
        targetDate = new Date(now.getTime() + (4 * 24 * 60 * 60 * 1000) + (11 * 60 * 60 * 1000) + (42 * 60 * 1000)).getTime();
        localStorage.setItem("apollo_countdown_target", targetDate);
    } else {
        targetDate = parseInt(targetDate);
        if (targetDate < new Date().getTime()) {
            const now = new Date();
            targetDate = new Date(now.getTime() + (4 * 24 * 60 * 60 * 1000) + (11 * 60 * 60 * 1000)).getTime();
            localStorage.setItem("apollo_countdown_target", targetDate);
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
   INTERACTIVE IDE CODE SANDBOX PLAY ZONE
   ========================================== */
let selectedSandboxTab = "python";
let sandboxIsRunning = false;

const pythonCode = `
<span class="code-comment"># 1_data_analytics.py - Analyze cohort data</span>
<span class="code-keyword">import</span> pandas <span class="code-keyword">as</span> pd
<span class="code-keyword">import</span> numpy <span class="code-keyword">as</span> np

data = {
    <span class="code-string">"cohort"</span>: [<span class="code-string">"MIT Kothrud"</span>, <span class="code-string">"Corporate"</span>, <span class="code-string">"Online"</span>],
    <span class="code-string">"learners"</span>: [420, 310, 1250],
    <span class="code-string">"labs_done"</span>: [12, 12, 8]
}
df = pd.DataFrame(data)
df[<span class="code-string">"total_submissions"</span>] = df[<span class="code-string">"learners"</span>] * df[<span class="code-string">"labs_done"</span>]

<span class="code-func">print</span>(<span class="code-string">"--- Apollo AI Cohort Analysis ---"</span>)
<span class="code-func">print</span>(df.to_string(index=<span class="code-keyword">False</span>))
`;

const genaiCode = `
<span class="code-comment"># 2_llm_rag_chain.py - Context-enriched query</span>
<span class="code-keyword">from</span> apollo_ai <span class="code-keyword">import</span> VectorStore, LLMChain

context = VectorStore.query(<span class="code-string">"Apollo core modules"</span>)
prompt = <span class="code-string">f"Context: {context}\\nQuestion: Summarize workshops."</span>

chain = LLMChain(model=<span class="code-string">"gpt-4o"</span>, temperature=0.2)
response = chain.run(prompt)

<span class="code-func">print</span>(<span class="code-string">"--- LLM RAG Chain Response ---"</span>)
<span class="code-func">print</span>(response)
`;

function selectSandboxTab(tab) {
    if (sandboxIsRunning) return;
    
    selectedSandboxTab = tab;
    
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
    
    const container = document.getElementById("ide-console-container");
    if (container) container.scrollTop = container.scrollHeight;
}

function runSandboxCode() {
    if (sandboxIsRunning) return;
    sandboxIsRunning = true;
    
    const welcome = document.getElementById("console-welcome");
    if (welcome) welcome.style.display = "none";
    
    clearConsole();
    
    const btn = document.getElementById("btn-run-code");
    btn.innerHTML = `Compiling... <i class="fa-solid fa-spinner fa-spin ms-1"></i>`;
    btn.disabled = true;

    // Post to FastAPI server-side endpoint
    fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tab: selectedSandboxTab })
    })
    .then(res => {
        if (!res.ok) throw new Error("Server execution failed");
        return res.json();
    })
    .then(data => {
        if (data.status === "success") {
            const targetLogs = data.logs;
            
            targetLogs.forEach(log => {
                setTimeout(() => {
                    appendConsoleLine(log.text, log.type);
                }, log.delay);
            });

            const totalDuration = targetLogs[targetLogs.length - 1].delay + 200;
            setTimeout(() => {
                btn.innerHTML = `Run Script <i class="fa-solid fa-play ms-1"></i>`;
                btn.disabled = false;
                sandboxIsRunning = false;
            }, totalDuration);
        }
    })
    .catch(err => {
        appendConsoleLine(`Error executing script: ${err.message}`, "error");
        btn.innerHTML = `Run Script <i class="fa-solid fa-play ms-1"></i>`;
        btn.disabled = false;
        sandboxIsRunning = false;
    });
}

/* ==========================================
   FULLY FUNCTIONAL SERVER-SIDED AI CHATBOT
   ========================================== */
let chatbotOpen = false;
let chatbotState = "greeting";
let callbackName = "";

function toggleChatbot() {
    const popup = document.getElementById("chatbot-popup");
    const openIcon = document.getElementById("chatbot-icon-open");
    const closeIcon = document.getElementById("chatbot-icon-close");

    chatbotOpen = !chatbotOpen;

    if (chatbotOpen) {
        popup.classList.add("show");
        openIcon.classList.add("d-none");
        closeIcon.classList.remove("d-none");
        
        const msgContainer = document.getElementById("chatbot-messages-box");
        if (msgContainer.children.length === 0) {
            sendBotMessage("Hello! I am <strong class='text-white'>Apollo AI Support</strong>. How can I help you accelerate your technical learning today?");
            setTimeout(() => {
                sendBotMessage("Feel free to select one of our quick options below or type your questions directly here!");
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

    const loader = document.createElement("div");
    loader.className = "chat-msg bot chat-loader-msg";
    loader.innerHTML = `<i class="fa-solid fa-ellipsis fa-bounce text-muted"></i>`;
    container.appendChild(loader);
    container.scrollTop = container.scrollHeight;

    setTimeout(() => {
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
    // Send message parameters to FastAPI backend chat processor
    fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: input,
            state: chatbotState,
            callbackName: callbackName
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to receive bot payload");
        return res.json();
    })
    .then(data => {
        chatbotState = data.state;
        callbackName = data.callbackName || "";
        sendBotMessage(data.response);
    })
    .catch(err => {
        sendBotMessage("Apologies, I encountered an issue connecting to the core server. Please try again shortly.");
    });
}

/* ==========================================
   REGISTRATION MODAL ANCHORING
   ========================================== */
function openRegistrationModal(courseName) {
    const courseSelector = document.getElementById("modal-selected-course");
    if (courseSelector) {
        for (let i = 0; i < courseSelector.options.length; i++) {
            if (courseSelector.options[i].value === courseName) {
                courseSelector.selectedIndex = i;
                break;
            }
        }
    }
    
    const regModal = new bootstrap.Modal(document.getElementById('registerModal'));
    regModal.show();
}

/* ==========================================
   FORM SUBMISSIONS & SUCCESS MODALS
   ========================================== */
function handleContactSubmit(event) {
    event.preventDefault();
    const form = document.getElementById("contact-form");
    
    if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }

    const name = document.getElementById("contact-name").value;
    const email = document.getElementById("contact-email").value;
    const subject = document.getElementById("contact-subject").value;
    const msg = document.getElementById("contact-message").value;

    // POST general inquiry to FastAPI backend
    fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: name,
            email: email,
            subject: subject,
            message: msg
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to record inquiry");
        return res.json();
    })
    .then(data => {
        if (data.status === "success") {
            form.reset();
            form.classList.remove("was-validated");

            const successModal = new bootstrap.Modal(document.getElementById('successModal'));
            successModal.show();
        }
    })
    .catch(err => {
        alert(`Failed to send message: ${err.message}. Please try again.`);
    });
}

function handleModalRegister(event) {
    event.preventDefault();
    const form = document.getElementById("modal-registration-form");

    if (!form.checkValidity()) {
        event.stopPropagation();
        form.classList.add("was-validated");
        return;
    }

    const course = document.getElementById("modal-selected-course").value;
    const name = document.getElementById("modal-register-name").value;
    const email = document.getElementById("modal-register-email").value;
    const phone = document.getElementById("modal-register-phone").value;

    // POST enrollment registration to FastAPI backend
    fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            course: course,
            name: name,
            email: email,
            phone: phone
        })
    })
    .then(res => {
        if (!res.ok) throw new Error("Failed to register enrollment");
        return res.json();
    })
    .then(data => {
        if (data.status === "success") {
            form.reset();
            form.classList.remove("was-validated");

            const registerModalEl = document.getElementById('registerModal');
            const modalInstance = bootstrap.Modal.getInstance(registerModalEl);
            if (modalInstance) modalInstance.hide();

            setTimeout(() => {
                const successModal = new bootstrap.Modal(document.getElementById('successModal'));
                successModal.show();
            }, 400);
        }
    })
    .catch(err => {
        alert(`Failed to complete registration: ${err.message}. Please try again.`);
    });
}
