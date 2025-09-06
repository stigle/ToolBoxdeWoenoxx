// Navigation SPA
const pages = {
  home: document.getElementById("homePage"),
  tools: document.getElementById("toolsPage"),
  about: document.getElementById("aboutPage"),
};
const navLinks = document.querySelectorAll("nav ul li a");
const menuBtn = document.getElementById("menuBtn");
const navUl = document.getElementById("navLinks");

function showPage(page) {
  Object.values(pages).forEach(p => p.classList.remove("active"));
  pages[page].classList.add("active");
  navLinks.forEach(link => link.classList.remove("active"));
  navLinks.forEach(link => {
    if (link.dataset.page === page) link.classList.add("active");
  });
  if (window.innerWidth < 700) navUl.classList.remove("open");
}
navLinks.forEach(link => {
  link.onclick = e => {
    e.preventDefault();
    showPage(link.dataset.page);
  };
});
menuBtn.onclick = () => navUl.classList.toggle("open");
document.querySelectorAll(".main-btn").forEach(btn => {
  btn.onclick = () => showPage("tools");
});

// Outils SPA
const toolContainer = document.getElementById("toolContainer");
const toolBtns = document.querySelectorAll(".tools-list button");
toolBtns.forEach(btn => {
  btn.onclick = () => {
    toolBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    loadTool(btn.dataset.tool);
  };
});

// Charge le bon outil dans #toolContainer
function loadTool(tool) {
  toolContainer.innerHTML = "";
  switch (tool) {
    case "currency": currencyTool(); break;
    case "password": passwordTool(); break;
    case "shorturl": shorturlTool(); break;
    case "markdown": markdownTool(); break;
    case "jsonxmlcsv": jsonxmlcsvTool(); break;
    case "calculator": calculatorTool(); break;
    case "image": imageTool(); break;
    case "todo": todoTool(); break;
    case "pomodoro": pomodoroTool(); break;
    case "qrcode": qrcodeTool(); break;
    case "textanalyzer": textanalyzerTool(); break;
    default: toolContainer.innerHTML = "";
  }
}

// --- OUTILS ---

// 1. Convertisseur de devises (API Frankfurter)
function currencyTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>💱 Convertisseur de devises</h3>
      <label>Montant</label>
      <input type="number" id="cc-amount" value="1" min="0" />
      <div class="actions">
        <select id="cc-from"></select>
        <span style="align-self:center;">→</span>
        <select id="cc-to"></select>
      </div>
      <button id="cc-convert">Convertir</button>
      <div class="result" id="cc-result"></div>
    </div>
  `;
  const from = document.getElementById("cc-from");
  const to = document.getElementById("cc-to");
  fetch("https://api.frankfurter.app/currencies")
    .then(r => r.json())
    .then(data => {
      Object.keys(data).forEach(cur => {
        from.innerHTML += `<option value="${cur}">${cur}</option>`;
        to.innerHTML += `<option value="${cur}">${cur}</option>`;
      });
      from.value = "EUR";
      to.value = "USD";
    });
  document.getElementById("cc-convert").onclick = () => {
    const amount = document.getElementById("cc-amount").value;
    fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${from.value}&to=${to.value}`)
      .then(r => r.json())
      .then(data => {
        document.getElementById("cc-result").textContent = `${data.rates[to.value]} ${to.value}`;
      });
  };
}

