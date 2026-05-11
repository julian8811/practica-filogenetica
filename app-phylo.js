const modules = [
  { id: "indicaciones", title: "1) Indicaciones de la práctica", points: 10 },
  { id: "ubuntu", title: "2) Ambiente Ubuntu / WSL", points: 15 },
  { id: "programas", title: "3) Instalación de programas", points: 20 },
  { id: "pipeline", title: "4) Pipeline filogenético", points: 25 },
  { id: "visualizacion", title: "5) Visualización y comparación", points: 20 },
  { id: "informe", title: "6) Informe final", points: 10 }
];

const STORAGE_KEY = "phylo_biointeractiva_progress_v1";
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function completedCount() {
  return modules.filter(m => state[m.id]).length;
}

function scoreValue() {
  return modules.reduce((sum, m) => sum + (state[m.id] ? m.points : 0), 0);
}

function updateProgressUI() {
  document.getElementById("completedCount").textContent = completedCount();
  document.getElementById("scoreValue").textContent = scoreValue();
  document.getElementById("progressBar").style.width = `${Math.round(completedCount() / modules.length * 100)}%`;
  document.querySelectorAll("[data-status]").forEach(el => {
    const id = el.dataset.status;
    el.textContent = state[id] ? "Completado" : "";
  });
}

function markModuleDone(id) {
  state[id] = true;
  saveState();
  updateProgressUI();
  const btn = document.querySelector(`[data-complete="${id}"]`);
  if (btn) {
    btn.textContent = "Módulo completado";
    btn.classList.add("done");
  }
}

function renderModulesList() {
  const container = document.getElementById("moduleContent");
  container.classList.add("hidden");
  container.innerHTML = "";
  document.getElementById("modules").scrollIntoView({ behavior: "smooth" });
}

function renderHeader(id, title, description) {
  return `
    <div class="phylo-header">
      <div>
        <h2>${title}</h2>
        <p class="phylo-description">${description}</p>
      </div>
      <div class="header-buttons">
        <button class="ghost" onclick="renderModulesList()">Volver a módulos</button>
        <button data-complete="${id}" onclick="markModuleDone('${id}')">${state[id] ? "Módulo completado" : "Marcar completado"}</button>
      </div>
    </div>
  `;
}

function renderModule(id) {
  const container = document.getElementById("moduleContent");
  container.classList.remove("hidden");
  const renderers = {
    indicaciones: renderIndicaciones,
    ubuntu: renderUbuntu,
    programas: renderProgramas,
    pipeline: renderPipeline,
    visualización: renderVisualizacion,
    informe: renderInforme
  };
  container.innerHTML = renderers[id]();
  container.scrollIntoView({ behavior: "smooth" });
  bindTabs(container);
  bindCopy(container);
  bindQuiz(container);
  updateProgressUI();
}

function bindTabs(scope) {
  scope.querySelectorAll(".cli-tabs").forEach(tabBar => {
    tabBar.querySelectorAll(".cli-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        tabBar.querySelectorAll(".cli-tab").forEach(b => b.classList.remove("active"));
        scope.querySelectorAll(".cli-tab-content").forEach(p => p.hidden = true);
        btn.classList.add("active");
        const panel = scope.querySelector(`#${target}`);
        if (panel) panel.hidden = false;
      });
    });
  });
}

function bindCopy(scope) {
  scope.querySelectorAll("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = scope.querySelector(btn.dataset.copy);
      navigator.clipboard.writeText(target.textContent.trim()).then(() => {
        const old = btn.textContent;
        btn.textContent = "Copiado";
        setTimeout(() => btn.textContent = old, 1200);
      });
    });
  });
}

function bindQuiz(scope) {
  scope.querySelectorAll("[data-quiz-choice]").forEach(btn => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".interactive");
      const feedback = box.querySelector(".feedback");
      const ok = btn.dataset.quizChoice === "ok";
      feedback.hidden = false;
      feedback.className = `feedback ${ok ? "ok" : "err"}`;
      feedback.textContent = ok ? "Correcto. Esa es la idea central." : "Revisa la explicación de la pantalla y vuelve a intentarlo.";
    });
  });
}

function codeBlock(id, label, code) {
  return `
    <div class="copy-row"><strong>${label}</strong><button class="small ghost" data-copy="#${id}">Copiar</button></div>
    <pre id="${id}" class="code">${code}</pre>
  `;
}

