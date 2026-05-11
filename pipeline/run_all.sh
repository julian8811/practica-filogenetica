#!/bin/bash
# ==============================================================================
# PIPELINE PRINCIPAL — EJECUTAR TODOS LOS PASOS
# Práctica de Filogenética — 20 terminales
# ==============================================================================

echo "╔══════════════════════════════════════════════════════════╗"
echo "║        PRÁCTICA DE FILOGENÉTICA — PIPELINE COMPLETO      ║"
echo "║  IQ-TREE  •  RAxML-NG  •  BEAST                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# Detectar directorio del script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORK_DIR="$(dirname "$SCRIPT_DIR")"

cd "$WORK_DIR"

# Función para esperar input del usuario
wait_for_user() {
    echo ""
    echo "Presione ENTER para continuar..."
    read -r
}

# Función para ejecutar paso
run_step() {
    local step_num=$1
    local step_name=$2
    local step_script=$3

    echo ""
    echo "═══════════════════════════════════════════════════════════"
    echo "PASO $step_num: $step_name"
    echo "═══════════════════════════════════════════════════════════"

    if [ -f "$SCRIPT_DIR/$step_script" ]; then
        bash "$SCRIPT_DIR/$step_script"
        wait_for_user
    else
        echo "ERROR: Script no encontrado: $SCRIPT_DIR/$step_script"
        return 1
    fi
}

# Menú de opciones
show_menu() {
    echo ""
    echo "╔══════════════════════════════════════════════════════════╗"
    echo "║                     MENÚ PRINCIPAL                       ║"
    echo "╠══════════════════════════════════════════════════════════╣"
    echo "║  1) Ejecutar TODO el pipeline (pasos 1-6)                ║"
    echo "║  2) Solo INSTALAR dependencias (paso 0)                   ║"
    echo "║  3) Solo DESCARGAR secuencias (paso 1)                   ║"
    echo "║  4) Solo ALINEAR con MAFFT (paso 2)                      ║"
    echo "║  5) Solo RECORTAR con trimAl (paso 3)                    ║"
    echo "║  6) Solo IQ-TREE (paso 4)                                ║"
    echo "║  7) Solo RAxML-NG (paso 5)                               ║"
    echo "║  8) Solo BEAST (paso 6)                                  ║"
    echo "║  9) VER resultados                                       ║"
    echo "║  0) Salir                                                ║"
    echo "╚══════════════════════════════════════════════════════════╝"
    echo ""
    echo -n "Seleccione opción: "
}

show_menu
read option

case $option in
    1)
        echo ""
        echo ">>> EJECUTANDO PIPELINE COMPLETO <<<"
        echo ""

        # Verificar archivos necesarios
        if [ ! -f "$WORK_DIR/secuencias/20_hongos_ITS.fasta" ]; then
            echo "ADVERTENCIA: Archivo de secuencias no encontrado."
            echo "Creando archivo de respaldo..."
        fi

        run_step "1" "Descarga de Secuencias" "01_fetch.sh"
        run_step "2" "Alineamiento MAFFT" "02_align.sh"
        run_step "3" "Trimming trimAl" "03_trim.sh"
        run_step "4" "IQ-TREE" "04_iqtree.sh"
        run_step "5" "RAxML-NG" "05_raxml.sh"
        run_step "6" "BEAST" "06_beast.sh"

        echo ""
        echo "═══════════════════════════════════════════════════════════"
        echo "¡PIPELINE COMPLETO!"
        echo "═══════════════════════════════════════════════════════════"
        echo ""
        echo "Para visualizar los árboles:"
        echo "  firefox guia/index.html"
        echo ""
        echo "O manualmente con FigTree:"
        echo "  figtree resultados/iqtree/iqtree_run.treefile &"
        echo "  figtree resultados/raxml/raxml_support.raxml.support &"
        ;;
    2)
        run_step "0" "Instalación de Dependencias" "00_install.sh"
        ;;
    3)
        run_step "1" "Descarga de Secuencias" "01_fetch.sh"
        ;;
    4)
        run_step "2" "Alineamiento MAFFT" "02_align.sh"
        ;;
    5)
        run_step "3" "Trimming trimAl" "03_trim.sh"
        ;;
    6)
        run_step "4" "IQ-TREE" "04_iqtree.sh"
        ;;
    7)
        run_step "5" "RAxML-NG" "05_raxml.sh"
        ;;
    8)
        run_step "6" "BEAST" "06_beast.sh"
        ;;
    9)
        echo ""
        echo "=== RESULTADOS GENERADOS ==="
        echo ""
        echo "--- IQ-TREE ---"
        ls -lh "$WORK_DIR/resultados/iqtree/"*.treefile "$WORK_DIR/resultados/iqtree"/*.iqtree 2>/dev/null || echo "No encontrado"
        echo ""
        echo "--- RAxML-NG ---"
        ls -lh "$WORK_DIR/resultados/raxml"/*.raxml.* 2>/dev/null || echo "No encontrado"
        echo ""
        echo "--- BEAST ---"
        ls -lh "$WORK_DIR/resultados/beast"/*.tree* "$WORK_DIR/resultados/beast"/*.log 2>/dev/null || echo "No encontrado"
        ;;
    0)
        echo "¡Hasta luego!"
        exit 0
        ;;
    *)
        echo "Opción inválida"
        exit 1
        ;;
esac

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "FIN DEL SCRIPT"
echo "═══════════════════════════════════════════════════════════"