// 2. Générateur de mots de passe
function passwordTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🔒 Générateur de mots de passe</h3>
      <label>Longueur</label>
      <input type="number" id="pw-length" value="12" min="4" max="64" />
      <div class="actions">
        <label><input type="checkbox" id="pw-upper" checked /> Majuscules</label>
        <label><input type="checkbox" id="pw-lower" checked /> Minuscules</label>
        <label><input type="checkbox" id="pw-num" checked /> Chiffres</label>
        <label><input type="checkbox" id="pw-spec" checked /> Spéciaux</label>
      </div>
      <button id="pw-generate">Générer</button>
      <div class="result" id="pw-result"></div>
    </div>
  `;
  document.getElementById("pw-generate").onclick = () => {
    const len = +document.getElementById("pw-length").value;
    let chars = "";
    if (document.getElementById("pw-upper").checked) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (document.getElementById("pw-lower").checked) chars += "abcdefghijklmnopqrstuvwxyz";
    if (document.getElementById("pw-num").checked) chars += "0123456789";
    if (document.getElementById("pw-spec").checked) chars += "!@#$%^&*()-_=+[]{};:,.<>?";
    let pass = "";
    for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
    document.getElementById("pw-result").textContent = pass;
  };
}

// 3. Raccourcisseur d’URL (API is.gd)
function shorturlTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🔗 Raccourcisseur d’URL</h3>
      <label>URL à raccourcir</label>
      <input type="text" id="su-url" placeholder="https://..." />
      <button id="su-short">Raccourcir</button>
      <div class="result" id="su-result"></div>
    </div>
  `;
  document.getElementById("su-short").onclick = () => {
    const url = document.getElementById("su-url").value;
    fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`)
      .then(r => r.text())
      .then(short => {
        document.getElementById("su-result").innerHTML = `<a href="${short}" target="_blank">${short}</a>`;
      });
  };
}

// 4. Bloc-notes Markdown (simple)
function markdownTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>📝 Bloc-notes Markdown</h3>
      <textarea id="md-input" rows="6" placeholder="# Tape ton markdown ici..."></textarea>
      <div class="actions">
        <button id="md-preview">Aperçu</button>
        <button id="md-clear">Effacer</button>
      </div>
      <div class="output" id="md-output"></div>
    </div>
  `;
  document.getElementById("md-preview").onclick = () => {
    const text = document.getElementById("md-input").value;
    document.getElementById("md-output").innerHTML = markdownToHtml(text);
  };
  document.getElementById("md-clear").onclick = () => {
    document.getElementById("md-input").value = "";
    document.getElementById("md-output").innerHTML = "";
  };
}
// Markdown to HTML (mini)
function markdownToHtml(md) {
  return md
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<b>$1</b>')
    .replace(/\*(.*?)\*/gim, '<i>$1</i>')
    .replace(/`(.*?)`/gim, '<code>$1</code>')
    .replace(/\n$/gim, '<br />');
}

// 5. JSON ↔ XML ↔ CSV (simple)
function jsonxmlcsvTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🔄 JSON ↔ XML ↔ CSV</h3>
      <label>Entrée</label>
      <textarea id="jx-input" rows="5" placeholder='{"exemple":123}'></textarea>
      <div class="actions">
        <button id="jx-json2xml">JSON → XML</button>
        <button id="jx-json2csv">JSON → CSV</button>
        <button id="jx-csv2json">CSV → JSON</button>
      </div>
      <div class="output" id="jx-output"></div>
    </div>
  `;
  document.getElementById("jx-json2xml").onclick = () => {
    try {
      const obj = JSON.parse(document.getElementById("jx-input").value);
      document.getElementById("jx-output").textContent = jsonToXml(obj);
    } catch { document.getElementById("jx-output").textContent = "JSON invalide"; }
  };
  document.getElementById("jx-json2csv").onclick = () => {
    try {
      const obj = JSON.parse(document.getElementById("jx-input").value);
      document.getElementById("jx-output").textContent = jsonToCsv(obj);
    } catch { document.getElementById("jx-output").textContent = "JSON invalide"; }
  };
  document.getElementById("jx-csv2json").onclick = () => {
    try {
      const csv = document.getElementById("jx-input").value;
      document.getElementById("jx-output").textContent = JSON.stringify(csvToJson(csv), null, 2);
    } catch { document.getElementById("jx-output").textContent = "CSV invalide"; }
  };
}
// JSON → XML (simple)
function jsonToXml(obj, root = "root") {
  let xml = `<${root}>`;
  for (let k in obj) {
    xml += typeof obj[k] === "object"
      ? jsonToXml(obj[k], k)
      : `<${k}>${obj[k]}</${k}>`;
  }
  return xml + `</${root}>`;
}
// JSON → CSV (simple, array of objects)
function jsonToCsv(obj) {
  let arr = Array.isArray(obj) ? obj : [obj];
  let keys = Object.keys(arr[0]);
  let csv = keys.join(",") + "\n";
  arr.forEach(row => {
    csv += keys.map(k => row[k]).join(",") + "\n";
  });
  return csv;
}
// CSV → JSON (simple)
function csvToJson(csv) {
  let [head, ...lines] = csv.trim().split("\n");
  let keys = head.split(",");
  return lines.map(line => {
    let vals = line.split(",");
    let obj = {};
    keys.forEach((k, i) => obj[k] = vals[i]);
    return obj;
  });
}

// 6. Calculatrice scientifique (eval sécurisée)
function calculatorTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🧮 Calculatrice scientifique</h3>
      <input type="text" id="calc-input" placeholder="Ex: (2+3)*4/5" />
      <button id="calc-eval">Calculer</button>
      <div class="result" id="calc-result"></div>
    </div>
  `;
  document.getElementById("calc-eval").onclick = () => {
    const expr = document.getElementById("calc-input").value;
    try {
      // Sécurité : pas de lettres, que chiffres et opérateurs
      if (/[^0-9+\-*/().\s]/.test(expr)) throw "Expression invalide";
      document.getElementById("calc-result").textContent = eval(expr);
    } catch {
      document.getElementById("calc-result").textContent = "Erreur";
    }
  };
}