function renderIndicaciones() {
  return `
    ${renderHeader("indicaciones", "Indicaciones de la práctica", "Esta pantalla prepara al estudiante antes de tocar la terminal: qué se va a construir, qué archivos debe entregar y cómo usar la guía.")}
    <section class="lesson">
      <h3>Pantalla de inicio del laboratorio</h3>
      <div class="screen-shot">
        <div class="screen-shot__bar">BioInteractiva / Práctica de filogenética / Inicio</div>
        <div class="screen-shot__body">
          <p class="terminal-line">Objetivo: construir árboles ITS con IQ-TREE, RAxML-NG y BEAST.</p>
          <p class="terminal-line terminal-muted">Carpeta: ~/practica_filogenetica</p>
          <p class="terminal-line terminal-ok">Producto: árboles + tabla comparativa + interpretación biológica.</p>
        </div>
      </div>
      <div class="pipeline-order">
        <div class="step-item"><span class="step-num">1</span><span>Leer el contexto biológico y reconocer el dataset.</span></div>
        <div class="step-item"><span class="step-num">2</span><span>Instalar ambiente Ubuntu/WSL y programas.</span></div>
        <div class="step-item"><span class="step-num">3</span><span>Ejecutar secuencias, alíneamiento, trimming e inferencia.</span></div>
        <div class="step-item"><span class="step-num">4</span><span>Comparar topologías y soportes.</span></div>
      </div>
      <div class="interactive">
        <h4>Chequeo rápido</h4>
        <p>¿Para qué sirve el outgroup?</p>
        <div class="quiz-choices">
          <button data-quiz-choice="bad">Para aumentar la longitud del alíneamiento.</button>
          <button data-quiz-choice="ok">Para enraízar el árbol y orientar la interpretación.</button>
          <button data-quiz-choice="bad">Para reemplazar las secuencias con gaps.</button>
        </div>
        <div class="feedback" hidden></div>
      </div>
    </section>
  `;
}

