# AuraMind AI — FAQ Chatbot

## 📋 Introduction
AuraMind AI is a visually stunning, client-side FAQ chatbot that performs semantic matching entirely in the browser using custom-built Natural Language Processing (NLP) techniques. It matches user queries against multiple knowledge domains (E-Commerce, Cloud SaaS, IoT Smart Home) with zero external API dependencies.

---

## 👨‍💻 Developed By
**CHELIKANI MADHAV CHARAN**
- 🔗 **LinkedIn**: [www.linkedin.com/in/madhav-charan-chelikani-339a44323](http://www.linkedin.com/in/madhav-charan-chelikani-339a44323)
- 🖥️ **GitHub**: [https://github.com/madhavcharan22](https://github.com/madhavcharan22)

---

## ✨ Features
- **Client-Side NLP Pipeline**: Implements tokenization, contraction expansion, stopword filtering, stemming, TF-IDF vectorization, and Cosine Similarity in pure JavaScript.
- **2-Column Layout**: A clean sidebar for selecting active product domains (AuraStore, Nebula Cloud, Lumina Home) and an interactive chat window for conversations.
- **Dynamic Learning**: Users can add new custom Q&A pairs on-the-fly using the "Teach the Bot" panel, which updates the search index instantly and persists data using `localStorage`.
- **Inline Match Insights**: Toggle "🔍 Match Details" on any response bubble to view Cosine Similarity scores and overlapping keyword stems.
- **Smart Suggestions & Autocomplete**: Autocomplete tray suggesting relevant queries as you type, and quick clickable chips to guide conversations.

---

## 🛠️ Tech Stack
- **Structure**: Semantic HTML5
- **Style**: Custom Vanilla CSS (with glassmorphism, responsive grid layout, and smooth animations)
- **Engine**: Pure Vanilla JavaScript (Client-side scripts for NLP, UI binding, and state management)

---

## 📸 Interface Preview
![AuraMind AI Screenshot](screenshot.png)

---

## 🚀 How to Run
Since AuraMind AI is built purely with vanilla frontend web technologies, setting it up is incredibly easy:
1. Clone or download this repository.
2. Open `index.html` directly in any web browser, **OR**
3. Spin up a local server to avoid browser cache issues:
   - Using Python: 
     ```bash
     python -m http.server 8000
     ```
   - Using NodeJS/npm: 
     ```bash
     npx serve
     ```
4. Open `http://localhost:8000` or `http://localhost:3000` in your web browser.

---

## 🎓 Learning Outcome
- **Custom NLP in Frontend**: Gained deep hands-on experience implementing standard text processing algorithms (tokenization, stopword lists, and suffix-stripping stemmers) directly in vanilla JavaScript without heavy third-party packages.
- **Vector Space Representation**: Developed mathematical understanding of TF-IDF weighting and Cosine Similarity equations to measure angular distance between search vectors.
- **State Management & Persistence**: Implemented synchronization between dynamic user configurations, dynamic NLP database changes, and persistent local storage states.
- **Premium UI/UX Design**: Created responsive layouts utilizing CSS custom properties, backdrop filters, and CSS transitions to provide high-end interactive interfaces.
