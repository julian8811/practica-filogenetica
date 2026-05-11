#!/bin/bash
# ==============================================================================
# PASO 2: ALINEAMIENTO CON MAFFT
# Práctica de Filogenética — 20 terminales
# ==============================================================================

echo "========================================"
echo "PASO 2: Alineamiento con MAFFT"
echo "========================================"

WORK_DIR="$HOME/practica_filogenetica"
SEQ_DIR="$WORK_DIR/secuencias"

cd "$WORK_DIR"

echo ""
echo "--- Archivo de entrada ---"
echo "Secuencias crudas: $SEQ_DIR/alignment.fasta"
echo "Número de secuencias: $(grep -c "^>" "$SEQ_DIR/alignment.fasta" 2>/dev/null)"
echo ""

# Verificar que existe el archivo de entrada
if [ ! -f "$SEQ_DIR/alignment.fasta" ]; then
    echo "ERROR: No se encontró $SEQ_DIR/alignment.fasta"
    echo "Ejecute primero: bash pipeline/01_fetch.sh"
    exit 1
fi

echo "Ejecutando MAFFT (alineamiento múltiple)..."
echo "Comando: mafft --auto secuencias/alignment.fasta > secuencias/alignment_aligned.fasta"
echo ""

# MAFFT --auto: detecta automáticamente el mejor algoritmo según el tamaño del dataset
# Para 20 secuencias usa FFT-NS-2 (rápido y efectivo)
mafft --auto "$SEQ_DIR/alignment.fasta" > "$SEQ_DIR/alignment_aligned.fasta" 2>&1

# Verificar resultado
if [ -f "$SEQ_DIR/alignment_aligned.fasta" ]; then
    echo "=== RESULTADO ==="
    echo "Archivo creado: $SEQ_DIR/alignment_aligned.fasta"
    echo "Número de secuencias: $(grep -c "^>" "$SEQ_DIR/alignment_aligned.fasta")"
    echo ""
    echo "Longitud del alineamiento:"
    # Obtener longitud de secuencia (todas deben tener igual longitud)
    LEN=$(head -2 "$SEQ_DIR/alignment_aligned.fasta" | tail -1 | tr -d '\n' | wc -c)
    echo "  Longitud: $LEN pb"
    echo ""
    echo "=== Muestra del alineamiento ==="
    head -50 "$SEQ_DIR/alignment_aligned.fasta"
else
    echo "ERROR: MAFFT falló"
    exit 1
fi

echo ""
echo "¡Alineamiento completado!"
echo "Siguiente paso: bash pipeline/03_trim.sh"