// 7. Éditeur d’images (taille, rotation, filtre gris)
function imageTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🖼️ Éditeur d’images</h3>
      <input type="file" id="img-file" accept="image/*" />
      <div class="actions">
        <label>Largeur <input type="number" id="img-width" min="10" value="300" style="width:70px"/></label>
        <label>Rotation <input type="number" id="img-rotate" min="0" max="360" value="0" style="width:70px"/></label>
        <label><input type="checkbox" id="img-gray" /> Niveaux de gris</label>
      </div>
      <canvas id="img-canvas" style="max-width:100%;border-radius:8px;"></canvas>
    </div>
  `;
  let img = new window.Image();
  const file = document.getElementById("img-file");
  const canvas = document.getElementById("img-canvas");
  const widthInput = document.getElementById("img-width");
  const rotateInput = document.getElementById("img-rotate");
  const grayInput = document.getElementById("img-gray");
  function draw() {
    if (!img.src) return;
    let w = +widthInput.value;
    let scale = w / img.width;
    let h = img.height * scale;
    canvas.width = w;
    canvas.height = h;
    let ctx = canvas.getContext("2d");
    ctx.save();
    ctx.clearRect(0,0,w,h);
    ctx.translate(w/2, h/2);
    ctx.rotate((+rotateInput.value * Math.PI)/180);
    ctx.drawImage(img, -w/2, -h/2, w, h);
    ctx.restore();
    if (grayInput.checked) {
      let d = ctx.getImageData(0,0,w,h);
      for (let i=0;i<d.data.length;i+=4) {
        let avg = (d.data[i]+d.data[i+1]+d.data[i+2])/3;
        d.data[i]=d.data[i+1]=d.data[i+2]=avg;
      }
      ctx.putImageData(d,0,0);
    }
  }
  file.onchange = e => {
    let f = e.target.files[0];
    if (!f) return;
    let reader = new FileReader();
    reader.onload = e2 => {
      img.src = e2.target.result;
      img.onload = draw;
    };
    reader.readAsDataURL(f);
  };
  widthInput.oninput = draw;
  rotateInput.oninput = draw;
  grayInput.onchange = draw;
}

// 8. Todo List (localStorage)
function todoTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>✅ Todo List</h3>
      <input type="text" id="todo-input" placeholder="Nouvelle tâche..." />
      <button id="todo-add">Ajouter</button>
      <ul id="todo-list"></ul>
    </div>
  `;
  let todos = JSON.parse(localStorage.getItem("woenox-todos")||"[]");
  const list = document.getElementById("todo-list");
  function render() {
    list.innerHTML = "";
    todos.forEach((t,i) => {
      let li = document.createElement("li");
      li.innerHTML = `<input type="checkbox" ${t.done?"checked":""}/> <span style="${t.done?'text-decoration:line-through;':''}">${t.text}</span> <button data-i="${i}">❌</button>`;
      li.querySelector("input").onchange = () => { t.done = !t.done; save(); };
      li.querySelector("button").onclick = () => { todos.splice(i,1); save(); };
      list.appendChild(li);
    });
  }
  function save() {
    localStorage.setItem("woenox-todos", JSON.stringify(todos));
    render();
  }
  document.getElementById("todo-add").onclick = () => {
    let val = document.getElementById("todo-input").value.trim();
    if (val) { todos.push({text:val,done:false}); save(); document.getElementById("todo-input").value=""; }
  };
  render();
}

