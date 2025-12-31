/* 
  MODERN INTERACTIVITY
  - Shared: Animations, Nav
  - Pages: Index, Prompting, Glossary, Tokenizer, Code
*/

document.addEventListener('DOMContentLoaded', () => {
  // Inject Unifed UI (Header, Footer, Modal)
  injectComponents();

  // Wait for injection to finish (sync) then init
  setTimeout(() => {
    initGlobal();

    // Page Specific Inits
    if (document.querySelector('.stepper-container')) initIndexStepper();
    if (document.getElementById('demoInput')) initIndexDemo();
    if (document.getElementById('optimizeBtn')) initPromptLab();
    if (document.getElementById('termSearch')) initGlossary();
    if (document.getElementById('tokenizerInput')) initTokenizer();
    if (document.querySelector('.code-tabs-wrapper')) initCodeTabs();
    if (document.getElementById('quizStart')) initQuiz();
    if (document.getElementById('trainBtn')) initTraining();
    initSettings(); // This now attaches listeners to the INJECTED modal
  }, 50);
});

/* UI INJECTION SYSTEM */
function injectComponents() {
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';

  // 1. HEADER
  const headerHTML = `
  <header class="navbar fade-in-up">
    <div class="container nav-container">
      <a href="index.html" class="logo">
        <span class="logo-icon">✨</span> LLM<span class="highlight">Explained</span>
      </a>
      <button class="menu-toggle" aria-label="Toggle Menu"><span class="bar"></span><span class="bar"></span></button>
      <nav class="nav-links">
        <a href="index.html" class="nav-link ${page === 'index.html' || page === '' ? 'active' : ''}">Home</a>
        <a href="prompting.html" class="nav-link ${page === 'prompting.html' ? 'active' : ''}">Prompt Lab</a>
        <a href="tokenizer.html" class="nav-link ${page === 'tokenizer.html' ? 'active' : ''}">Tokenizer</a>
        <a href="architecture.html" class="nav-link ${page === 'architecture.html' ? 'active' : ''}">Architecture</a>
        <a href="timeline.html" class="nav-link ${page === 'timeline.html' ? 'active' : ''}">History</a>
        <a href="code-snippets.html" class="nav-link ${page === 'code-snippets.html' ? 'active' : ''}">Code</a>
        <a href="glossary.html" class="nav-link ${page === 'glossary.html' ? 'active' : ''}">Glossary</a>
        <a href="quiz.html" class="nav-link ${page === 'quiz.html' ? 'active' : ''}">Quiz</a>
        <a href="training.html" class="nav-link ${page === 'training.html' ? 'active' : ''}">Training</a>
      </nav>
      <button id="themeToggle" class="icon-btn theme-toggle" aria-label="Toggle Theme">
        <svg class="sun-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
        <svg class="moon-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="display:none"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
      </button>
    </div>
  </header>`;

  // 2. FOOTER
  const footerHTML = `
  <footer class="footer">
    <div class="container footer-content">
      <div class="brand">
        <span>LLM Explained</span>
        <p class="tiny">Made for educational purposes.</p>
      </div>
      <div class="links">
        <a href="#">Privacy</a>
        <a href="#">Terms</a>
      </div>
    </div>
  </footer>`;

  // 3. SETTINGS MODAL
  const modalHTML = `
  <div id="settingsModal" class="modal-overlay hidden">
    <div class="glass-panel modal-content fade-in-up">
        <div class="flex-spread">
            <h3>⚙️ API Settings</h3>
            <button id="closeSettingsBtn" class="icon-btn">✕</button>
        </div>
        <p class="muted my-2">Enter your API Key to enable real AI responses in the Prompt Lab and Demo.</p>
        <div class="control-group">
            <label>Provider</label>
            <select id="apiProvider" class="w-full">
                <option value="gemini">Google Gemini</option>
                <option value="openai">OpenAI (GPT)</option>
            </select>
        </div>
        <div class="control-group mt-2">
            <label>API Key</label>
            <input type="password" id="apiKeyInput" placeholder="sk-..." class="w-full">
        </div>
        <button id="saveKeyBtn" class="btn btn-primary mt-2 full-width">Save Key</button>
        <p id="keyStatus" class="tiny center mt-1 muted">Keys are stored locally in your browser.</p>
    </div>
  </div>
  <button id="openSettingsBtn" class="settings-trigger" aria-label="Settings">⚙️</button>`;

  // Inject
  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

/* QUIZ: Game Logic */
function initQuiz() {
  const startBtn = document.getElementById('startBtn'); // Fix ID in HTML if needed
  const quizStart = document.getElementById('quizStart');
  const quizContainer = document.getElementById('quizContainer');
  const quizResult = document.getElementById('quizResult');

  const questionText = document.getElementById('questionText');
  const optionsContainer = document.getElementById('optionsContainer');
  const currentQSpan = document.getElementById('currentQ');
  const progressFill = document.getElementById('progressFill');
  const scoreVal = document.getElementById('scoreVal');
  const finalScoreSpan = document.getElementById('finalScore');
  const feedbackMsg = document.getElementById('feedbackMsg');

  const questions = [
    {
      q: "What does 'GPT' stand for?",
      options: ["Generative Pre-trained Transformer", "Guided Processing Tool", "Global Python Tokenizer", "General Purpose Text"],
      correct: 0
    },
    {
      q: "Which part of a Transformer focuses attention on relevant words?",
      options: ["The Encoder", "Self-Attention Mechanism", "The Tokenizer", "Gradient Descent"],
      correct: 1
    },
    {
      q: "What is a 'Token'?",
      options: ["A cryptocurrency coin", "A chunk of text (word/sub-word) used by the model", "The speed of the model", "A type of prompt"],
      correct: 1
    },
    {
      q: "What is 'Hallucination' in AI?",
      options: ["When the AI sleeps", "When the AI generates confident but false info", "A feature for creative writing", "A virus"],
      correct: 1
    },
    {
      q: "Which parameter controls the randomness of the output?",
      options: ["Top-P", "Temperature", "Learning Rate", "Batch Size"],
      correct: 1
    },
    {
      q: "Who published the 'Attention Is All You Need' paper?",
      options: ["OpenAI", "Google DeepMind", "Meta", "Google Brain/Research"],
      correct: 3
    },
    {
      q: "What was the first famous chatbot (1966)?",
      options: ["Deep Blue", "Siri", "ELIZA", "ChatGPT"],
      correct: 2
    },
    {
      q: "What is 'Few-Shot' prompting?",
      options: ["Giving the AI a few examples", "Shooting few tokens", "A defined context length", "Prompting with images"],
      correct: 0
    },
    {
      q: "Embeddings turn words into...",
      options: ["Other words", "Images", "High-dimensional vectors (numbers)", "Javascript code"],
      correct: 2
    },
    {
      q: "What limits how much text an LLM can remember at once?",
      options: ["Internet speed", "Context Window", "Hard drive space", "Electricity"],
      correct: 1
    }
  ];

  let currentIdx = 0;
  let score = 0;

  // Fix button ID if needed
  const startTrigger = document.getElementById('startQuizBtn') || document.getElementById('startBtn');
  if (startTrigger) {
    startTrigger.addEventListener('click', () => {
      quizStart.classList.add('hidden');
      quizContainer.classList.remove('hidden');
      loadQuestion();
    });
  }

  if (document.getElementById('restartBtn')) {
    document.getElementById('restartBtn').addEventListener('click', () => {
      currentIdx = 0;
      score = 0;
      quizResult.classList.add('hidden');
      quizContainer.classList.remove('hidden');
      loadQuestion();
    });
  }

  function loadQuestion() {
    const q = questions[currentIdx];
    questionText.textContent = q.q;
    currentQSpan.textContent = currentIdx + 1;
    scoreVal.textContent = score;
    progressFill.style.width = `${((currentIdx) / questions.length) * 100}%`;
    optionsContainer.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.onclick = () => checkAnswer(idx, q.correct, btn);
      optionsContainer.appendChild(btn);
    });
  }

  function checkAnswer(selected, correct, btn) {
    // Disable all
    const allBtns = optionsContainer.querySelectorAll('.quiz-option');
    allBtns.forEach(b => b.classList.add('disabled'));

    if (selected === correct) {
      btn.classList.add('correct');
      score += 10;
      scoreVal.textContent = score;
    } else {
      btn.classList.add('wrong');
      // Highlight correct
      allBtns[correct].classList.add('correct');
    }

    setTimeout(() => {
      nextQuestion();
    }, 1500);
  }

  function nextQuestion() {
    currentIdx++;
    if (currentIdx < questions.length) {
      loadQuestion();
    } else {
      showResults();
    }
  }

  function showResults() {
    quizContainer.classList.add('hidden');
    quizResult.classList.remove('hidden');
    finalScoreSpan.textContent = score;

    if (score === 100) feedbackMsg.textContent = "Perfect! You are an LLM Whisperer! 🤖✨";
    else if (score >= 70) feedbackMsg.textContent = "Great job! You know your stuff.";
    else feedbackMsg.textContent = "Keep learning! Review the sections and try again.";
  }
}

