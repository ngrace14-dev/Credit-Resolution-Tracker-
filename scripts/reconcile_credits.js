// scripts/reconcile_credits.js
/**
 * Standalone CLI Reconciliation Automation Script
 *
 * Reconciles Treez generated sales credits against Sage applied credits
 * using the 6-step Proportional Extrapolation Model and email-mapping.json.
 *
 * Usage:
 *   node scripts/reconcile_credits.js [options]
 *
 * Options:
 *   --treez <path>    Path to Treez CSV (default: treez_year_to_october_2026.csv)
 *   --sage <path>     Path to Sage CSV (default: sage_year_to_october_2026.csv)
 *   --emails <path>   Path to email-mapping.json (default: email-mapping.json)
 *   --html <path>     Optional HTML visualizer file (default: corporate_structure_visualizer_mk4.html)
 *   --reps <path>     Optional TSV rep file (default: reps_list.tsv)
 *   --out <path>      Output CSV path (default: Brand_Reconciliation_Ledger.csv)
 */

import fs from 'fs';
import path from 'path';
import {
    runProportionalReconciliation,
    parseRawCSVToObjects
} from '../services/reconciliationService.js';

function parseArgs(argv) {
    const config = {
        treezPath: 'treez_year_to_october_2026.csv',
        sagePath: 'sage_year_to_october_2026.csv',
        emailsPath: 'email-mapping.json',
        htmlPath: 'corporate_structure_visualizer_mk4.html',
        repsPath: 'reps_list.tsv',
        outPath: 'Brand_Reconciliation_Ledger.csv'
    };

    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i];
        const next = argv[i + 1];
        if (arg === '--treez' && next) { config.treezPath = next; i++; }
        else if (arg === '--sage' && next) { config.sagePath = next; i++; }
        else if (arg === '--emails' && next) { config.emailsPath = next; i++; }
        else if (arg === '--html' && next) { config.htmlPath = next; i++; }
        else if (arg === '--reps' && next) { config.repsPath = next; i++; }
        else if (arg === '--out' && next) { config.outPath = next; i++; }
    }
    return config;
}

function readOptionalFile(filePath) {
    const resolved = path.resolve(process.cwd(), filePath);
    if (fs.existsSync(resolved)) {
        return fs.readFileSync(resolved, 'utf8');
    }
    return '';
}

function main() {
    const config = parseArgs(process.argv);

    console.log('==========================================================');
    console.log(' PROPORTIONAL BRAND-DISTRIBUTOR RECONCILIATION ENGINE');
    console.log('==========================================================');

    // Load email-mapping.json (Primary Brand -> Rep Domain directory)
    let emailMapping = {};
    const emailsText = readOptionalFile(config.emailsPath);
    if (emailsText) {
        try {
            emailMapping = JSON.parse(emailsText);
            console.log(`[*] Loaded ${Object.keys(emailMapping).length} brand rep email mappings from ${config.emailsPath}`);
        } catch (err) {
            console.warn(`[!] Warning: Could not parse ${config.emailsPath}: ${err.message}`);
        }
    } else {
        console.warn(`[!] Warning: ${config.emailsPath} not found in working directory.`);
    }

    // Load optional HTML visualizer & reps_list.tsv if present
    const htmlContent = readOptionalFile(config.htmlPath) || readOptionalFile('standalone_tool.html');
    const repsTsvContent = readOptionalFile(config.repsPath);
    if (repsTsvContent) {
        console.log(`[*] Loaded fallback rep TSV from ${config.repsPath}`);
    }

    // Load Treez & Sage CSVs
    const treezText = readOptionalFile(config.treezPath);
    const sageText = readOptionalFile(config.sagePath);

    if (!treezText) {
        console.error(`[!] Treez CSV not found at '${config.treezPath}'. Provide --treez <path> or place '${config.treezPath}' in the root folder.`);
        process.exitCode = 1;
        return;
    }
    if (!sageText) {
        console.error(`[!] Sage CSV not found at '${config.sagePath}'. Provide --sage <path> or place '${config.sagePath}' in the root folder.`);
        process.exitCode = 1;
        return;
    }

    const treezRows = parseRawCSVToObjects(treezText);
    const sageRows = parseRawCSVToObjects(sageText);

    console.log(`[*] Parsed ${treezRows.length} Treez rows from ${config.treezPath}`);
    console.log(`[*] Parsed ${sageRows.length} Sage rows from ${config.sagePath}`);

    const { csvText, summary } = runProportionalReconciliation({
        treezRows,
        sageRows,
        emailMapping,
        htmlContent,
        repsTsvContent
    });

    const outResolved = path.resolve(process.cwd(), config.outPath);
    fs.writeFileSync(outResolved, csvText, 'utf8');

    console.log('----------------------------------------------------------');
    console.log(`[*] Unique Brands Reconciled:      ${summary.brandCount}`);
    console.log(`[*] Parent Distributors Mapped:    ${summary.distributorCount}`);
    console.log(`[*] Total Treez Generated:         $${summary.totalTreezGenerated.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    console.log(`[*] Total Sage Applied (Raw):      $${summary.totalSageAppliedAll.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    console.log(`[*] Total Extrapolated Applied:    $${summary.totalExtrapolatedApplied.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    console.log(`[*] True Open Balance Remaining:   $${summary.totalTrueOpenBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`);
    console.log('----------------------------------------------------------');
    console.log(`[+] Exported Brand Reconciliation Ledger to: ${outResolved}`);
}

main();
