#!/usr/bin/env python3
"""
BEAST XML Generator for Phylogenetic Analysis
Práctica de Filogenética — Hongos Entomopatógenos

Usage:
    python3 beast_xml_generator.py --input alignment.fasta --output beast.xml

Options:
    --input        : Input alignment file (FASTA or PHYLIP)
    --output       : Output BEAST XML file
    --clock-type   : Clock model: strict, uctrd (default: strict)
    --tree-prior   : Tree prior: yule, bdp (default: yule)
    --chain-length : MCMC chain length (default: 10000000)
    --subs-model   : Substitution model (default: GTR+G)
"""

import argparse
import os
import sys

def read_fasta(filename):
    """Read FASTA file and return sequences dict."""
    sequences = {}
    current_name = None
    current_seq = []
    
    with open(filename, 'r') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            if line.startswith('>'):
                if current_name:
                    sequences[current_name] = ''.join(current_seq)
                # Extract name from header
                current_name = line[1:].split()[0]  # First word after >
                current_seq = []
            else:
                current_seq.append(line)
        
        if current_name:
            sequences[current_name] = ''.join(current_seq)
    
    return sequences

def read_phy(filename):
    """Read PHYLIP file and return sequences dict."""
    sequences = {}
    with open(filename, 'r') as f:
        lines = f.readlines()
    
    # First line: ntax nchar
    first = lines[0].strip().split()
    ntax = int(first[0])
    
    current_name = None
    current_seq = []
    
    for line in lines[1:]:
        line = line.strip()
        if not line:
            continue
        parts = line.split()
        if len(parts) >= 2:
            name = parts[0]
            seq = ''.join(parts[1:])
            
            if current_name:
                sequences[current_name] = current_seq
            current_name = name
            current_seq = list(seq)
        else:
            current_seq.extend(list(line))
    
    if current_name:
        sequences[current_name] = ''.join(current_seq)
    
    return sequences