// 9. Pomodoro (timer, son, notif)
function pomodoroTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>⏲️ Pomodoro</h3>
      <label>Durée (minutes)</label>
      <input type="number" id="pomodoro-min" value="25" min="1" max="120"/>
      <button id="pomodoro-start">Démarrer</button>
      <div class="result" id="pomodoro-timer">00:00</div>
    </div>
  `;
  let timer, left = 0;
  function update() {
    let min = Math.floor(left/60), sec = left%60;
    document.getElementById("pomodoro-timer").textContent = `${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
  }
  document.getElementById("pomodoro-start").onclick = () => {
    left = +document.getElementById("pomodoro-min").value * 60;
    clearInterval(timer);
    update();
    timer = setInterval(() => {
      left--;
      update();
      if (left <= 0) {
        clearInterval(timer);
        update();
        new Audio("https://cdn.pixabay.com/audio/2022/07/26/audio_124bfae7e3.mp3").play();
        if (Notification && Notification.permission === "granted") {
          new Notification("Pomodoro terminé !");
        } else if (Notification && Notification.permission !== "denied") {
          Notification.requestPermission();
        }
      }
    }, 1000);
  };
}

// 10. Générateur de QR Code (API)
function qrcodeTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>🔳 Générateur de QR Code</h3>
      <label>Texte ou URL</label>
      <input type="text" id="qr-input" placeholder="Texte ou URL..." />
      <button id="qr-gen">Générer</button>
      <div class="result"><img id="qr-img" style="max-width:200px;display:none"/></div>
    </div>
  `;
  document.getElementById("qr-gen").onclick = () => {
    const val = document.getElementById("qr-input").value;
    if (!val) return;
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(val)}`;
    const img = document.getElementById("qr-img");
    img.src = url;
    img.style.display = "block";
  };
}

// 11. Analyseur de texte
function textanalyzerTool() {
  toolContainer.innerHTML = `
    <div class="tool-box">
      <h3>📝 Analyseur de texte</h3>
      <textarea id="ta-input" rows="5" placeholder="Colle ou tape ton texte ici..."></textarea>
      <button id="ta-analyze">Analyser</button>
      <div class="output" id="ta-output"></div>
    </div>
  `;
  document.getElementById("ta-analyze").onclick = () => {
    const txt = document.getElementById("ta-input").value;
    const words = txt.trim().split(/\s+/).filter(Boolean).length;
    const chars = txt.length;
    const sentences = (txt.match(/[.!?]+/g)||[]).length;
    document.getElementById("ta-output").innerHTML =
      `<b>Mots :</b> ${words}<br><b>Caractères :</b> ${chars}<br><b>Phrases :</b> ${sentences}`;
  };
}

// ...existing code...