/* GLOBAL: Nav & Scroll Animations */
function initGlobal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-in-up, .reveal-left, .reveal-right, .reveal-up').forEach(el => observer.observe(el));

  // Mobile Menu
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      links.classList.toggle('open');
    });
  }
}

/* INDEX: Stepper */
function initIndexStepper() {
  const buttons = document.querySelectorAll('.step-btn');
  const panels = document.querySelectorAll('.step-panel');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.getAttribute('data-target')).classList.add('active');
    });
  });
}

/* INDEX: Demo */
function initIndexDemo() {
  const predictBtn = document.getElementById('predictBtn');
  const inputEl = document.getElementById('demoInput');
  const outputEl = document.getElementById('tokenOutput');
  const tempSlider = document.getElementById('tempSlider');
  const tempValue = document.getElementById('tempValue');

  const vocab = ["future", "bright", "unknown", "exciting", "ours", "now", "AI", "code", "learning", "human", "machine"];

  tempSlider.addEventListener('input', (e) => tempValue.textContent = e.target.value);

  predictBtn.addEventListener('click', () => {
    predictBtn.disabled = true;
    predictBtn.innerHTML = 'Thinking...';
    setTimeout(() => {
      const temp = parseFloat(tempSlider.value);
      const nextWord = pickWord(vocab, temp);

      const span = document.createElement('span');
      span.className = 'token-chip';
      span.textContent = nextWord;
      outputEl.appendChild(span);

      inputEl.value = inputEl.value + " " + nextWord;
      predictBtn.disabled = false;
      predictBtn.innerHTML = 'Predict Next ✨';
      outputEl.scrollTop = outputEl.scrollHeight;
    }, 400 + Math.random() * 400);
  });
}