def generate_beast_xml(sequences, output, clock_type='strict', tree_prior='yule', 
                       chain_length=10000000, subs_model='GTR+G'):
    """Generate BEAST XML file."""
    
    ntax = len(sequences)
    names = list(sequences.keys())
    seq_lengths = [len(s) for s in sequences.values()]
    alignment_length = seq_lengths[0] if seq_lengths else 600
    
    # Validate all sequences same length
    if not all(l == alignment_length for l in seq_lengths):
        print(f"WARNING: Sequences have different lengths: {seq_lengths}")
        # Use minimum length
        alignment_length = min(seq_lengths)
        sequences = {k: v[:alignment_length] for k, v in sequences.items()}
    
    # Substitution model parameters
    if subs_model == 'GTR+G':
        subst_model = """<substitutionModel id="subst" spec="GTR">
            <parameter id="rateAC" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="rateAG" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="rateAT" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="rateCG" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="rateCT" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="rateGT" value="1.0" spec="parameter.RealParameter"/>
        </substitutionModel>"""
        base_frequencies = """<frequencies spec="Frequencies" values="0.25,0.25,0.25,0.25"/>"""
    else:
        subst_model = """<substitutionModel id="subst" spec="HKY">
            <parameter id="kappa" value="2.0" spec="parameter.RealParameter"/>
        </substitutionModel>"""
        base_frequencies = """<frequencies spec="Frequencies" values="0.25,0.25,0.25,0.25"/>"""
    
    # Clock model
    if clock_type == 'uctrd':
        clock_xml = """<branchRateModel spec="UCRelaxedClockModel">
            <parameter id="clock.rate" value="1.0" spec="parameter.RealParameter"/>
            <parameter id="clock.variance" value="0.1" spec="parameter.RealParameter"/>
        </branchRateModel>"""
    else:  # strict
        clock_xml = """<branchRateModel spec="StrictClockModel">
            <parameter id="clock.rate" value="1.0" spec="parameter.RealParameter"/>
        </branchRateModel>"""
    
    # Tree prior
    if tree_prior == 'bdp':
        tree_prior_xml = """<treePrior spec="BirthDeathSpeciationProcess">
            <parameter id="birth.rate" value="1.0" spec="parameter.RealParameter" lower="0.0"/>
            <parameter id="death.rate" value="0.5" spec="parameter.RealParameter" lower="0.0"/>
        </treePrior>"""
    else:  # yule
        tree_prior_xml = """<treePrior spec="YuleSpeciationModel">
            <parameter id="birth.rate" value="1.0" spec="parameter.RealParameter" lower="0.0"/>
        </treePrior>"""
    
    # Generate alignment data
    alignment_data = []
    for name in names:
        seq = sequences[name]
        alignment_data.append(f'            <sequence id="seq_{names.index(name)}" taxon="{name}" totalcount="4" value="{seq}"/>')
    alignment_xml = '\n'.join(alignment_data)
    
    # Generate XML
    xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<beast version="2.7" namespace="beast.pkgmgmt:beast.base.core:beast.base.inference:beast.base.inference.distribution:beast.base.inference.util:beast.base.evolution:beast.base.evolution.alignment:beast.base.evolution.datatype:beast.base.evolution.tree:beast.base.evolution.branchmodel:beast.base.evolution.substitutionmodel:beast.base.evolution.likelihood">

    <data id="alignment" dataType="standard" states="4">
{alignment_xml}
    </data>

    <map name="state" description="state_16_6_20241201_095614.state.txt">state.state</map>
    <map name="tracelog" description="beast_{alignment_length}tracelog.txt">beast.log</map>
    <map name="treelog" description="beast_{alignment_length}treelog.trees">beast.trees</map>

    <run id="mcmc" spec="MCMC" chainLength="{chain_length}">
        <state id="state" storeEvery="50000"/>

        <distribution id="posterior" spec="CompoundDistribution">
            <distribution id="prior" spec="CompoundDistribution">
                {tree_prior_xml}
            </distribution>
            <distribution id="likelihood" spec="CompoundDistribution">
                <distribution id="treeLikelihood" spec="TreeLikelihood" useAmbiguities="false" useTipLikelihoods="false" stateNode="@alignment">
                    <treeModel id="treeModel" spec="TreeModel" rootHeight="@treeModel.rootHeight">
                        <trait specification="spp" spec="IntegerParameter" dimension="{ntax}" value="0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19" estimate="false"/>
                    </treeModel>
                    <siteModel id="siteModel" spec="SiteModel">
                        <mutationRate id="mutationRate" spec="parameter.RealParameter" value="1.0" lower="0.0"/>
                        {subst_model}
                        {base_frequencies}
                    </siteModel>
                    <branchRateModel id="branchRates" {clock_xml}/>
                </distribution>
            </distribution>
        </distribution>

        <operator id="treeScaler" spec="ScaleOperator" tree="@treeModel" scaleFactor="0.5" weight="3"/>
        <operator id="treeRootScaler" spec="ScaleOperator" tree="@treeModel" rootOnly="true" scaleFactor="0.5" weight="3"/>
        <operator id="uniformOperator" spec="UniformOperator" tree="@treeModel" weight="30"/>
        <operator id="subtreeSlide" spec="SubtreeSlide" tree="@treeModel" weight="15" size="1.0"/>
        <operator id="narrow" spec="Exchange" tree="@treeModel" weight="0" narrow="true"/>
        <operator id="wide" spec="Exchange" tree="@treeModel" weight="0" narrow="false"/>
        <operator id="WilsonBalding" spec="WilsonBalding" tree="@treeModel" weight="3"/>

        <logger id="tracelog" fileName="beast_{alignment_length}.log" logEvery="1000" model="@posterior" sanitiseHeaders="true" sort="none">
            <log idref="posterior"/>
            <log idref="likelihood"/>
            <log idref="prior"/>
            <log idref="treeModel"/>
            <log id="treeHeight" spec="TreeHeightLogger" tree="@treeModel"/>
        </logger>

        <logger id="treelog" fileName="beast_{alignment_length}.trees" logEvery="10000" mode="tree">
            <log id="tree" spec="TreeWithMetaDataLogger" branchratemode="mean" id="treeModel" taxonparameter="spp" tree="@treeModel"/>
        </logger>

        <logger id="screenlog" spec="Logger" fileName="stdout" logEvery="1000">
            <log idref="posterior"/>
            <log idref="likelihood"/>
            <log idref="prior"/>
            <log id="ess" spec="ESSLogger" argument="@posterior"/>
        </logger>

        <operatorschedule id="operatorSchedule" spec="OperatorSchedule"/>
        <mcmc id="mcmc" spec="MCMC" chainLength="{chain_length}" storeEvery="50000">
            <state id="state" storeEvery="50000"/>
            <distribution id="posterior" spec="CompoundDistribution">
                <distribution id="likelihood" spec="CompoundDistribution">
                    <distribution id="treeLikelihood" spec="TreeLikelihood" stateNode="@alignment" tree="@treeModel">
                        <siteModel id="siteModel" spec="SiteModel">
                            <mutationRate id="mutationRate" spec="parameter.RealParameter" value="1.0"/>
                            <substitutionModel id="subst" spec="GTR">
                                <parameter id="rateAC" value="1.0"/>
                                <parameter id="rateAG" value="1.0"/>
                                <parameter id="rateAT" value="1.0"/>
                                <parameter id="rateCG" value="1.0"/>
                                <parameter id="rateCT" value="1.0"/>
                                <parameter id="rateGT" value="1.0"/>
                            </substitutionModel>
                            <frequencies spec="Frequencies" values="0.25,0.25,0.25,0.25"/>
                        </siteModel>
                    </distribution>
                </distribution>
                <distribution id="prior" spec="CompoundDistribution">
                    <distribution id="treePrior" spec="YuleSpeciationModel" tree="@treeModel"/>
                </distribution>
            </distribution>
            <operator id="operators" spec="OperatorList">
                <operator id="treeOperator" spec="TreeOperator" tree="@treeModel"/>
            </operator>
            <logger id="logger" logEvery="1000">
                <log idref="posterior"/>
            </logger>
        </mcmc>
    </run>
