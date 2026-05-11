#!/bin/bash
# ==============================================================================
# PASO 5: ANÁLISIS FILOGENÉTICO CON RAxML-NG
# Práctica de Filogenética - Máxima Verosimilitud
# ==============================================================================

echo "========================================"
echo "PASO 5: RAxML-NG - Máxima Verosimilitud"
echo "========================================"

WORK_DIR="$HOME/practica_filogenetica"
SEQ_DIR="$WORK_DIR/secuencias"
OUT_DIR="$WORK_DIR/resultados/raxml"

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

echo "=== EJECUTANDO RAxML-NG ==="
echo ""
echo "Paso 5a: Búsqueda de árbol (tree search)..."
echo "Comando: raxml-ng --search --msa $ALIGN --model GTR+G --tree pars{20},bionj --threads 2 --seed 12345"
echo ""
echo "Este paso puede tomar 3-8 minutos."
echo ""

# RAxML-NG: búsqueda de árbol con modelo GTR+G + OUTGROUP
# --rooted : indica que el árbol tiene outgroup definido
# --outgroup : especifica Entomophthora muscae como grupo externo
raxml-ng \
    --search \
    --msa "$ALIGN" \
    --model GTR+G \
    --tree pars{20},bionj \
    --rooted \
    --outgroup Entomophthora_muscae_Twyford \
    --threads 2 \
    --seed 12345 \
    --prefix "$OUT_DIR/raxml_search" \
    2>&1 | tee "$OUT_DIR/raxml_search.log"

echo ""
echo "Paso 5b: Bootstrap (100 réplicas) para validaci-n..."
echo "Comando: raxml-ng --bootstrap --msa $ALIGN --model GTR+G --threads 2 --seed 12345"
echo ""
echo "Este paso puede tomar 5-15 minutos."
echo ""

# Bootstrap: evaluar soporte con 100 réplicas
raxml-ng \
    --bootstrap \
    --msa "$ALIGN" \
    --model GTR+G \
    --threads 2 \
    --seed 12345 \
    --prefix "$OUT_DIR/raxml_bs" \
    2>&1 | tee "$OUT_DIR/raxml_bs.log"

echo ""
echo "Paso 5c: Combinar mejores árboles + bootstrap..."
echo "Comando: raxml-ng --support --tree $OUT_DIR/raxml_search.raxml.bestTree --bs $OUT_DIR/raxml_bs.raxml.bootstraps --prefix $OUT_DIR/raxml_support"
echo ""

# Combinar best tree + bootstrap
raxml-ng \
    --support \
    --tree "$OUT_DIR/raxml_search.raxml.bestTree" \
    --bs "$OUT_DIR/raxml_bs.raxml.bootstraps" \
    --prefix "$OUT_DIR/raxml_support" \
    2>&1 | tee "$OUT_DIR/raxml_support.log"

# Verificar resultados
echo ""
echo "=== RESULTADOS ==="
echo ""
echo "Archivos generados:"
ls -lh "$OUT_DIR"/*.raxml.* 2>/dev/null
echo ""
echo "=== Mejor árbol (Newick) ==="
cat "$OUT_DIR/raxml_search.raxml.bestTree"
echo ""
echo "=== Información de bootstrap ==="
grep "Bootstrap" "$OUT_DIR/raxml_support.raxml.support" 2>/dev/null || echo "(revisar archivo .log)"
echo ""

echo ""
echo "¡RAxML-NG completado!"
echo "Siguiente paso: bash pipeline/06_beast.sh (O usando GUI BEAUti)"
