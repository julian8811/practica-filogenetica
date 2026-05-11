#!/bin/bash
# ==============================================================================
# PASÓ 0: INSTALACIÓN DE DEPENDENCIAS
# Práctica de Filogenética — 20 terminales
# ==============================================================================

echo "========================================"
echo "PASO 0: Instalación de dependencias"
echo "========================================"

# Actualizar repositorios
echo "[1/6] Actualizando repositorios..."
sudo apt-get update -qq

# Herramientas de alineamiento y trimming
echo "[2/6] Instalando MAFFT y trimAl..."
sudo apt-get install -y mafft trimal > /dev/null 2>&1

# IQ-TREE
echo "[3/6] Instalando IQ-TREE..."
if ! command -v iqtree &> /dev/null; then
    cd /tmp
    wget -q https://github.com/Cibiv/IQ-TREE/releases/download/v2.3.6/iqtree-2.3.6-Linux.tar.gz
    tar xzf iqtree-2.3.6-Linux.tar.gz
    sudo cp iqtree-2.3.6-Linux/bin/iqtree /usr/local/bin/
    cd - > /dev/null
    echo "   IQ-TREE instalado: $(iqtree --version | head -1)"
else
    echo "   IQ-TREE ya está instalado"
fi

# RAxML-NG
echo "[4/6] Instalando RAxML-NG..."
if ! command -v raxml-ng &> /dev/null; then
    sudo apt-get install -y raxml-ng > /dev/null 2>&1 || {
        # Si no está en repos, instalar desde GitHub
        cd /tmp
        wget -q https://github.com/amkozlov/raxml-ng/releases/download/1.2.1/raxml-ng_v1.2.1_linux_x86_64.tar.gz
        tar xzf raxml-ng_v1.2.1_linux_x86_64.tar.gz
        sudo cp raxml-ng /usr/local/bin/
        cd - > /dev/null
    }
    echo "   RAxML-NG instalado: $(raxml-ng --version | head -1)"
else
    echo "   RAxML-NG ya está instalado"
fi

# BEAST
echo "[5/6] Instalando BEAST..."
if ! command -v beast &> /dev/null; then
    cd /tmp
    if [ ! -f BEAST_v1.10.5.tgz ]; then
        wget -q https://github.com/beast-dev/beast-mcmc/releases/download/v1.10.5/BEAST_v1.10.5.tgz
    fi
    tar xzf BEAST_v1.10.5.tgz -C ~/
    echo "   BEAST instalado en ~/BEAST_v1.10.5/"
    cd - > /dev/null
else
    echo "   BEAST ya está instalado"
fi

# FigTree
echo "[6/6] Instalando FigTree..."
if ! command -v figtree &> /dev/null; then
    sudo apt-get install -y figtree > /dev/null 2>&1 || {
        # Instalar desde archivo
        cd /tmp
        if [ ! -f figtree1.4.4.tar.gz ]; then
            wget -q https://github.com/rambaut/figtree/releases/download/v1.4.4/figtree1.4.4.tar.gz
        fi
        tar xzf figtree1.4.4.tar.gz -C ~/
        echo "   FigTree instalado en ~/figtree/"
        cd - > /dev/null
    }
else
    echo "   FigTree ya está instalado"
fi

echo ""
echo "========================================"
echo "Verificación de herramientas:"
echo "========================================"
echo "MAFFT:     $(mafft --version 2>/dev/null | head -1)"
echo "trimAl:    $(trimal -version 2>&1 | head -1)"
echo "IQ-TREE:   $(iqtree --version 2>/dev/null | head -1)"
echo "RAxML-NG:  $(raxml-ng --version 2>/dev/null | head -1)"
echo "BEAST:     $(~/BEAST_v1.10.5/bin/beast -version 2>/dev/null | head -1)"
echo ""
echo "¡Instalación completada!"
echo "Ahora puede ejecutar el pipeline completo con:"
echo "  bash pipeline/run_all.sh"
echo "========================================"