function renderUbuntu() {
  return `
    ${renderHeader("ubuntu", "Ambiente Ubuntu / WSL", "Pantallas guíadas para preparar Linux en Windows y entrar al directorio correcto de la práctica.")}
    <section class="lesson wsl-setup-section">
      <h3>Instalación y preparación de Ubuntu</h3>
      <div class="wsl-steps">
        <div class="wsl-step">
          <div class="wsl-step-number">1</div>
          <div class="wsl-step-content">
            <h4>Abrir PowerShell como administrador</h4>
            <p>Busca PowerShell, clic derecho, ejecutar como administrador. Esta pantalla es para instalar WSL si el equipo aun no lo tiene.</p>
            <div class="screen-shot"><div class="screen-shot__bar">Windows PowerShell</div><div class="screen-shot__body"><p class="terminal-line">PS C:\\Users\\julian&gt; wsl --install -d Ubuntu</p><p class="terminal-line terminal-muted">Descargando Ubuntu...</p><p class="terminal-line terminal-ok">Instalación completada. Reinicia si Windows lo solicita.</p></div></div>
            ${codeBlock("wslInstall", "Comando", "wsl --install -d Ubuntu")}
          </div>
        </div>
        <div class="wsl-step">
          <div class="wsl-step-number">2</div>
          <div class="wsl-step-content">
            <h4>Entrar a Ubuntu y actualizar paquetes</h4>
            <p>Después de crear usuario y contraseña en Ubuntu, actualiza la lista de paquetes.</p>
            <div class="screen-shot"><div class="screen-shot__bar">Ubuntu terminal</div><div class="screen-shot__body"><p class="terminal-line">julian@ubuntu:~$ sudo apt update</p><p class="terminal-line terminal-muted">Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease</p><p class="terminal-line terminal-ok">All packages are up to date.</p></div></div>
            ${codeBlock("aptBase", "Comandos base", "sudo apt update\nsudo apt upgrade -y\nsudo apt install -y build-essential curl wget git unzip default-jdk python3 python3-pip")}
          </div>
        </div>
        <div class="wsl-step">
          <div class="wsl-step-number">3</div>
          <div class="wsl-step-content">
            <h4>Ubicar la práctica</h4>
            <p>La práctica debe vivir en el home de Ubuntu. Si ya existe la carpeta, entra directamente.</p>
            ${codeBlock("goPractice", "Entrar al proyecto", "cd ~/practica_filogenetica\npwd\nls -lah")}
            <div class="wsl-note">Si estás viendo la carpeta desde Windows, la ruta equivalente es \\\\wsl.localhost\\Ubuntu\\home\\julian\\practica_filogenetica.</div>
          </div>
        </div>
        <div class="wsl-step">
          <div class="wsl-step-number">4</div>
          <div class="wsl-step-content">
            <h4>Opción de ambiente con mamba/conda</h4>
            <p>Este ambiente aÃ­sla Python 3.12 y todas las herramientas principales: MAFFT, trimAl, IQ-TREE, RAxML-NG, BEAST 2 y FigTree.</p>
            ${codeBlock("condaEnv", "Ambiente phylo-its con Python 3.12", "mamba create -n phylo-its \\\n  -c conda-forge -c bioconda \\\n  python=3.12 openjdk \\\n  mafft trimal iqtree raxml-ng beast2 figtree \\\n  -y\n\nmamba activate phylo-its\n\n# Si usas conda en vez de mamba:\n# conda create -n phylo-its -c conda-forge -c bioconda python=3.12 openjdk mafft trimal iqtree raxml-ng beast2 figtree -y")}
            <div class="wsl-note">FigTree es una aplicaciÃ³n grÃ¡fica Java. En Windows 11 con WSLg suele abrir directamente; en Windows 10 puede requerir VcXsrv u otro servidor X.</div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderProgramas() {
  return `
    ${renderHeader("programas", "Instalación de programas", "Pantallas separadas para instalar y verificar cada herramienta necesaria de la práctica.")}
    <section class="lesson">
      <div class="cli-tabs">
        <button class="cli-tab active" data-tab="installScript">Script automático</button>
        <button class="cli-tab" data-tab="installManual">Manual por programa</button>
        <button class="cli-tab" data-tab="installVerify">Verificación</button>
      </div>
      <div id="installScript" class="cli-tab-content">
        <h3>Pantalla recomendada: instalar todo con mamba/conda</h3>
        <p>Para trabajar en un ambiente reproducible, esta es la opciÃ³n mÃ¡s limpia: instala Python 3.12, herramientas de lÃ­nea de comando, BEAST 2 y FigTree dentro del mismo ambiente.</p>
        ${codeBlock("installAllConda", "Crear ambiente completo", "mamba create -n phylo-its \\\n  -c conda-forge -c bioconda \\\n  python=3.12 openjdk \\\n  mafft trimal iqtree raxml-ng beast2 figtree \\\n  -y\nmamba activate phylo-its")}
        <h3>OpciÃ³n alternativa: script incluido</h3>
        <div class="screen-shot"><div class="screen-shot__bar">Ubuntu / pipeline/00_install.sh</div><div class="screen-shot__body"><p class="terminal-line">[1/6] Actualizando repositorios...</p><p class="terminal-line">[2/6] Instalando MAFFT y trimAl...</p><p class="terminal-line">[3/6] Instalando IQ-TREE...</p><p class="terminal-line">[4/6] Instalando RAxML-NG...</p><p class="terminal-line">[5/6] Instalando BEAST...</p><p class="terminal-line terminal-ok">Instalación completada.</p></div></div>
        ${codeBlock("installAll", "Ejecutar instalador de la práctica", "cd ~/practica_filogenetica\nbash pipeline/00_install.sh")}
      </div>
      <div id="installManual" class="cli-tab-content" hidden>
        <h3>Instalación manual por herramienta</h3>
        <div class="program-grid">
          <div class="program-card"><h4>MAFFT</h4><p>Alíneamiento múltiple.</p>${codeBlock("mafftInstall", "Instalar", "sudo apt install -y mafft")}</div>
          <div class="program-card"><h4>trimAl</h4><p>Recorte de columnas ambiguas.</p>${codeBlock("trimalInstall", "Instalar", "sudo apt install -y trimal")}</div>
          <div class="program-card"><h4>IQ-TREE</h4><p>Máxima verosimilitud, ModelFinder, UFboot y aLRT.</p>${codeBlock("iqInstall", "Instalar binario", "cd /tmp\nwget https://github.com/Cibiv/IQ-TREE/releases/download/v2.3.6/iqtree-2.3.6-Linux.tar.gz\ntar xzf iqtree-2.3.6-Linux.tar.gz\nsudo cp iqtree-2.3.6-Linux/bin/iqtree /usr/local/bin/")}</div>
          <div class="program-card"><h4>RAxML-NG</h4><p>Máxima verosimilitud y bootstrap.</p>${codeBlock("raxmlInstall", "Instalar", "sudo apt install -y raxml-ng")}</div>
          <div class="program-card"><h4>BEAST 2</h4><p>Inferencia bayesiana por MCMC. InstalaciÃ³n recomendada dentro del ambiente con Bioconda.</p>${codeBlock("beastInstall", "Instalar BEAST 2 en el ambiente", "mamba activate phylo-its\nmamba install -c conda-forge -c bioconda beast2 openjdk -y")}</div>
          <div class="program-card"><h4>FigTree</h4><p>Visualización local de árboles. Requiere soporte grÃ¡fico en WSL para abrir la ventana.</p>${codeBlock("figtreeInstall", "Instalar FigTree en el ambiente", "mamba activate phylo-its\nmamba install -c conda-forge -c bioconda figtree openjdk -y")}</div>
        </div>
      </div>
      <div id="installVerify" class="cli-tab-content" hidden>
        <h3>Pantalla de verificación</h3>
        <p>Un ambiente está listo cuando cada programa responde con versión o ayuda.</p>
        ${codeBlock("verifyTools", "Comprobar programas", "mamba activate phylo-its\npython --versión\nmafft --versión\ntrimal -versión\niqtree --versión\nraxml-ng --versión\nbeast -versión || beast2 -versión\nbeauti -versión || true\nfigtree --help | head")}
        <div class="screen-shot"><div class="screen-shot__bar">Salida esperada</div><div class="screen-shot__body"><p class="terminal-line terminal-ok">Python 3.12.x</p><p class="terminal-line terminal-ok">MAFFT v7.x</p><p class="terminal-line terminal-ok">trimAl v1.x</p><p class="terminal-line terminal-ok">IQ-TREE multicore versión 2.x</p><p class="terminal-line terminal-ok">RAxML-NG v1.x</p><p class="terminal-line terminal-ok">BEAST 2.x</p><p class="terminal-line terminal-ok">FigTree 1.4.4</p></div></div>
      </div>
    </section>
  `;
}

function renderPipeline() {
  return `
    ${renderHeader("pipeline", "Pipeline filogenético", "Ejecución paso a paso desde FASTA hasta árboles con soporte.")}
    <section class="lesson">
      <div class="screen-shot"><div class="screen-shot__bar">Idea didactica</div><div class="screen-shot__body"><p class="terminal-line terminal-ok">Ruta A: ejecutar scripts ya preparados.</p><p class="terminal-line terminal-ok">Ruta B: escribir cada comando manualmente y entender cada parámetro.</p><p class="terminal-line terminal-muted">En clase se recomienda mostrar ambas: primero línea por línea, después automatizar con scripts.</p></div></div>
      <div class="pipeline-order">
        <div class="step-item"><span class="step-num">1</span><span>Validar secuencias FASTA.</span></div>
        <div class="step-item"><span class="step-num">2</span><span>Alínear con MAFFT.</span></div>
        <div class="step-item"><span class="step-num">3</span><span>Recortar con trimAl.</span></div>
        <div class="step-item"><span class="step-num">4</span><span>Inferir con IQ-TREE.</span></div>
        <div class="step-item"><span class="step-num">5</span><span>Inferir con RAxML-NG.</span></div>
        <div class="step-item"><span class="step-num">6</span><span>Ejecutar BEAST y TreeAnnotator.</span></div>
      </div>
      <div class="cli-tabs">
        <button class="cli-tab active" data-tab="pipelineScripts">Ruta A: scripts</button>
        <button class="cli-tab" data-tab="pipelineManual">Ruta B: línea por línea</button>
        <button class="cli-tab" data-tab="pipelineExplain">Que significa cada parámetro</button>
      </div>
      <div id="pipelineScripts" class="cli-tab-content">
        <h3>Ruta A: ejecutar scripts documentados</h3>
        <p>Los scripts en <code>pipeline/</code> son útiles cuando ya se entiende el flujo y se quiere reproducir todo sin volver a escribir comandos largos.</p>
        ${codeBlock("runAll", "Menú interactivo del pipeline", "cd ~/practica_filogenetica\nbash pipeline/run_all.sh")}
        ${codeBlock("runSteps", "Ejecutar scripts por separado", "cd ~/practica_filogenetica\nbash pipeline/01_fetch.sh      # descarga o prepara secuencias\nbash pipeline/02_align.sh      # alíneamiento con MAFFT\nbash pipeline/03_trim.sh       # recorte con trimAl\nbash pipeline/04_iqtree.sh     # árbol con IQ-TREE\nbash pipeline/05_raxml.sh      # árbol con RAxML-NG\nbash pipeline/06_beast.sh      # XML, BEAST y árbol MCC")}
        <div class="checkpoint-grid">
          <div class="program-card"><h4>Ventaja</h4><p>Reduce errores de escritura y deja una receta reproducible.</p></div>
          <div class="program-card"><h4>Riesgo didactico</h4><p>Si solo se ejecuta el script, el estudiante puede no entender que archivo entra y que archivo sale en cada paso.</p></div>
        </div>
      </div>
      <div id="pipelineManual" class="cli-tab-content" hidden>
        <h3>Ruta B: comandos línea por línea</h3>
        <p>Esta ruta es la recomendada para aprender. Cada bloque se copia y se ejecuta en Ubuntu dentro de <code>~/practica_filogenetica</code>.</p>
        ${codeBlock("manual00", "0. Entrar al proyecto y activar ambiente", "cd ~/practica_filogenetica\nmamba activate phylo-its\npwd\nls -lah")}
        <p><strong>Lectura:</strong> <code>cd</code> entra a la carpeta, <code>mamba activate</code> carga los programas, <code>pwd</code> confirma dónde estás y <code>ls -lah</code> muestra archivos/carpetas.</p>
        ${codeBlock("manual01", "1. Verificar FASTA inicial", "grep -c \"^>\" secuencias/20_hongos_ITS.fasta\ngrep \"Entomophthora\" secuencias/20_hongos_ITS.fasta\nhead -20 secuencias/20_hongos_ITS.fasta\ncp secuencias/20_hongos_ITS.fasta secuencias/alignment.fasta")}
        <p><strong>Lectura:</strong> <code>grep -c \"^&gt;\"</code> cuenta secuencias FASTA; <code>grep \"Entomophthora\"</code> verifica el outgroup; <code>head</code> inspecciona el inicio; <code>cp</code> crea el archivo de trabajo.</p>
        ${codeBlock("manual02", "2. Alínear con MAFFT", "mafft --auto secuencias/alignment.fasta > secuencias/alignment_aligned.fasta\n\ngrep -c \"^>\" secuencias/alignment_aligned.fasta\nhead -30 secuencias/alignment_aligned.fasta")}
        <p><strong>Lectura:</strong> <code>mafft --auto</code> elige automáticamente una estrategia de alíneamiento; <code>&gt;</code> guarda la salida en un archivo nuevo.</p>
        ${codeBlock("manual03", "3. Recortar con trimAl", "trimal \\\n  -in secuencias/alignment_aligned.fasta \\\n  -out secuencias/alignment_trimmed.fasta \\\n  -gt 0.70 \\\n  -cons 50\n\ngrep -c \"^>\" secuencias/alignment_trimmed.fasta\nhead -20 secuencias/alignment_trimmed.fasta")}
        <p><strong>Lectura:</strong> trimAl elimina columnas poco confiables. No busca borrar toda variacion, sino reducir ruido por gaps o regiones ambiguas.</p>
        ${codeBlock("manual04", "4. IQ-TREE línea por línea", "mkdir -p resultados/iqtree\n\niqtree -s secuencias/alignment_trimmed.fasta \\\n  -m MFP \\\n  -bb 1000 \\\n  -alrt 1000 \\\n  -nt AUTO \\\n  -o Entomophthora_muscae_Twyford \\\n  -pre resultados/iqtree/iqtree_run\n\nls -lh resultados/iqtree/\ngrep -A 5 \"Best-fit model\" resultados/iqtree/iqtree_run.log\ncat resultados/iqtree/iqtree_run.treefile")}
        <p><strong>Lectura:</strong> IQ-TREE genera un árbol de máxima verosimilitud, seleccióna modelo y calcula soportes UFboot/aLRT.</p>
        ${codeBlock("manual05", "5. RAxML-NG línea por línea", "mkdir -p resultados/raxml\n\nraxml-ng --search \\\n  --msa secuencias/alignment_trimmed.fasta \\\n  --model GTR+G \\\n  --tree pars{20},bionj \\\n  --rooted \\\n  --outgroup Entomophthora_muscae_Twyford \\\n  --threads 2 \\\n  --seed 12345 \\\n  --prefix resultados/raxml/raxml_search\n\nraxml-ng --bootstrap \\\n  --msa secuencias/alignment_trimmed.fasta \\\n  --model GTR+G \\\n  --threads 2 \\\n  --seed 12345 \\\n  --prefix resultados/raxml/raxml_bs\n\nraxml-ng --support \\\n  --tree resultados/raxml/raxml_search.raxml.bestTree \\\n  --bs resultados/raxml/raxml_bs.raxml.bootstraps \\\n  --prefix resultados/raxml/raxml_support\n\nls -lh resultados/raxml/")}
        <p><strong>Lectura:</strong> RAxML-NG se ejecuta en tres fases: buscar el mejor árbol, crear replicas bootstrap y pegar los soportes al árbol final.</p>
        ${codeBlock("manual06", "6. BEAST 2 línea por línea", "mkdir -p resultados/beast\n\npython3 pipeline/beast_xml_generator.py \\\n  --input secuencias/alignment_trimmed.fasta \\\n  --output resultados/beast/beast_input.xml \\\n  --clock-type strict \\\n  --tree-prior yule \\\n  --chain-length 1000000\n\nbeast -threads 2 -seed 12345 resultados/beast/beast_input.xml\n\ntreeannotator -burnin 10 \\\n  resultados/beast/*.trees \\\n  resultados/beast/beast_mcc.tree\n\nls -lh resultados/beast/")}
        <p><strong>Lectura:</strong> BEAST 2 usa un XML con el modelo bayesiano. <code>treeannotator</code> resume la muestra posterior de árboles en un árbol MCC.</p>
      </div>
      <div id="pipelineExplain" class="cli-tab-content" hidden>
        <h3>Parámetros explicados para estudiantes</h3>
        <table class="comparison-table">
          <thead><tr><th>Programa</th><th>Parametro</th><th>Significado</th></tr></thead>
          <tbody>
            <tr><td>MAFFT</td><td><code>--auto</code></td><td>MAFFT decide el algoritmo apropiado según número y longitud de secuencias.</td></tr>
            <tr><td>Shell</td><td><code>&gt;</code></td><td>Redirecciona la salida de pantalla hacia un archivo.</td></tr>
            <tr><td>trimAl</td><td><code>-in</code> / <code>-out</code></td><td>Archivo de entrada y archivo recortado de salida.</td></tr>
            <tr><td>trimAl</td><td><code>-gt 0.70</code></td><td>Conserva columnas donde al menos 70% de secuencias tienen caracter no-gap.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-s</code></td><td>Alíneamiento de entrada.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-m MFP</code></td><td>ModelFinder Plus: selección automatica del modelo de sustitución.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-bb 1000</code></td><td>1000 replicas de ultrafast bootstrap.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-alrt 1000</code></td><td>1000 replicas para approximate likelihood ratio test.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-o</code></td><td>Taxon usado como outgroup para enraízar.</td></tr>
            <tr><td>IQ-TREE</td><td><code>-pre</code></td><td>Prefijo de todos los archivos de salida.</td></tr>
            <tr><td>RAxML-NG</td><td><code>--msa</code></td><td>Multiple sequence alignment de entrada.</td></tr>
            <tr><td>RAxML-NG</td><td><code>--model GTR+G</code></td><td>Modelo GTR con heterogeneidad gamma entre sitios.</td></tr>
            <tr><td>RAxML-NG</td><td><code>--tree pars{20},bionj</code></td><td>Usa 20 árboles iniciales por parsimonia y uno por BioNJ.</td></tr>
            <tr><td>RAxML-NG</td><td><code>--seed</code></td><td>Semilla para reproducibilidad.</td></tr>
            <tr><td>BEAST</td><td><code>--clock-type strict</code></td><td>Reloj molecular estricto: misma tasa para todas las ramas.</td></tr>
            <tr><td>BEAST</td><td><code>--tree-prior yule</code></td><td>Prior de especiación apropiado para divergencia entre especies.</td></tr>
            <tr><td>BEAST</td><td><code>--chain-length</code></td><td>Número de pasos MCMC; mas pasos implican mas tiempo y mejor exploración.</td></tr>
            <tr><td>TreeAnnotator</td><td><code>-burnin 10</code></td><td>Descarta el 10% inicial de la cadena antes de resumir.</td></tr>
          </tbody>
        </table>
      </div>
      <div class="interactive">
        <h4>Pregunta</h4>
        <p>¿Qué archivo debe existir antes de ejecutar IQ-TREE y RAxML-NG?</p>
        <div class="quiz-choices">
          <button data-quiz-choice="bad">secuencias/alignment.fasta sin alínear.</button>
          <button data-quiz-choice="ok">secuencias/alignment_trimmed.fasta.</button>
          <button data-quiz-choice="bad">guía/index.html.</button>
        </div>
        <div class="feedback" hidden></div>
      </div>
    </section>
  `;
}

function renderVisualizacion() {
  return `
    ${renderHeader("visualización", "Visualización y comparación", "Abre los árboles, revisa el outgroup y compara soporte entre métodos.")}
    <section class="lesson">
      <div class="screen-shot"><div class="screen-shot__bar">Objetivo de esta pantalla</div><div class="screen-shot__body"><p class="terminal-line terminal-ok">Abrir el árbol en FigTree.</p><p class="terminal-line terminal-ok">Enraízar o verificar el outgroup Entomophthora.</p><p class="terminal-line terminal-ok">Mostrar valores de soporte en los nodos.</p><p class="terminal-line terminal-ok">Exportar una figura lista para el informe.</p></div></div>
      <div class="cli-tabs">
        <button class="cli-tab active" data-tab="figtreeStart">1. Abrir FigTree</button>
        <button class="cli-tab" data-tab="figtreeRoot">2. Enraízar y ordenar</button>
        <button class="cli-tab" data-tab="figtreeLabels">3. Soportes y etiquetas</button>
        <button class="cli-tab" data-tab="figtreeStyle">4. Estilo y colores</button>
        <button class="cli-tab" data-tab="figtreeExport">5. Exportar figura</button>
        <button class="cli-tab" data-tab="figtreeCompare">6. Comparar métodos</button>
      </div>

      <div id="figtreeStart" class="cli-tab-content">
        <h3>1. Abrir FigTree desde Ubuntu/WSL</h3>
        <p>Antes de abrir FigTree, confirma que los archivos de árbol existen. FigTree puede abrir archivos Newick como <code>.treefile</code>, <code>.support</code> o <code>.tree</code>.</p>
        ${codeBlock("checkTrees", "Verificar archivos de árbol", "cd ~/practica_filogenetica\nls -lh resultados/iqtree/iqtree_run.treefile\nls -lh resultados/raxml/raxml_support.raxml.support\nls -lh resultados/beast/beast_mcc.tree")}
        ${codeBlock("figtreeOpenOne", "Abrir el árbol de IQ-TREE", "figtree resultados/iqtree/iqtree_run.treefile &")}
        ${codeBlock("figtreeOpenAll", "Abrir los tres árboles, si ya existen", "figtree resultados/iqtree/iqtree_run.treefile &\nfigtree resultados/raxml/raxml_support.raxml.support &\nfigtree resultados/beast/beast_mcc.tree &")}
        <div class="wsl-note">En Windows 11, WSLg normalmente permite abrir ventanas gráficas de Linux. Si usas Windows 10, instala y abre VcXsrv antes de ejecutar FigTree.</div>
        <div class="screen-shot"><div class="screen-shot__bar">FigTree / ventana inicial</div><div class="screen-shot__body"><p class="terminal-line terminal-muted">Menú superior: File | Edit | Tree | View | Help</p><p class="terminal-line terminal-ok">Archivo abierto: iqtree_run.treefile</p><p class="terminal-line">Panel izquierdo: opciónes de Layout, Trees, Tip Labels, Node Labels y Scale Axis.</p></div></div>
        <h4>Si prefieres abrir desde la interfaz</h4>
        <ol>
          <li>Ejecuta <code>figtree &</code>.</li>
          <li>En FigTree entra a <strong>File &gt; Open...</strong>.</li>
          <li>Busca <code>~/practica_filogenetica/resultados/iqtree/iqtree_run.treefile</code>.</li>
          <li>Haz clic en <strong>Open</strong>.</li>
        </ol>
      </div>

      <div id="figtreeRoot" class="cli-tab-content" hidden>
        <h3>2. Enraízar con el outgroup y ordenar ramas</h3>
        <p>El outgroup de esta práctica es <em>Entomophthora_muscae_Twyford</em>. Si el árbol ya fue generado con outgroup, solo debes verificar que quede basal. Si no, enraízalo manualmente.</p>
        <div class="pipeline-order">
          <div class="step-item"><span class="step-num">1</span><span>Busca la punta llamada <code>Entomophthora_muscae_Twyford</code>.</span></div>
          <div class="step-item"><span class="step-num">2</span><span>Haz clic sobre la rama o nodo que conecta a <em>Entomophthora</em>.</span></div>
          <div class="step-item"><span class="step-num">3</span><span>Ve al menú <strong>Tree &gt; Reroot</strong> o usa la opción de reroot si aparece en la barra.</span></div>
          <div class="step-item"><span class="step-num">4</span><span>Verifica que <em>Entomophthora</em> quede como rama externa/basal, separado del grupo interno.</span></div>
        </div>
        <h4>Ordenar para lectura mas clara</h4>
        <ol>
          <li>En el panel izquierdo activa <strong>Trees</strong>.</li>
          <li>Usa <strong>Order nodes</strong> o <strong>Sort</strong> si aparece disponible.</li>
          <li>Prueba orden ascendente/descendente hasta que los clados queden visualmente compactos.</li>
          <li>Si una rama queda invertida, seleccióna el nodo y usa <strong>Rotate</strong> para girar sus descendientes.</li>
        </ol>
        <div class="screen-shot"><div class="screen-shot__bar">Resultado esperado</div><div class="screen-shot__body"><p class="terminal-line">Entomophthora_muscae_Twyford</p><p class="terminal-line terminal-muted">|__ grupo externo / outgroup</p><p class="terminal-line terminal-ok">|__ hongos entomopatógenos: Metarhizium, Beauveria, Isaria, etc.</p></div></div>
      </div>

      <div id="figtreeLabels" class="cli-tab-content" hidden>
        <h3>3. Mostrar nombres de taxa y valores de soporte</h3>
        <p>Para interpretar un árbol no basta con ver la forma: debes mostrar nombres de puntas y valores de soporte en los nodos internos.</p>
        <div class="program-grid">
          <div class="program-card"><h4>Tip Labels: nombres de taxa</h4><ol><li>Activa <strong>Tip Labels</strong> en el panel izquierdo.</li><li>En <strong>Font Size</strong>, usa 8-12 según el espacio.</li><li>Si los nombres son largos, reduce fuente o aumenta el ancho de la ventana.</li></ol></div>
          <div class="program-card"><h4>Node Labels: soporte</h4><ol><li>Activa <strong>Node Labels</strong>.</li><li>En <strong>Display</strong>, seleccióna el campo de soporte disponible.</li><li>En IQ-TREE puede aparecer como valores internos tipo <code>SH-aLRT/UFboot</code>.</li><li>En RAxML-NG normalmente aparece como bootstrap.</li><li>En BEAST puede aparecer como posterior o anotaciones del MCC.</li></ol></div>
        </div>
        <table class="comparison-table">
          <thead><tr><th>Archivo</th><th>Soporte esperado</th><th>Como leerlo</th></tr></thead>
          <tbody>
            <tr><td><code>iqtree_run.treefile</code></td><td>SH-aLRT / UFboot</td><td>Valores altos cercanos a 95-100 indican soporte fuerte.</td></tr>
            <tr><td><code>raxml_support.raxml.support</code></td><td>Bootstrap</td><td>Bootstrap &gt;70 es aceptable; &gt;95 es fuerte.</td></tr>
            <tr><td><code>beast_mcc.tree</code></td><td>Probabilidad posterior</td><td>PP &gt;0.90 es buena; &gt;0.95 es fuerte.</td></tr>
          </tbody>
        </table>
        <div class="wsl-note">Si no ves soportes, puede que hayas abierto el archivo incorrecto. Para RAxML-NG abre <code>raxml_support.raxml.support</code>, no solo <code>raxml_search.raxml.bestTree</code>.</div>
      </div>

      <div id="figtreeStyle" class="cli-tab-content" hidden>
        <h3>4. Dar formato al árbol para el informe</h3>
        <p>El objetivo es que el árbol sea legible, no decorativo. Usa colores para resaltar familias o clados principales.</p>
        <div class="program-grid">
          <div class="program-card"><h4>Layout</h4><ol><li>En <strong>Layout</strong>, usa <strong>Rectangular</strong> para informes básicos.</li><li>Si quieres mostrar relaciones de forma radial, prueba <strong>Radial</strong>, pero verifica que las etiquetas no se sobrepongan.</li><li>Activa/desactiva <strong>Branch Labels</strong> solo si son necesarios.</li></ol></div>
          <div class="program-card"><h4>Escala y ramas</h4><ol><li>Activa <strong>Scale Axis</strong> si quieres mostrar distancia evolutiva.</li><li>Activa <strong>Scale Bar</strong> para incluir barra de escala.</li><li>Ajusta <strong>Line Weight</strong> para que las ramas se vean claras.</li></ol></div>
          <div class="program-card"><h4>Colorear clados</h4><ol><li>Selecciona un clado o taxón.</li><li>Usa las opciónes de color de rama o etiqueta si están disponibles.</li><li>Sugerencia: <em>Metarhizium</em> azul, Cordycipitaceae verde, Ophiocordycipitaceae violeta y outgroup amarillo.</li></ol></div>
          <div class="program-card"><h4>Limpieza visual</h4><ol><li>No muestres demasiadas anotaciones a la vez.</li><li>Si hay nombres largos, exporta en PDF/SVG para editar luego.</li><li>Revisa que ningún valor de soporte tape las ramas.</li></ol></div>
        </div>
        <div class="screen-shot"><div class="screen-shot__bar">Criterio de figura final</div><div class="screen-shot__body"><p class="terminal-line terminal-ok">Nombres legibles.</p><p class="terminal-line terminal-ok">Outgroup visible.</p><p class="terminal-line terminal-ok">Soportes importantes visibles.</p><p class="terminal-line terminal-ok">Barra de escala si se interpretan distancias.</p></div></div>
      </div>

      <div id="figtreeExport" class="cli-tab-content" hidden>
        <h3>5. Exportar el árbol desde FigTree</h3>
        <p>Guarda siempre una imagen para el informe y conserva el archivo Newick original para reproducibilidad.</p>
        <ol>
          <li>En FigTree entra a <strong>File &gt; Export PDF...</strong> o <strong>File &gt; Export SVG...</strong>.</li>
          <li>Elige una carpeta de salida, por ejemplo <code>resultados/figuras/</code>.</li>
          <li>Nombra la figura de forma clara: <code>iqtree_árbol_final.pdf</code>, <code>raxml_árbol_final.pdf</code> o <code>beast_mcc_final.pdf</code>.</li>
          <li>Si necesitas PNG, exporta en PDF/SVG y conviertelo luego, o usa captura de pantalla solo si el profesor lo permite.</li>
        </ol>
        ${codeBlock("makeFiguresDir", "Crear carpeta para figuras", "cd ~/practica_filogenetica\nmkdir -p resultados/figuras")}
        <div class="program-grid">
          <div class="program-card"><h4>Nombre recomendado IQ-TREE</h4><p><code>resultados/figuras/iqtree_ITS_hongos.pdf</code></p></div>
          <div class="program-card"><h4>Nombre recomendado RAxML-NG</h4><p><code>resultados/figuras/raxml_ITS_hongos.pdf</code></p></div>
          <div class="program-card"><h4>Nombre recomendado BEAST</h4><p><code>resultados/figuras/beast_MCC_ITS_hongos.pdf</code></p></div>
        </div>
        <div class="wsl-note">No edites el archivo Newick para â€œarreglarâ€ la figura. Cambia visualización en FigTree; conserva los resultados originales intactos.</div>
      </div>

      <div id="figtreeCompare" class="cli-tab-content" hidden>
        <h3>6. Comparar los árboles de los tres métodos</h3>
        <p>Abre los tres árboles uno por uno y llena esta tabla en el cuaderno o informe.</p>
        <table class="comparison-table">
          <thead><tr><th>Método</th><th>Archivo para abrir</th><th>Soporte</th><th>Que revisar</th></tr></thead>
          <tbody>
            <tr><td>IQ-TREE</td><td><code>resultados/iqtree/iqtree_run.treefile</code></td><td>UFboot + aLRT</td><td>Modelo selecciónado, clados principales, soporte alto/bajo.</td></tr>
            <tr><td>RAxML-NG</td><td><code>resultados/raxml/raxml_support.raxml.support</code></td><td>Bootstrap</td><td>Consistencia con IQ-TREE y soporte de <em>Metarhizium</em>.</td></tr>
            <tr><td>BEAST</td><td><code>resultados/beast/beast_mcc.tree</code></td><td>Probabilidad posterior</td><td>Topología MCC, convergencia y ESS.</td></tr>
          </tbody>
        </table>
        <div class="interactive"><h4>Preguntas para responder</h4><ol><li>¿El outgroup <em>Entomophthora</em> queda basal en los tres árboles?</li><li>¿<em>Metarhizium</em> forma un clado separado?</li><li>¿Los clados con soporte alto coinciden entre IQ-TREE y RAxML-NG?</li><li>¿BEAST recupera la misma topología general o cambia algún nodo?</li><li>¿Qué nodos no deberían interpretarse con fuerza por soporte bajo?</li></ol></div>
        <h4>Alternativa online: iTOL</h4>
        <p>Si FigTree no abre, sube el archivo Newick a <a href="https://itol.embl.de/" target="_blank" rel="noopener">iTOL</a>. Usa la misma lógica: enraízar/verificar outgroup, mostrar soportes y exportar figura.</p>
      </div>
    </section>
  `;
}

function renderInforme() {
  return `
    ${renderHeader("informe", "Informe final", "Plantilla breve para que el estudiante entregue resultados reproducibles.")}
    <section class="lesson">
      <h3>Estructura sugerida</h3>
      <ol>
        <li><strong>Objetivo:</strong> marcador ITS, hongos entomopatógenos y outgroup.</li>
        <li><strong>Métodos:</strong> comandos y parámetros principales.</li>
        <li><strong>Resultados:</strong> modelo IQ-TREE, árboles, soportes y archivos generados.</li>
        <li><strong>Discusión:</strong> clados esperados, conflictos y limitaciónes de ITS.</li>
        <li><strong>Conclusión:</strong> interpretación biológica central.</li>
      </ol>
      ${codeBlock("evidence", "Listar evidencias para anexos", "find resultados -maxdepth 2 -type f | sort")}
      <div class="screen-shot"><div class="screen-shot__bar">Checklist de entrega</div><div class="screen-shot__body"><p class="terminal-line terminal-ok">Incluye figura del árbol.</p><p class="terminal-line terminal-ok">Reporta soporte, no solo nombres de ramas.</p><p class="terminal-line terminal-ok">Distingue UFboot, bootstrap y PP.</p><p class="terminal-line terminal-ok">Explica al menos una limitación.</p></div></div>
    </section>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  updateProgressUI();
  document.getElementById("goToModulesBtn").addEventListener("click", () => {
    document.getElementById("modules").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("resetProgressBtn").addEventListener("click", () => {
    state = {};
    saveState();
    updateProgressUI();
  });
  document.querySelectorAll(".openModuleBtn").forEach(btn => {
    btn.addEventListener("click", () => renderModule(btn.dataset.module));
  });
});



