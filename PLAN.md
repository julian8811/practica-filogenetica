# Plan de la práctica

## Propósito

Guiar a estudiantes sin experiencia previa en terminal para que puedan ejecutar un pipeline filogenético completo y documentar cada comando usado.

## Flujo de trabajo

1. Preparar Ubuntu/WSL y el ambiente `phylo-its` con Python 3.12.
2. Verificar el archivo FASTA de 20 secuencias ITS.
3. Confirmar el grupo externo `Entomophthora_muscae_Twyford`.
4. Alinear secuencias con MAFFT.
5. Recortar regiones ambiguas con trimAl.
6. Inferir árboles con IQ-TREE y RAxML-NG.
7. Ejecutar BEAST 2 y resumir el árbol MCC con TreeAnnotator.
8. Visualizar los árboles en FigTree.
9. Comparar topologías, soportes y posición del grupo externo.
10. Elaborar el informe final con comandos, figuras e interpretación biológica.

## Criterios didácticos

- Cada programa tiene comandos documentados línea por línea.
- La guía muestra pantallas de instalación y verificación.
- Las instrucciones explican qué archivo entra y qué archivo sale en cada paso.
- La visualización en FigTree se describe paso por paso.
- El informe exige evidencias reproducibles: comandos, archivos generados, soportes y figura final.

## Archivos clave

- `secuencias/20_hongos_ITS.fasta`: secuencias ITS de trabajo.
- `secuencias/accession_list.txt`: lista de accesiones y familias.
- `pipeline/01_fetch.sh`: descarga o prepara secuencias.
- `pipeline/02_align.sh`: alineamiento con MAFFT.
- `pipeline/03_trim.sh`: recorte con trimAl.
- `pipeline/04_iqtree.sh`: inferencia con IQ-TREE y outgroup.
- `pipeline/05_raxml.sh`: inferencia con RAxML-NG y outgroup.
- `pipeline/06_beast.sh`: XML, BEAST 2 y TreeAnnotator.
- `guia/index.html`: página interactiva de la práctica.

## Nota sobre el outgroup

No se usa *Trichoderma*. El outgroup activo es *Entomophthora muscae* Twyford (`PQ481824`), un hongo entomopatógeno de Entomophthorales externo a Hypocreales.
