#!/bin/bash
# ==============================================================================
# PASO 4: ANÁLISIS FILOGENÉTICO CON IQ-TREE
# Práctica de Filogenética - Máxima Verosimilitud
# ==============================================================================

echo "========================================"
echo "PASO 4: IQ-TREE - Máxima Verosimilitud"
echo "========================================"

WORK_DIR="$HOME/practica_filogenetica"
SEQ_DIR="$WORK_DIR/secuencias"
OUT_DIR="$WORK_DIR/resultados/iqtree"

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

echo "Número de taxones: $(grep -c "^>" "$ALIGN")"
echo ""

echo "=== EJECUTANDO IQ-TREE ==="
echo "Comando: iqtree -s $ALIGN -m MFP -bb 1000 -alrt 1000 -nt AUTO"
echo ""
echo "Parámetros:"
echo "  -m MFP    : ModelFinder Plus (selección automática de modelo)"
echo "  -bb 1000  : Ultrafast Bootstrap (1000 réplicas)"
echo "  -alrt 1000: approximate Likelihood Ratio Test (1000 réplicas)"
echo "  -nt AUTO  : detección automática de CPUs"
echo ""
echo "Este paso puede tomar 3-10 minutos dependiendo del hardware."
echo ""

# Ejecutar IQ-TREE con outgroup
# -o : especifica el outgroup para enraizar el árbol
# El outgroup Entomophthora muscae queda como basal
# Los entomopatógenos quedan como grupo interno
iqtree \
    -s "$ALIGN" \
    -m MFP \
    -bb 1000 \
    -alrt 1000 \
    -nt AUTO \
    -o Entomophthora_muscae_Twyford \
    -pre "$OUT_DIR/iqtree_run" \
    2>&1 | tee "$OUT_DIR/iqtree_output.log"

# Verificar resultado
if [ -f "$OUT_DIR/iqtree_run.treefile" ]; then
    echo ""
    echo "=== RESULTADOS ==="
    echo ""
    echo "Archivos generados:"
    ls -lh "$OUT_DIR"/*.treefile "$OUT_DIR"/*.iqtree "$OUT_DIR"/*.log 2>/dev/null
    echo ""
    echo "=== Mejor modelo selecci?nado ==="
    grep -A 5 "Best-fit model" "$OUT_DIR/iqtree_run.log" 2>/dev/null || echo "(revisar archivo .log)"
    echo ""
    echo "=== Topología del árbol (Newick) ==="
    cat "$OUT_DIR/iqtree_run.treefile"
    echo ""
    echo "=== Valores de soporte (primeras 5 ramas) ==="
    head -20 "$OUT_DIR/iqtree_run.treefile"
    echo ""
else
    echo "ERROR: IQ-TREE falló. Revisar $OUT_DIR/iqtree_output.log"
fi

echo ""
echo "¡IQ-TREE completado!"
echo "Siguiente paso: bash pipeline/05_raxml.sh"
