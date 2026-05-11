#!/bin/bash
# ==============================================================================
# PASO 6: ANÁLISIS FILOGENÉTICO CON BEAST
# Práctica de Filogenética — Bayesiano MCMC
# ==============================================================================

echo "========================================"
echo "PASO 6: BEAST — Análisis Bayesiano"
echo "========================================"

WORK_DIR="$HOME/practica_filogenetica"
SEQ_DIR="$WORK_DIR/secuencias"
OUT_DIR="$WORK_DIR/resultados/beast"
BEAST_DIR="$HOME/BEAST_v1.10.5"

mkdir -p "$OUT_DIR"
cd "$WORK_DIR"

ALIGN="$SEQ_DIR/alignment_trimmed.fasta"

echo ""
echo "--- Archivo de entrada ---"
echo "Alineamiento recortado: $ALIGN"

if [ ! -f "$ALIGN" ]; then
    echo "ERROR: No se encontró $ALIGN"
    echo "Ejecute primero: bash pipeline/03_trim.sh"
    exit 1
fi

# Verificar BEAST
BEAST_BIN="$BEAST_DIR/bin/beast"
if [ ! -f "$BEAST_BIN" ]; then
    echo "ERROR: BEAST no encontrado en $BEAST_DIR"
    echo "Instale primero: bash pipeline/00_install.sh"
    exit 1
fi

echo ""
echo "=== GENERANDO XML PARA BEAST ==="
echo ""

# Verificar que el generador de XML esté disponible
if [ -f "$WORK_DIR/pipeline/beast_xml_generator.py" ]; then
    echo "Ejecutando generador de XML..."
    python3 "$WORK_DIR/pipeline/beast_xml_generator.py" \
        --input "$ALIGN" \
        --output "$OUT_DIR/beast_input.xml" \
        --clock-type strict \
        --tree-prior yule \
        --chain-length 10000000 \
        --subsrate AVC@ \
        2>&1
else
    echo "Generador de XML no encontrado. Usando plantilla."
    # Copiar plantilla
    cp "$WORK_DIR/pipeline/beast_template.xml" "$OUT_DIR/beast_input.xml"
fi

if [ ! -f "$OUT_DIR/beast_input.xml" ]; then
    echo "ERROR: No se pudo generar el XML"
    exit 1
fi

echo ""
echo "=== EJECUTANDO BEAST ==="
echo "Comando: beast -threads 2 $OUT_DIR/beast_input.xml"
echo ""
echo "ADVERTENCIA: BEAST es lento. Para esta práctica se recomienda:"
echo "  1. Reducir chain-length a 1,000,000 (menos tiempo)"
echo "  2. Usar solo 1.5-2 horas para la práctica"
echo ""
echo "Este paso puede tomar 30-60 minutos con los parámetros actuales."
echo ""

# Ejecutar BEAST
# -threads 2: usar 2 cores
# Logging detallado
"$BEAST_BIN" \
    -threads 2 \
    -seed 12345 \
    -log_all \
    "$OUT_DIR/beast_input.xml" \
    2>&1 | tee "$OUT_DIR/beast_output.log"

# Verificar resultados
echo ""
echo "=== RESULTADOS ==="
echo ""

# Buscar archivos .trees (posterior)
TREEFILE=$(ls "$OUT_DIR"/*.trees 2>/dev/null | head -1)
if [ -n "$TREEFILE" ]; then
    echo "Archivo de árboles: $TREEFILE"
    echo ""

    # Generar MCC tree con treeannotator
    ANNOTATOR="$BEAST_DIR/bin/treeannotator"
    if [ -f "$ANNOTATOR" ]; then
        echo "Generando MCC tree (árbol de máxima credibilidad)..."
        "$ANNOTATOR" \
            -burnin 10 \
            -target "$TREEFILE" \
            "$OUT_DIR/beast_mcc.tree" \
            2>&1 | tail -5

        echo ""
        echo "MCC tree generado: $OUT_DIR/beast_mcc.tree"
        echo ""
        echo "=== Árbol (Newick) ==="
        cat "$OUT_DIR/beast_mcc.tree"
    else
        echo "treeannotator no encontrado. Use BEAUti para ver resultados."
    fi
else
    echo "BEAST aún está ejecutándose o falló."
    echo "Revise $OUT_DIR/beast_output.log"
fi

echo ""
echo "Archivos generados:"
ls -lh "$OUT_DIR"/
echo ""
echo "Para visualizar: Use FigTree con los archivos .tree en resultados/"