function pickWord(list, temp) {
  if (temp > 0.7) return list[Math.floor(Math.random() * list.length)];
  const range = Math.max(1, Math.floor(list.length * temp)) + 2;
  const subset = list.slice(0, range);
  return subset[Math.floor(Math.random() * subset.length)];
}

/* PROMPTING: Lab */
/* PROMPTING: Lab */
function initPromptLab() {
  const btn = document.getElementById('optimizeBtn');
  const target = document.querySelector('.type-target');
  const output = document.getElementById('goodOutputBox');
  const badPrompt = "Tell the team about the meeting tomorrow at 10am."; // Hardcoded match from HTML

  if (!btn) return;

  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = "Optimizing...";
    target.textContent = "";

    // 1. Try Real API
    const realResponse = await callLLM(`Optimize this prompt to be professional and concise, acting as a Project Manager: "${badPrompt}"`);

    if (realResponse) {
      // Simple typewriter for real response
      let i = 0;
      target.textContent = "";
      // We'll just show the text directly for speed, or fast type
      target.textContent = "Analyzing...";

      setTimeout(() => {
        target.textContent = "";
        let j = 0;
        const typeHeader = setInterval(() => {
          target.textContent += realResponse.charAt(j);
          j++;
          if (j >= realResponse.length) clearInterval(typeHeader);
        }, 10);

        output.innerHTML = `
                <hr>
                <p class="tiny">AI Response (Real API):</p>
                <p class="muted">${realResponse.replace(/\n/g, '<br>')}</p>
                <p style="color:var(--success); font-size:0.85rem">✅ Generated live from LLM.</p>
            `;
        output.style.opacity = 1;
        btn.disabled = false;
        btn.textContent = "Optimized ✨";
      }, 500);
      return;
    }

    // 2. Fallback Mock Logic
    const goodText = "Act as a professional project manager. Write a concise email to the team regarding the Q4 Kickoff meeting. Include: Agenda, Time (10 AM), and Zoom link.";
    let i = 0;
    const interval = setInterval(() => {
      target.textContent += goodText.charAt(i);
      i++;
      if (i >= goodText.length) {
        clearInterval(interval);
        setTimeout(() => {
          output.innerHTML = `
            <hr>
            <p class="tiny">AI Response (Simulation):</p>
            <p>"Subject: Q4 Kickoff Meeting - Agenda & Details</p>
            <p>Hi Team,</p>
            <p>Please join us for the Q4 Kickoff tomorrow at 10:00 AM. We will discuss quarterly goals and KPIs. Link: zoom.us/j/123."</p>
            <p style="color:var(--success); font-size:0.85rem">✅ Clear context, role, and details.</p>
          `;
          output.style.opacity = 1;
          btn.textContent = "Optimized ✨";
          btn.disabled = false;
        }, 500);
      }
    }, 30);
  });
}

