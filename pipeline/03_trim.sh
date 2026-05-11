#!/bin/bash
# ==============================================================================
# PASO 3: TRIMMING (RECORTE) DE ALINEAMIENTO CON TRIMAL
# Práctica de Filogenética — 20 terminales
# ==============================================================================

echo "========================================"
echo "PASO 3: Trimming con trimAl"
echo "========================================"

WORK_DIR="$HOME/practica_filogenetica"
SEQ_DIR="$WORK_DIR/secuencias"

cd "$WORK_DIR"

echo ""
echo "--- Archivo de entrada ---"
echo "Alineamiento: $SEQ_DIR/alignment_aligned.fasta"

if [ ! -f "$SEQ_DIR/alignment_aligned.fasta" ]; then
    echo "ERROR: No se encontró $SEQ_DIR/alignment_aligned.fasta"
    echo "Ejecute primero: bash pipeline/02_align.sh"
    exit 1
fi

echo ""
echo "Ejecutando trimAl..."
echo "Comando: trimal -in alignment_aligned.fasta -out alignment_trimmed.fasta -gt 0.70 -cons 50"
echo ""

# trimAl parameters:
#   -gt 0.70 : eliminar columnas con más del 30% de gaps (conservar ≥70% de residuos)
#   -cons 50 : mantener columnas con al menos 50% de identidad en el consensus
trimal \
    -in "$SEQ_DIR/alignment_aligned.fasta" \
    -out "$SEQ_DIR/alignment_trimmed.fasta" \
    -gt 0.70 \
    -cons 50 \
    -verbose 2>&1 | head -30

# Verificar resultado
if [ -f "$SEQ_DIR/alignment_trimmed.fasta" ]; then
    echo ""
    echo "=== RESULTADO ==="
    echo "Archivo creado: $SEQ_DIR/alignment_trimmed.fasta"

    # Comparar tamaños
    ORIG_LINES=$(wc -l < "$SEQ_DIR/alignment_aligned.fasta")
    TRIM_LINES=$(wc -l < "$SEQ_DIR/alignment_trimmed.fasta")

    # Obtener longitud del alineamiento
    ORIG_LEN=$(head -2 "$SEQ_DIR/alignment_aligned.fasta" | tail -1 | tr -d '\n' | wc -c)
    TRIM_LEN=$(head -2 "$SEQ_DIR/alignment_trimmed.fasta" | tail -1 | tr -d '\n' | wc -c)

    echo "Líneas original: $ORIG_LINES"
    echo "Líneas recortado: $TRIM_LINES"
    echo "Longitud original: $ORIG_LEN pb"
    echo "Longitud recortado: $TRIM_LEN pb"

    # Porcentaje conservado
    PCT=$((100 * TRIM_LINES / ORIG_LINES))
    echo "Conservado: ${PCT}% de columnas"
    echo ""
    echo "=== Muestra del alineamiento recortado ==="
    head -20 "$SEQ_DIR/alignment_trimmed.fasta"
else
    echo "ERROR: trimAl falló"
    exit 1
fi

echo ""
echo "¡Trimming completado!"
echo "Siguiente paso: bash pipeline/04_iqtree.sh"