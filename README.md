# 🤖 AuraMind AI — Semantic FAQ Chatbot

AuraMind AI is a visually stunning, premium-grade, client-side FAQ chatbot that performs natural language semantic matching entirely in the browser. Using standard client-side Natural Language Processing (NLP) techniques (without external APIs, Python, or heavy backend libraries), it processes user questions and matches them with stored FAQs in real time.

![AuraMind AI Interface](screenshot.png)

---

## ✨ Features

- **🧠 Custom NLP Engine**: Implements tokenization, contraction expansion, stopword removal, suffix-stripping stemming, TF-IDF vectorization, and Cosine Similarity directly in Javascript.
- **🎨 Glassmorphic Theme**: A modern, responsive, premium dark-mode interface utilizing smooth CSS transitions, glowing background gradients, and micro-animations.
- **📁 Multi-Domain Databases**: Instantly browse, toggle, and search FAQs across three distinct domains:
  - **🛍️ AuraStore** (E-Commerce & Retail Support)
  - **☁️ Nebula Cloud** (Tech & SaaS API Support)
  - **🏠 Lumina Home** (Smart Home & IoT Device Guides)
- **⚡ Interactive Matching Insights**: Displays real-time matching statistics, including **Cosine Similarity scores**, matching stemmed terms, and TF-IDF weights via collapsible debug details inline.
- **💡 Custom FAQ Training**: Teach the chatbot new questions and answers on-the-fly using the built-in drawer; the updated FAQ database is indexed automatically and persists across reloads via `localStorage`.
- **🔍 Intelligent Inputs**: Features real-time query autocomplete suggestions and pre-populated clickable chips to guide users to answers instantly.

---

## 🛠️ The NLP Engine Pipeline

AuraMind AI performs matching through a robust, step-by-step text preprocessing and vectorization pipeline:

```mermaid
graph TD
    A[User Query] --> B[Contraction Expansion]
    B --> C[Tokenization & Cleaning]
    C --> D[Stopword Filtering]
    D --> E[Porter-like Stemming]
    E --> F[TF-IDF Vectorization]
    F --> G[Cosine Similarity Comparison]
    G --> H{Similarity >= 0.15?}
    H -- Yes --> I[Display Best Match + Insights]
    H -- No --> J[Suggest Relevant Alternative FAQs]
```

### 1. Preprocessing (`nlp.js`)
- **Contraction Expansion**: Expands shorthand words (e.g., `don't` $\rightarrow$ `do not`, `it's` $\rightarrow$ `it is`).
- **Tokenization & Normalization**: Strips punctuation, filters empty strings, and converts text to lowercase.
- **Stopword Removal**: Removes ~150 common English filler words (e.g., `the`, `is`, `at`, `which`) to focus on key semantic terms.
- **Suffix Stemming**: Standardizes terms to their word roots (e.g., `shipped`, `shipping`, and `ships` all stem to `ship`).

### 2. Weighting & Matching
- **TF-IDF**: Computes term weights by balancing **Term Frequency (TF)** in the active query against **Inverse Document Frequency (IDF)** across all FAQ documents in the selected category.
- **Cosine Similarity**: Measures the cosine of the angle between the query vector and each FAQ vector in multidimensional space:
  $$\text{Similarity}(\mathbf{A}, \mathbf{B}) = \frac{\mathbf{A} \cdot \mathbf{B}}{\|\mathbf{A}\| \|\mathbf{B}\|}$$
- **Fallback Logic**: If the highest match score is below `0.15`, the bot gracefully triggers fallback mode, suggesting the closest matching questions.

---

## 📂 Project Structure

The project has zero external dependencies and is structured cleanly:

```text
faq-chatbot/
├── index.html       # Structural layout: Sidebar with Knowledge Hub & Chat panel
├── style.css        # Premium styling, glassmorphism, responsive grids, variables
├── nlp.js           # Client-side NLP algorithms (preprocess, stem, TF-IDF, similarity)
├── faqs.js          # Core preloaded FAQ questions, answers, and icons for each category
├── app.js           # Application controller (DOM bindings, typing simulation, state management)
├── screenshot.png   # Application preview mockup
└── README.md        # Technical project documentation
```

---

## 🚀 Getting Started

Since AuraMind AI is built purely with vanilla frontend web technologies, setting it up is incredibly easy:

### Method 1: Double-Click (Simple)
Simply navigate into the directory and double-click **`index.html`** to run the app directly in any modern web browser.

### Method 2: Local Development Server
To run a local server (recommended for optimal performance and file handling):

- **Python 3**:
  ```bash
  python -m http.server 8000
  ```
- **NodeJS/npm**:
  ```bash
  npx serve
  ```

Once running, navigate to `http://localhost:8000` or `http://localhost:3000` in your web browser.

---

## 🔮 Usage Tips
- Try asking questions that use different phrasing from the preloaded list (e.g., type *"where is my package"* instead of *"how can I track my order"*). See how the stemmer and vectorizer successfully map them.
- Click **"🔍 Match Details"** on any bot response bubble to see a breakdown of the cosine similarity calculation, matched terms, and tf-idf calculations.
- Use the **"Teach the Chatbot"** drawer to add custom entries. Once added, test them instantly in the chat box!