/* GLOSSARY: Search */
function initGlossary() {
  const input = document.getElementById('termSearch');
  const grid = document.getElementById('glossaryGrid');
  const cards = grid.querySelectorAll('.term-card');
  const noRes = document.getElementById('noResults');

  input.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    let hiddenCount = 0;

    cards.forEach(card => {
      const term = card.getAttribute('data-term');
      const text = card.innerText.toLowerCase();
      if (term.includes(q) || text.includes(q)) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
        hiddenCount++;
      }
    });

    if (hiddenCount === cards.length) noRes.classList.remove('hidden');
    else noRes.classList.add('hidden');
  });
}

/* TOKENIZER: Visualizer */
function initTokenizer() {
  const textarea = document.getElementById('tokenizerInput');
  const viz = document.getElementById('tokenViz');
  const countChar = document.getElementById('charCount');
  const countWord = document.getElementById('wordCount');
  const countToken = document.getElementById('tokenCount');

  const update = () => {
    const text = textarea.value;
    countChar.textContent = text.length;
    countWord.textContent = text.trim() ? text.trim().split(/\s+/).length : 0;

    // Fake logic: split by space, but also punctuation to simulate tokens
    // Real tokenizer needs big logic. We approximate: 1 word ~ 1.3 tokens or so, but let's just split chunks.
    const tokens = text.match(/[\w']+|[.,!?;:]|\s+/g) || [];

    countToken.textContent = tokens.length;
    viz.innerHTML = '';

    // Color cycle
    const colors = ['c1', 'c2', 'c3', 'c4'];

    tokens.forEach((t, i) => {
      const span = document.createElement('span');
      span.className = `t-chunk ${colors[i % 4]}`;
      // replace space with visible char if needed, or just let it visualize spacing
      span.textContent = t;
      viz.appendChild(span);
    });
  };

  textarea.addEventListener('input', update);
  update(); // run init
}

/* CODE: Tabs */
function initCodeTabs() {
  const btns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.code-panel');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const lang = btn.getAttribute('data-lang');
      document.getElementById(lang).classList.add('active');
    });
  });

  // Copy Buttons
  document.querySelectorAll('.copy-btn').forEach(c => {
    c.addEventListener('click', () => {
      const parent = c.closest('.code-panel');
      const code = parent.querySelector('code').innerText;
      navigator.clipboard.writeText(code);
      const original = c.innerText;
      c.innerText = 'Copied!';
      setTimeout(() => c.innerText = original, 1500);
    });
  });
}