// 1. Convertisseur de devises (API Frankfurter)
function currencyTool() {
  toolContainer.innerHTML = `
    <div class="tool-box" tabindex="0">
      <h3>💱 Convertisseur de devises</h3>
      <label for="cc-amount">Montant</label>
      <input type="number" id="cc-amount" value="1" min="0" aria-label="Montant à convertir" />
      <div class="actions">
        <select id="cc-from" aria-label="Devise de départ"></select>
        <span style="align-self:center;">→</span>
        <select id="cc-to" aria-label="Devise d'arrivée"></select>
      </div>
      <button id="cc-convert">Convertir</button>
      <button id="cc-swap" title="Inverser les devises">⇄</button>
      <div class="result" id="cc-result"></div>
    </div>
  `;
  const from = document.getElementById("cc-from");
  const to = document.getElementById("cc-to");
  const result = document.getElementById("cc-result");
  result.textContent = "Chargement des devises...";
  fetch("https://api.frankfurter.app/currencies")
    .then(r => r.json())
    .then(data => {
      Object.keys(data).forEach(cur => {
        from.innerHTML += `<option value="${cur}">${cur}</option>`;
        to.innerHTML += `<option value="${cur}">${cur}</option>`;
      });
      from.value = "EUR";
      to.value = "USD";
      result.textContent = "";
    });
  document.getElementById("cc-convert").onclick = () => {
    const amount = document.getElementById("cc-amount").value;
    if (!amount || amount <= 0) {
      result.textContent = "Montant invalide.";
      result.classList.add("error");
      return;
    }
    result.textContent = "Conversion...";
    result.classList.remove("error");
    fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${from.value}&to=${to.value}`)
      .then(r => r.json())
      .then(data => {
        result.textContent = `${data.rates[to.value]} ${to.value}`;
      })
      .catch(() => {
        result.textContent = "Erreur API.";
        result.classList.add("error");
      });
  };
  document.getElementById("cc-swap").onclick = () => {
    let tmp = from.value;
    from.value = to.value;
    to.value = tmp;
  };
}

// 2. Générateur de mots de passe (copie auto)
function passwordTool() {
  toolContainer.innerHTML = `
    <div class="tool-box" tabindex="0">
      <h3>🔒 Générateur de mots de passe</h3>
      <label for="pw-length">Longueur</label>
      <input type="number" id="pw-length" value="12" min="4" max="64" />
      <div class="actions">
        <label><input type="checkbox" id="pw-upper" checked /> Majuscules</label>
        <label><input type="checkbox" id="pw-lower" checked /> Minuscules</label>
        <label><input type="checkbox" id="pw-num" checked /> Chiffres</label>
        <label><input type="checkbox" id="pw-spec" checked /> Spéciaux</label>
      </div>
      <button id="pw-generate">Générer</button>
      <button id="pw-copy" style="display:none">Copier</button>
      <div class="result" id="pw-result"></div>
    </div>
  `;
  const result = document.getElementById("pw-result");
  document.getElementById("pw-generate").onclick = () => {
    const len = +document.getElementById("pw-length").value;
    let chars = "";
    if (document.getElementById("pw-upper").checked) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (document.getElementById("pw-lower").checked) chars += "abcdefghijklmnopqrstuvwxyz";
    if (document.getElementById("pw-num").checked) chars += "0123456789";
    if (document.getElementById("pw-spec").checked) chars += "!@#$%^&*()-_=+[]{};:,.<>?";
    if (!chars) { result.textContent = "Sélectionne au moins un type."; result.classList.add("error"); return; }
    let pass = "";
    for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
    result.textContent = pass;
    result.classList.remove("error");
    document.getElementById("pw-copy").style.display = "inline-block";
  };
  document.getElementById("pw-copy").onclick = () => {
    navigator.clipboard.writeText(result.textContent);
    document.getElementById("pw-copy").textContent = "Copié !";
    setTimeout(() => document.getElementById("pw-copy").textContent = "Copier", 1200);
  };
}

// 3. Raccourcisseur d’URL (validation)
function shorturlTool() {
  toolContainer.innerHTML = `
    <div class="tool-box" tabindex="0">
      <h3>🔗 Raccourcisseur d’URL</h3>
      <label for="su-url">URL à raccourcir</label>
      <input type="text" id="su-url" placeholder="https://..." />
      <button id="su-short">Raccourcir</button>
      <button id="su-copy" style="display:none">Copier</button>
      <div class="result" id="su-result"></div>
    </div>
  `;
  const result = document.getElementById("su-result");
  document.getElementById("su-short").onclick = () => {
    const url = document.getElementById("su-url").value;
    if (!/^https?:\/\/.+\..+/.test(url)) {
      result.textContent = "URL invalide.";
      result.classList.add("error");
      return;
    }
    result.textContent = "Raccourcissement...";
    result.classList.remove("error");
    fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`)
      .then(r => r.text())
      .then(short => {
        result.innerHTML = `<a href="${short}" target="_blank">${short}</a>`;
        document.getElementById("su-copy").style.display = "inline-block";
      })
      .catch(() => {
        result.textContent = "Erreur API.";
        result.classList.add("error");
      });
  };
  document.getElementById("su-copy").onclick = () => {
    const link = result.querySelector("a");
    if (link) {
      navigator.clipboard.writeText(link.textContent);
      document.getElementById("su-copy").textContent = "Copié !";
      setTimeout(() => document.getElementById("su-copy").textContent = "Copier", 1200);
    }
  };
}

// ...améliore chaque outil de la même façon (feedback, accessibilité, validation, copier, etc)...