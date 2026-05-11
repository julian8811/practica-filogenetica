# Práctica de Filogenética ITS

Guía interactiva para construir y comparar árboles filogenéticos de hongos entomopatógenos usando secuencias ITS, Ubuntu/WSL, MAFFT, trimAl, IQ-TREE, RAxML-NG, BEAST 2 y FigTree.

## Objetivo

Construir árboles filogenéticos a partir de 20 secuencias ITS y comparar tres enfoques: máxima verosimilitud con IQ-TREE, máxima verosimilitud con RAxML-NG e inferencia bayesiana con BEAST 2.

## Grupo externo

El grupo externo es *Entomophthora muscae* Twyford (`Entomophthora_muscae_Twyford`, accesión `PQ481824`). Se escogió porque es un hongo entomopatógeno externo al grupo principal de Hypocreales, por lo que permite enraizar el árbol sin usar *Trichoderma*.

## Estructura

```text
practica_filogenetica/
├── guia/                 # página interactiva HTML/CSS/JS
├── pipeline/             # scripts paso a paso
├── secuencias/           # FASTA y lista de accesiones
└── resultados/           # salidas de los análisis
```

## Ambiente recomendado

```bash
mamba create -n phylo-its \
  -c conda-forge -c bioconda \
  python=3.12 openjdk \
  mafft trimal iqtree raxml-ng beast2 figtree \
  -y

mamba activate phylo-its
```

## Verificación rápida

```bash
cd ~/practica_filogenetica
grep -c "^>" secuencias/20_hongos_ITS.fasta
grep "Entomophthora" secuencias/20_hongos_ITS.fasta
bash -n pipeline/*.sh
```

El FASTA activo debe tener 20 secuencias, incluyendo `Entomophthora_muscae_Twyford` y sin secuencias de *Trichoderma*.

## Ejecución del pipeline

```bash
cd ~/practica_filogenetica
mamba activate phylo-its
bash pipeline/run_all.sh
```

También se puede ejecutar paso por paso:

```bash
bash pipeline/01_fetch.sh
bash pipeline/02_align.sh
bash pipeline/03_trim.sh
bash pipeline/04_iqtree.sh
bash pipeline/05_raxml.sh
bash pipeline/06_beast.sh
```

## Visualización

Los árboles finales se abren en FigTree:

```bash
figtree resultados/iqtree/iqtree_run.treefile &
figtree resultados/raxml/raxml_support.raxml.support &
figtree resultados/beast/beast_mcc.tree &
```

En FigTree se debe verificar que `Entomophthora_muscae_Twyford` quede como rama basal, activar etiquetas de taxa, mostrar soportes de nodos y exportar la figura en PDF o SVG.

## Guía web

La guía interactiva está en `guia/index.html`. Incluye pantallas didácticas para indicaciones, instalación de ambientes, instalación de programas, ejecución línea por línea, visualización en FigTree e informe final.