/* TRAINING: Simulator Logic */
function initTraining() {
  const trainBtn = document.getElementById('trainBtn');
  const resetBtn = document.getElementById('resetTrainBtn');
  const lrSlider = document.getElementById('lrSlider');
  const lrValue = document.getElementById('lrValue');
  const lossVal = document.getElementById('currentLoss');
  const epochBadge = document.getElementById('epochBadge');
  const overlay = document.getElementById('trainCompleteOverlay');

  // Chart setup
  const cvsChart = document.getElementById('lossChart');
  const ctxChart = cvsChart.getContext('2d');

  // Net setup
  const cvsNet = document.getElementById('netCanvas');
  const ctxNet = cvsNet.getContext('2d');

  let training = false;
  let epoch = 0;
  let loss = 2.5;
  let learningRate = 0.01;
  let history = []; // array of loss values
  let animationId;

  // Resize canvas
  function resize() {
    cvsChart.width = cvsChart.offsetWidth;
    cvsChart.height = cvsChart.offsetHeight;
    cvsNet.width = cvsNet.offsetWidth;
    cvsNet.height = cvsNet.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Network State
  const layers = [3, 5, 4, 2]; // Nodes per layer
  const neurons = [];
  const connections = [];

  // Init Neurons
  function initNet() {
    neurons.length = 0;
    connections.length = 0;
    const paddingX = cvsNet.width / (layers.length + 1);

    layers.forEach((count, lIdx) => {
      const layerNodes = [];
      const paddingY = cvsNet.height / (count + 1);
      for (let i = 0; i < count; i++) {
        layerNodes.push({
          x: paddingX * (lIdx + 1),
          y: paddingY * (i + 1),
          active: 0
        });
      }
      neurons.push(layerNodes);
    });

    // Init Connections
    for (let l = 0; l < layers.length - 1; l++) {
      for (let i = 0; i < neurons[l].length; i++) {
        for (let j = 0; j < neurons[l + 1].length; j++) {
          connections.push({
            from: neurons[l][i],
            to: neurons[l + 1][j],
            weight: Math.random(),
            pulse: 0
          });
        }
      }
    }
  }

  lrSlider.addEventListener('input', (e) => {
    learningRate = parseFloat(e.target.value);
    lrValue.textContent = learningRate.toFixed(3);
  });

  trainBtn.addEventListener('click', () => {
    if (training) {
      stopTraining();
    } else {
      startTraining();
    }
  });

  resetBtn.addEventListener('click', () => {
    stopTraining();
    epoch = 0;
    loss = 2.5;
    history = [];
    overlay.classList.add('hidden');
    epochBadge.textContent = 'Epoch: 0';
    lossVal.textContent = '2.500';
    initNet(); // new weights
    drawLoop(); // one frame
  });

  function startTraining() {
    if (loss < 0.05) return; // already done
    training = true;
    trainBtn.textContent = 'Stop Training';
    trainBtn.classList.add('btn-stop'); // styling
    loop();
  }

  function stopTraining() {
    training = false;
    trainBtn.textContent = 'Resume Training';
    trainBtn.classList.remove('btn-stop');
    cancelAnimationFrame(animationId);
  }

  function loop() {
    if (!training) return;

    // Simulate Training Math
    // Loss decays exponentially based on LR, plus some noise
    const decay = learningRate * (loss * 0.5) + (Math.random() * 0.005);
    loss = Math.max(0.01, loss - decay);

    if (Math.random() > 0.5) epoch++;

    history.push(loss);
    if (history.length > 200) history.shift();

    // UI Updates
    lossVal.textContent = loss.toFixed(3);
    epochBadge.textContent = `Epoch: ${epoch}`;

    // Finish check
    if (loss < 0.05) {
      stopTraining();
      trainBtn.textContent = 'Training Complete';
      overlay.classList.remove('hidden');
    }

    drawNet();
    drawChart();

    animationId = requestAnimationFrame(loop);
  }

  // Draw Functions
  function drawChart() {
    const w = cvsChart.width;
    const h = cvsChart.height;
    ctxChart.clearRect(0, 0, w, h);

    if (history.length < 2) return;

    ctxChart.beginPath();
    ctxChart.strokeStyle = '#60a5fa'; // Blue
    ctxChart.lineWidth = 2;

    const step = w / 200; // view window

    history.forEach((val, i) => {
      // Map loss 2.5 -> 0 to height
      const y = h - ((val / 2.5) * (h - 20));
      const x = i * step;
      if (i === 0) ctxChart.moveTo(x, y);
      else ctxChart.lineTo(x, y);
    });
    ctxChart.stroke();

    // Grid grid
    ctxChart.strokeStyle = 'rgba(255,255,255,0.1)';
    ctxChart.lineWidth = 1;
    ctxChart.beginPath();
    ctxChart.moveTo(0, h - 20); ctxChart.lineTo(w, h - 20);
    ctxChart.stroke();
  }

  function drawNet() {
    const w = cvsNet.width;
    const h = cvsNet.height;
    ctxNet.clearRect(0, 0, w, h); // clear

    // animate connections
    connections.forEach(c => {
      // Draw line
      ctxNet.beginPath();
      // Alpha based on weight + random pulse if training
      const alpha = training ? (0.1 + Math.random() * 0.4) : 0.2;
      ctxNet.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctxNet.lineWidth = 1;
      ctxNet.moveTo(c.from.x, c.from.y);
      ctxNet.lineTo(c.to.x, c.to.y);
      ctxNet.stroke();

      // Traveling pulse
      if (training) {
        c.pulse += learningRate * 2; // speed
        if (c.pulse > 1) c.pulse = 0;
        const px = c.from.x + (c.to.x - c.from.x) * c.pulse;
        const py = c.from.y + (c.to.y - c.from.y) * c.pulse;

        ctxNet.beginPath();
        ctxNet.fillStyle = '#60a5fa';
        ctxNet.arc(px, py, 2, 0, Math.PI * 2);
        ctxNet.fill();
      }
    });

    // Draw neurons
    neurons.forEach(layer => {
      layer.forEach(n => {
        ctxNet.beginPath();
        ctxNet.fillStyle = '#1e293b'; // Slate 800
        ctxNet.strokeStyle = training ? '#60a5fa' : '#94a3b8';
        ctxNet.lineWidth = 2;
        ctxNet.arc(n.x, n.y, 6, 0, Math.PI * 2);
        ctxNet.fill();
        ctxNet.stroke();
      });
    });
  }

  function drawLoop() {
    drawNet();
  }

  initNet();
  drawLoop();
}

/* API & SETTINGS Logic */
function initSettings() {
  const modal = document.getElementById('settingsModal');
  const openBtn = document.getElementById('openSettingsBtn');
  const closeBtn = document.getElementById('closeSettingsBtn');
  const saveBtn = document.getElementById('saveKeyBtn');
  const keyInput = document.getElementById('apiKeyInput');
  const providerSelect = document.getElementById('apiProvider');
  const statusMsg = document.getElementById('keyStatus');

  if (!openBtn) return; // Not all pages might have it yet

  // Load saved
  const savedKey = localStorage.getItem('llm_api_key');
  const savedProvider = localStorage.getItem('llm_provider');
  if (savedKey) {
    keyInput.value = savedKey;
    statusMsg.textContent = "✅ Key saved via LocalStorage";
    statusMsg.style.color = "var(--success)";
  }
  if (savedProvider) providerSelect.value = savedProvider;

  openBtn.addEventListener('click', () => {
    modal.classList.remove('hidden');
  });

  closeBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  saveBtn.addEventListener('click', () => {
    const key = keyInput.value.trim();
    const provider = providerSelect.value;

    if (key) {
      localStorage.setItem('llm_api_key', key);
      localStorage.setItem('llm_provider', provider);
      statusMsg.textContent = "✅ Saved! Refreshing...";
      setTimeout(() => location.reload(), 1000);
    } else {
      localStorage.removeItem('llm_api_key');
      statusMsg.textContent = "🗑️ Key removed.";
    }
  });

  // Close on click outside
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}

// REAL API CALLER
async function callLLM(prompt) {
  const key = localStorage.getItem('llm_api_key');
  const provider = localStorage.getItem('llm_provider') || 'gemini';

  if (!key) return null; // Fallback to mock

  try {
    if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    }
    else if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 100
        })
      });
      const data = await response.json();
      return data.choices[0].message.content;
    }
  } catch (e) {
    console.error("API Call Failed", e);
    return "Error: Could not fetch from API. Check your key.";
  }
  return null;
}

// Override Mock Functions with Hybrid (Try API -> Fallback Mock)
const originalPromptLogic = initPromptLab; // Keep ref if needed, but we'll specific override inside functions if I could re-write them.
// Since I can't easily re-write the specific inner logic of initPromptLab without replacing the whole block,
// I will rely on the fact that I'm "Adding" this logic.
// Ideally, I should have modified `initPromptLab` and `initIndexDemo` to use `callLLM`.
// Let's do a targeted replace for those functions in the next step.