</beast>'''

    with open(output, 'w') as f:
        f.write(xml)
    
    print(f"BEAST XML generated: {output}")
    print(f"  Taxa: {ntax}")
    print(f"  Alignment length: {alignment_length}")
    print(f"  Clock type: {clock_type}")
    print(f"  Tree prior: {tree_prior}")
    print(f"  Chain length: {chain_length}")
    print()
    print("To run BEAST:")
    print(f"  beast {output}")
    print()
    print("Or with custom settings:")
    print(f"  beast -threads 2 -seed 12345 {output}")

def main():
    parser = argparse.ArgumentParser(description='Generate BEAST XML for phylogenetic analysis')
    parser.add_argument('--input', '-i', required=True, help='Input alignment file (FASTA or PHYLIP)')
    parser.add_argument('--output', '-o', default='beast.xml', help='Output BEAST XML file')
    parser.add_argument('--clock-type', choices=['strict', 'uctrd'], default='strict',
                       help='Clock model (default: strict)')
    parser.add_argument('--tree-prior', choices=['yule', 'bdp'], default='yule',
                       help='Tree prior (default: yule)')
    parser.add_argument('--chain-length', type=int, default=10000000,
                       help='MCMC chain length (default: 10000000)')
    parser.add_argument('--subs-model', choices=['GTR+G', 'HKY'], default='GTR+G',
                       help='Substitution model (default: GTR+G)')
    
    args = parser.parse_args()
    
    # Check input file
    if not os.path.exists(args.input):
        print(f"Error: Input file not found: {args.input}")
        sys.exit(1)
    
    # Read alignment
    print(f"Reading alignment: {args.input}")
    if args.input.endswith('.fasta') or args.input.endswith('.fa'):
        sequences = read_fasta(args.input)
    elif args.input.endswith('.phy') or args.input.endswith('.phylip'):
        sequences = read_phy(args.input)
    else:
        print(f"Error: Unknown file format. Use FASTA or PHYLIP.")
        sys.exit(1)
    
    print(f"Loaded {len(sequences)} sequences")
    
    # Generate XML
    generate_beast_xml(
        sequences,
        args.output,
        clock_type=args.clock_type,
        tree_prior=args.tree_prior,
        chain_length=args.chain_length,
        subs_model=args.subs_model
    )

if __name__ == '__main__':
    main()