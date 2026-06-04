/**
 * AuraMind AI — Simplified Application Controller
 * Clean chat interactions with inline NLP match details
 */

document.addEventListener("DOMContentLoaded", () => {
    // ── STATE ──
    let currentCategory = "ecommerce";
    let activeFaqs = {};

    // ── LOAD / SAVE ──
    function loadKnowledgeBase() {
        const stored = localStorage.getItem("auramind_kb");
        if (stored) {
            try { activeFaqs = JSON.parse(stored); }
            catch { activeFaqs = JSON.parse(JSON.stringify(window.DEFAULT_FAQ_CATEGORIES)); }
        } else {
            activeFaqs = JSON.parse(JSON.stringify(window.DEFAULT_FAQ_CATEGORIES));
        }
    }

    function saveKnowledgeBase() {
        localStorage.setItem("auramind_kb", JSON.stringify(activeFaqs));
    }

    // ── DOM REFS ──
    const topicOptions = document.getElementById("topicOptions");
    const faqList = document.getElementById("faqList");
    const faqCount = document.getElementById("faqCount");
    const addFaqForm = document.getElementById("addFaqForm");
    const newQuestionInput = document.getElementById("newQuestion");
    const newAnswerInput = document.getElementById("newAnswer");
    const chatBotStatus = document.getElementById("chatBotStatus");
    const clearChatBtn = document.getElementById("clearChatBtn");
    const chatMessages = document.getElementById("chatMessages");
    const suggestionChips = document.getElementById("suggestionChips");
    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const autocompleteSuggestions = document.getElementById("autocompleteSuggestions");
    const drawerHeader = document.getElementById("drawerHeader");
    const teachBotDrawer = document.getElementById("teachBotDrawer");

    // ── INIT ──
    function init() {
        loadKnowledgeBase();
        renderTopics();
        switchTopic(currentCategory, false);
        greet();
    }

    // ── TOPIC SELECTORS ──
    function renderTopics() {
        topicOptions.innerHTML = "";
        Object.keys(activeFaqs).forEach(key => {
            const cat = activeFaqs[key];
            const card = document.createElement("div");
            card.className = `topic-card ${key === currentCategory ? "active" : ""}`;
            card.dataset.category = key;
            card.innerHTML = `
                <div class="topic-icon">${cat.icon}</div>
                <div class="topic-details">
                    <h4>${cat.title}</h4>
                    <p>${cat.description}</p>
                </div>`;
            card.addEventListener("click", () => switchTopic(key));
            topicOptions.appendChild(card);
        });
    }

    function switchTopic(key, announce = true) {
        currentCategory = key;
        document.querySelectorAll(".topic-card").forEach(c => {
            c.classList.toggle("active", c.dataset.category === key);
        });
        const cat = activeFaqs[key];
        chatBotStatus.textContent = `Ready to help · ${cat.title}`;
        renderFaqs();
        renderChips(cat.suggestedQuestions);
        if (announce) {
            appendSystem(`Switched to <strong>${cat.title}</strong>. Ask me anything!`);
        }
    }

    // ── SIDEBAR FAQ LIST ──
    function renderFaqs() {
        const faqs = activeFaqs[currentCategory].faqs;
        faqCount.textContent = `${faqs.length} question${faqs.length !== 1 ? "s" : ""}`;
        faqList.innerHTML = "";
        if (faqs.length === 0) {
            faqList.innerHTML = `<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:16px 0">No FAQs yet. Add one below!</div>`;
            return;
        }
        faqs.forEach(faq => {
            const item = document.createElement("div");
            item.className = "faq-item";
            item.innerHTML = `
                <div class="faq-question">
                    <span>${esc(faq.question)}</span>
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
                <div class="faq-answer"><p>${esc(faq.answer)}</p></div>`;
            item.querySelector(".faq-question").addEventListener("click", () => {
                document.querySelectorAll(".faq-item").forEach(el => { if (el !== item) el.classList.remove("expanded"); });
                item.classList.toggle("expanded");
            });
            faqList.appendChild(item);
        });
    }

    // ── SUGGESTION CHIPS ──
    function renderChips(questions) {
        suggestionChips.innerHTML = "";
        questions.slice(0, 4).forEach(q => {
            const chip = document.createElement("div");
            chip.className = "suggestion-chip";
            chip.textContent = q;
            chip.addEventListener("click", () => submitQuery(q));
            suggestionChips.appendChild(chip);
        });
    }

    // ── COLLAPSIBLE DRAWER ──
    drawerHeader.addEventListener("click", () => {
        teachBotDrawer.classList.toggle("expanded");
    });

    // ── ADD CUSTOM FAQ ──
    addFaqForm.addEventListener("submit", e => {
        e.preventDefault();
        const q = newQuestionInput.value.trim();
        const a = newAnswerInput.value.trim();
        if (!q || !a) return;

        activeFaqs[currentCategory].faqs.push({ question: q, answer: a });
        activeFaqs[currentCategory].suggestedQuestions.unshift(q);
        saveKnowledgeBase();
        renderFaqs();
        renderChips(activeFaqs[currentCategory].suggestedQuestions);

        appendSystem(`New FAQ added: <strong>"${esc(q)}"</strong>. Try asking me!`);

        const btn = document.getElementById("addFaqBtn");
        btn.innerHTML = `<span>Added ✓</span>`;
        btn.style.background = "linear-gradient(135deg, hsl(145,80%,40%), hsl(145,80%,45%))";
        btn.disabled = true;
        setTimeout(() => {
            btn.innerHTML = `<span>Add to Database</span><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2.5" fill="none"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
            btn.style.background = "";
            btn.disabled = false;
            newQuestionInput.value = "";
            newAnswerInput.value = "";
        }, 1200);
    });

    // ── CHAT WORKFLOW ──
    function greet() {
        const cat = activeFaqs[currentCategory];
        appendBot(`Hi there! 👋 I'm <strong>AuraMind</strong>, your AI FAQ assistant.<br><br>I'm loaded with the <strong>${cat.title}</strong> knowledge base. Try asking me something like: <em>"${cat.suggestedQuestions[0]}"</em>`);
    }

    function submitQuery(text) {
        text = text.trim();
        if (!text) return;
        appendUser(text);
        chatInput.value = "";
        closeAutocomplete();

        const typingEl = showTyping();
        const faqs = activeFaqs[currentCategory].faqs;
        const result = window.nlp.findBestMatch(text, faqs);

        const delay = 400 + Math.random() * 300;
        setTimeout(() => {
            removeEl(typingEl);

            if (result.bestMatch) {
                appendBot(result.bestMatch.answer, result);
            } else {
                // Fallback: suggest partial matches
                const top = result.allScores.slice(0, 3).filter(s => s.score > 0.02);
                let html = `I couldn't find a strong match for that. `;
                if (top.length > 0) {
                    html += `Did you mean one of these?<div class="fallback-card"><p>Closest matches:</p><ul>`;
                    top.forEach(s => {
                        html += `<li class="fallback-li" data-question="${esc(s.question)}">${esc(s.question)} <span style="color:var(--score-mid);font-size:10px">(${Math.round(s.score * 100)}%)</span></li>`;
                    });
                    html += `</ul></div>`;
                } else {
                    html += `Try rephrasing, or add a new Q&A using the <em>"Teach the Chatbot"</em> panel on the left!`;
                }
                appendBot(html, result);

                // Make fallback questions clickable
                setTimeout(() => {
                    document.querySelectorAll(".fallback-li").forEach(li => {
                        li.addEventListener("click", () => submitQuery(li.dataset.question));
                    });
                }, 50);
            }
        }, delay);
    }

    chatForm.addEventListener("submit", e => {
        e.preventDefault();
        submitQuery(chatInput.value);
    });

    clearChatBtn.addEventListener("click", () => {
        chatMessages.innerHTML = "";
        appendSystem("Chat cleared.");
        greet();
    });

    // ── MESSAGE BUILDERS ──
    function appendUser(text) {
        const t = timeNow();
        const msg = document.createElement("div");
        msg.className = "message message-user";
        msg.innerHTML = `
            <div class="msg-avatar">👤</div>
            <div><div class="msg-content">${esc(text)}</div><div class="msg-time">${t}</div></div>`;
        chatMessages.appendChild(msg);
        scroll();
    }

    function appendBot(html, matchResult) {
        const t = timeNow();
        const msg = document.createElement("div");
        msg.className = "message message-bot";

        // Build inline match details card if we have NLP data
        let detailsHtml = "";
        if (matchResult && matchResult.queryData) {
            const d = matchResult.queryData;
            const score = matchResult.highestScore;
            const scoreClass = score >= 0.15 ? "detail-score-high" : "detail-score-mid";

            // Stem mappings
            let stemPills = "";
            if (d.stemMap) {
                Object.keys(d.stemMap).forEach(orig => {
                    const root = d.stemMap[orig];
                    if (orig !== root) {
                        stemPills += `<span class="detail-pill detail-pill-stem">${esc(orig)} → ${esc(root)}</span>`;
                    }
                });
            }

            // Matched keywords from best match
            let matchPills = "";
            if (matchResult.bestMatch && matchResult.bestMatch.matchedTerms) {
                matchResult.bestMatch.matchedTerms.forEach(term => {
                    matchPills += `<span class="detail-pill detail-pill-match">${esc(term)}</span>`;
                });
            } else if (matchResult.allScores.length > 0 && matchResult.allScores[0].matchedTerms) {
                matchResult.allScores[0].matchedTerms.forEach(term => {
                    matchPills += `<span class="detail-pill detail-pill-match">${esc(term)}</span>`;
                });
            }

            detailsHtml = `
                <button class="match-details-btn" onclick="this.classList.toggle('active');const c=this.nextElementSibling;c.style.maxHeight=c.style.maxHeight?'':'200px';">
                    🔍 Match Details
                    <svg viewBox="0 0 24 24" width="10" height="10" stroke="currentColor" stroke-width="2.5" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="match-details-content">
                    <div class="match-details-card">
                        <div class="match-details-item">
                            <span>Cleaned tokens</span>
                            <div class="detail-pills">${d.filteredTokens.map(t => `<span class="detail-pill">${esc(t)}</span>`).join("")}</div>
                        </div>
                        ${stemPills ? `<div class="match-details-item"><span>Stemming</span><div class="detail-pills">${stemPills}</div></div>` : ""}
                        ${matchPills ? `<div class="match-details-item"><span>Matched terms</span><div class="detail-pills">${matchPills}</div></div>` : ""}
                        <div class="match-details-item">
                            <span>Cosine similarity</span>
                            <span class="${scoreClass}">${(score * 100).toFixed(1)}%</span>
                        </div>
                    </div>
                </div>`;
        }

        msg.innerHTML = `
            <div class="msg-avatar">🤖</div>
            <div>
                <div class="msg-content">${html}${detailsHtml}</div>
                <div class="msg-time">${t}</div>
            </div>`;
        chatMessages.appendChild(msg);
        scroll();
    }

    function appendSystem(html) {
        const el = document.createElement("div");
        el.style.cssText = "text-align:center;font-size:11px;color:var(--text-muted);margin:6px 0;width:100%;letter-spacing:0.2px;";
        el.innerHTML = `— ${html} —`;
        chatMessages.appendChild(el);
        scroll();
    }

    function showTyping() {
        const el = document.createElement("div");
        el.className = "message message-bot";
        el.innerHTML = `
            <div class="msg-avatar">🤖</div>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>`;
        chatMessages.appendChild(el);
        scroll();
        return el;
    }

    // ── AUTOCOMPLETE ──
    chatInput.addEventListener("input", () => {
        const text = chatInput.value.trim().toLowerCase();
        if (text.length < 2) { closeAutocomplete(); return; }
        const matches = activeFaqs[currentCategory].faqs.filter(f => f.question.toLowerCase().includes(text));
        if (!matches.length) { closeAutocomplete(); return; }
        autocompleteSuggestions.innerHTML = "";
        matches.slice(0, 5).forEach(m => {
            const item = document.createElement("div");
            item.className = "autocomplete-item";
            item.textContent = m.question;
            item.addEventListener("click", () => { chatInput.value = m.question; closeAutocomplete(); submitQuery(m.question); });
            autocompleteSuggestions.appendChild(item);
        });
        autocompleteSuggestions.style.display = "block";
    });

    document.addEventListener("click", e => {
        if (!chatInput.contains(e.target) && !autocompleteSuggestions.contains(e.target)) closeAutocomplete();
    });

    function closeAutocomplete() {
        autocompleteSuggestions.innerHTML = "";
        autocompleteSuggestions.style.display = "none";
    }

    // ── HELPERS ──
    function esc(s) {
        return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
    function timeNow() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
    function scroll() { chatMessages.scrollTop = chatMessages.scrollHeight; }
    function removeEl(el) { if (el && el.parentNode) el.parentNode.removeChild(el); }

    // ── GO ──
    init();
});
