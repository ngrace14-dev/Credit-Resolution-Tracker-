// services/reconciliationService.js
import { parseCSVText, parseCSVRow, cleanCurrency, csvEscape, normalizeHeader } from './csvService.js';
import { MULTI_BRAND_DISTRIBUTORS, DIRECT_AND_SPECIALIZED_DISTRIBUTORS, extractAllBrandsFromSageMemo, normalizeBrandKey } from './sundialAuditService.js';

/**
 * Known Distributor Domain-to-Standardized-Name Dictionary
 * Maps email domains (from email-mapping.json / reps_list.tsv) to standardized Parent Distributor names.
 */
export const KNOWN_DOMAIN_DISTRIBUTORS = {
    'kivaconfections.com': 'Kiva Sales & Services',
    'nabis.com': 'Nabis / Nabifive',
    'nabifive.com': 'Nabis / Nabifive',
    'statelydistro.com': 'Stately Distribution',
    'petalfast.com': 'Petalfast',
    'hyroad.co': 'Hyroad Distribution',
    'cleanlinemanagement.com': 'Cleanline Management LLC',
    'falconbrands.com': 'Falcon Brands',
    'traditional.com': 'Traditional',
    'cannacraft.com': 'CannaCraft',
    'connectedca.com': 'Connected Cannabis Co.',
    'bigoilco.com': 'Big Oil Co.',
    'bellrockbrands.com': 'BellRock Brands',
    'vantagepointdistro.com': 'Vantage Point Distribution',
    'ck-distro.com': 'CK Distribution',
    'fldistro.com': 'FL Distribution',
    'wolfdistro.com': 'Wolf Distribution',
    'legacysales.co': 'Legacy Sales',
    'lbsdistribution.com': 'LBS Distribution',
    'sulodistro.com': 'Sulo Distribution',
    'greendragondistro.com': 'Green Dragon Distribution',
    'elevateholdings.com': 'Elevate Holdings',
    'flavrhouse.com': 'Flavrhouse',
    'humblecs.us': 'Humble Cannabis Solutions',
    'glasshousegroup.com': 'Glass House Brands',
    'mammoth.org': 'Mammoth Distribution',
    'herbl.com': 'HERBL Solutions',
    'medbev.com': 'MedBev Distribution',
    'upnorthhumboldt.com': 'UpNorth Distribution',
    'thebloombrand.com': 'The Bloom Brand',
    'claybourneco.com': 'Claybourne Co.',
    'buddiesbrand.com': 'Buddies Brand',
    'nwconfections.com': 'NW Confections (Wyld)',
    '710labs.com': '710 Labs',
    'natura.io': 'Natura Life Science',
    'cali-lotus.com': 'Cali Lotus'
};

/**
 * Known Sage Memo Suffix Aliases to Standardized Distributor Names
 */
export const SAGE_DISTRIBUTOR_ALIASES = [
    { patterns: ['NABIFIVE LLC', 'NABIFIVE', 'NABIS'], distributor: 'Nabis / Nabifive' },
    { patterns: ['KIVA SALES & SERVICES', 'KIVA SALES', 'KIVA CONFECTIONS', 'KIVA'], distributor: 'Kiva Sales & Services' },
    { patterns: ['PROOF OPERATIONS INC', 'PROOF OPERATIONS', 'PROOF'], distributor: 'Proof Operations' },
    { patterns: ['CLEANLINE MANAGEMENT LLC', 'CLEANLINE MANAGEMENT', 'CLEANLINE'], distributor: 'Cleanline Management LLC' },
    { patterns: ['STATELY DISTRIBUTION', 'STATELY DISTRO', 'STATELY'], distributor: 'Stately Distribution' },
    { patterns: ['PETALFAST'], distributor: 'Petalfast' },
    { patterns: ['HYROAD'], distributor: 'Hyroad Distribution' },
    { patterns: ['FALCON BRANDS', 'FALCON'], distributor: 'Falcon Brands' },
    { patterns: ['CANNACRAFT'], distributor: 'CannaCraft' },
    { patterns: ['CONNECTED CANNABIS', 'CONNECTED CA', 'CONNECTED', 'ALIEN LABS'], distributor: 'Connected Cannabis Co.' },
    { patterns: ['BIG OIL CO', 'BIG OIL'], distributor: 'Big Oil Co.' },
    { patterns: ['BELLROCK BRANDS', 'BELLROCK'], distributor: 'BellRock Brands' },
    { patterns: ['VANTAGE POINT'], distributor: 'Vantage Point Distribution' },
    { patterns: ['UPNORTH DISTRIBUTION', 'UPNORTH HUMBOLDT', 'UPNORTH'], distributor: 'UpNorth Distribution' },
    { patterns: ['GLASS HOUSE BRANDS', 'GLASS HOUSE FARMS', 'GLASS HOUSE GROUP', 'GLASS HOUSE'], distributor: 'Glass House Brands' },
    { patterns: ['MAMMOTH DISTRIBUTION', 'MAMMOTH'], distributor: 'Mammoth Distribution' },
    { patterns: ['SUNDERSTORM BAY LLC', 'SUNDERSTORM', 'KANHA'], distributor: 'Sunderstorm Bay LLC' },
    { patterns: ['DECIBEL ENTERPRISE INC', 'DECIBEL ENTERPRISE', 'DECIBEL GARDENS'], distributor: 'Decibel Enterprise Inc' },
    { patterns: ['BUD TECHNOLOGY', 'DIME INDUSTRIES', 'DIME'], distributor: 'Bud Technology (Dime)' },
    { patterns: ['FLUIDS MANUFACTURING INC', 'FLUIDS MANUFACTURING'], distributor: 'Fluids Manufacturing Inc' },
    { patterns: ['PCG INDUSTRIES, INC', 'PCG INDUSTRIES', 'PURPLE CITY'], distributor: 'PCG Industries, Inc' },
    { patterns: ['GF DISTRIBUTION LLC', 'GF DISTRIBUTION'], distributor: 'GF Distribution LLC' },
    { patterns: ['KORBEN LABS LLC', 'KORBEN LABS'], distributor: 'Korben Labs LLC' },
    { patterns: ['MELI LBC INC', 'MELI LBC'], distributor: 'Meli LBC Inc' },
    { patterns: ['NORTHERN EMERALDS'], distributor: 'Northern Emeralds' },
    { patterns: ['NW CONFECTIONS', 'WYLD'], distributor: 'NW Confections (Wyld)' },
    { patterns: ['LBS DISTRIBUTION', 'WEST COAST TREEZ'], distributor: 'Nabis / Nabifive' }
];

const GENERIC_EMAIL_DOMAINS = new Set([
    'gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'aol.com', 'email.com'
]);

export function normalizeKey(str) {
    return String(str || '').trim().toUpperCase().replace(/\s+/g, ' ');
}

export function cleanEntityToken(str) {
    return String(str || '')
        .toUpperCase()
        .replace(/\b(LLC|INC|CORP|CORPORATION|CO|COMPANY|LTD|DISTRIBUTION|DISTRO|SALES|SERVICES|GROUP|HOLDINGS|ENTERPRISE|ENTERPRISES|MANAGEMENT)\b/g, ' ')
        .replace(/[^A-Z0-9]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function extractEmailDomain(emailStr) {
    if (!emailStr || typeof emailStr !== 'string') return '';
    const firstEmail = emailStr.split(/[,;\s]+/).find(part => part.includes('@')) || '';
    const atIdx = firstEmail.indexOf('@');
    if (atIdx === -1) return '';
    return firstEmail.slice(atIdx + 1).trim().toLowerCase().replace(/[>)\]"']+$/g, '');
}


/**
 * Step 1: Parse HTML Master Directory (if provided) and built-in distributor arrays
 */
export function buildMasterBrandDirectory(htmlContent = '') {
    const brandToDistributor = {};
    const knownDistributors = new Set();

    MULTI_BRAND_DISTRIBUTORS.forEach(dist => {
        let stdDistName = dist.name;
        if (stdDistName.toUpperCase().includes('NABIFIVE') || stdDistName.toUpperCase().includes('NABIS')) {
            stdDistName = 'Nabis / Nabifive';
        }
        knownDistributors.add(stdDistName);
        (dist.childBrands || []).forEach(cb => {
            if (cb.brand) brandToDistributor[normalizeKey(cb.brand)] = stdDistName;
            (cb.patterns || []).forEach(pat => {
                brandToDistributor[normalizeKey(pat)] = stdDistName;
            });
        });
    });

    DIRECT_AND_SPECIALIZED_DISTRIBUTORS.forEach(entry => {
        const primaryPat = (entry.patterns && entry.patterns[0]) ? entry.patterns[0] : entry.brand;
        let stdDistName = entry.brand || primaryPat;
        for (const alias of SAGE_DISTRIBUTOR_ALIASES) {
            if (alias.patterns.some(p => normalizeKey(primaryPat).includes(p) || p.includes(normalizeKey(primaryPat)))) {
                stdDistName = alias.distributor;
                break;
            }
        }
        knownDistributors.add(stdDistName);
        if (entry.brand) brandToDistributor[normalizeKey(entry.brand)] = stdDistName;
        (entry.patterns || []).forEach(pat => {
            brandToDistributor[normalizeKey(pat)] = stdDistName;
        });
    });

    if (htmlContent && typeof htmlContent === 'string') {
        const regex = /(?:const|let|var)\s+DISTRIBUTORS_AND_VENDORS_DATA\s*=\s*(\[[\s\S]*?\]);/;
        const match = htmlContent.match(regex);
        if (match && match[1]) {
            try {
                const cleanedJson = match[1]
                    .replace(/\/\/.*$/gm, '')
                    .replace(/\/\*[\s\S]*?\*\//g, '')
                    .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
                    .replace(/,\s*([\]}])/g, '$1');
                const parsedArray = JSON.parse(cleanedJson);
                if (Array.isArray(parsedArray)) {
                    parsedArray.forEach(item => {
                        const distName = item.distributor || item.name || item.parent || item.ParentDistributor;
                        const brands = item.brands || item.vendors || item.childBrands || [];
                        if (distName) {
                            knownDistributors.add(distName.trim());
                            if (Array.isArray(brands)) {
                                brands.forEach(b => {
                                    const bName = typeof b === 'string' ? b : (b.brand || b.name || '');
                                    if (bName) brandToDistributor[normalizeKey(bName)] = distName.trim();
                                });
                            }
                        }
                    });
                }
            } catch {
                // Ignore non-JSON inline JS
            }
        }
    }

    Object.values(KNOWN_DOMAIN_DISTRIBUTORS).forEach(d => knownDistributors.add(d));
    SAGE_DISTRIBUTOR_ALIASES.forEach(a => knownDistributors.add(a.distributor));

    return { brandToDistributor, knownDistributors: Array.from(knownDistributors) };
}

/**
 * Step 2: Build Fallback Mapping via Rep Email Domains (email-mapping.json and/or reps_list.tsv)
 */
export function buildRepDomainFallbackMap(emailMappingObj = {}, repsTsvText = '', existingKnownDistributors = []) {
    const repBrandToDistributor = {};
    const domainToDistributor = { ...KNOWN_DOMAIN_DISTRIBUTORS };
    const knownDistList = [...existingKnownDistributors];

    const resolveDomainDistributor = (domain, brandHint = '') => {
        if (!domain) return '';
        const cleanDom = domain.toLowerCase().trim();
        if (domainToDistributor[cleanDom]) {
            return domainToDistributor[cleanDom];
        }
        if (GENERIC_EMAIL_DOMAINS.has(cleanDom)) {
            return brandHint ? `Direct / ${brandHint}` : `Domain Group: ${cleanDom}`;
        }
        const domainStem = cleanDom.split('.')[0].replace(/[^a-z0-9]/g, '').toUpperCase();
        if (domainStem.length >= 4) {
            for (const known of knownDistList) {
                const cleanKnown = known.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
                if (cleanKnown.includes(domainStem) || domainStem.includes(cleanKnown)) {
                    domainToDistributor[cleanDom] = known;
                    return known;
                }
            }
        }
        const groupLabel = `Domain Group: ${cleanDom}`;
        domainToDistributor[cleanDom] = groupLabel;
        if (!knownDistList.includes(groupLabel)) {
            knownDistList.push(groupLabel);
        }
        return groupLabel;
    };

    if (emailMappingObj && typeof emailMappingObj === 'object') {
        for (const [brand, emailStr] of Object.entries(emailMappingObj)) {
            const normBrand = normalizeKey(brand);
            const domain = extractEmailDomain(String(emailStr || ''));
            if (normBrand && domain) {
                repBrandToDistributor[normBrand] = resolveDomainDistributor(domain, brand.trim());
            }
        }
    }

    if (repsTsvText && typeof repsTsvText === 'string') {
        const lines = repsTsvText.split(/\r?\n/).filter(l => l.trim() !== '');
        if (lines.length > 1) {
            const delimiter = lines[0].includes('\t') ? '\t' : ',';
            const headers = lines[0].split(delimiter).map(h => h.replace(/["']/g, '').trim().toLowerCase());
            const brandIdx = headers.findIndex(h => h === 'brand' || h.includes('brand') || h.includes('vendor'));
            const emailIdx = headers.findIndex(h => h.includes('contact email') || h.includes('email'));

            if (brandIdx !== -1 && emailIdx !== -1) {
                for (let i = 1; i < lines.length; i++) {
                    const cols = lines[i].split(delimiter).map(c => c.replace(/^["']|["']$/g, '').trim());
                    const brand = cols[brandIdx] || '';
                    const emails = cols[emailIdx] || '';
                    const normBrand = normalizeKey(brand);
                    const domain = extractEmailDomain(emails);
                    if (normBrand && domain) {
                        repBrandToDistributor[normBrand] = resolveDomainDistributor(domain, brand);
                    }
                }
            }
        }
    }

    return { repBrandToDistributor, domainToDistributor, knownDistributors: knownDistList };
}

/**
 * Step 3: Resolve a Treez Product Brand to its Parent Distributor
 */
export function resolveTreezBrandDistributor(rawBrand, brandToDistributor = {}, repBrandToDistributor = {}) {
    const normBrand = normalizeKey(rawBrand);
    if (!normBrand) return 'Unmapped Distributor';

    if (brandToDistributor[normBrand]) {
        return brandToDistributor[normBrand];
    }

    const masterKeys = Object.keys(brandToDistributor).sort((a, b) => b.length - a.length);
    for (const key of masterKeys) {
        if (key.length >= 4 && (normBrand.includes(key) || key.includes(normBrand))) {
            return brandToDistributor[key];
        }
    }

    if (repBrandToDistributor[normBrand]) {
        return repBrandToDistributor[normBrand];
    }

    const repKeys = Object.keys(repBrandToDistributor).sort((a, b) => b.length - a.length);
    for (const key of repKeys) {
        if (key.length >= 4 && (normBrand.includes(key) || key.includes(normBrand))) {
            return repBrandToDistributor[key];
        }
    }

    return 'Unmapped Distributor';
}



/**
 * Step 4: Extract and Standardize Sage Distributor from Memo/Description
 */
export function resolveSageMemoDistributor(memoStr, knownDistributors = [], brandToDistributor = {}, repBrandToDistributor = {}) {
    const rawMemo = String(memoStr || '').trim();
    if (!rawMemo) return 'Unmapped Sage Credit';

    const hyphenParts = rawMemo.split('-');
    const extractedRaw = hyphenParts.length > 1
        ? hyphenParts[hyphenParts.length - 1].trim()
        : rawMemo;

    const normExtracted = normalizeKey(extractedRaw);
    const normFullMemo = normalizeKey(rawMemo);

    for (const alias of SAGE_DISTRIBUTOR_ALIASES) {
        for (const pat of alias.patterns) {
            if (normExtracted.includes(pat) || pat.includes(normExtracted)) {
                return alias.distributor;
            }
        }
    }
    for (const alias of SAGE_DISTRIBUTOR_ALIASES) {
        for (const pat of alias.patterns) {
            if (normFullMemo.includes(pat)) {
                return alias.distributor;
            }
        }
    }

    if (brandToDistributor[normExtracted]) return brandToDistributor[normExtracted];
    if (repBrandToDistributor[normExtracted]) return repBrandToDistributor[normExtracted];

    const cleanExtracted = cleanEntityToken(extractedRaw);
    if (cleanExtracted.length >= 3) {
        for (const dist of knownDistributors) {
            const cleanDist = cleanEntityToken(dist.replace(/^Domain Group:\s*/i, ''));
            if (cleanDist.length >= 3 && (cleanDist.includes(cleanExtracted) || cleanExtracted.includes(cleanDist))) {
                return dist;
            }
        }
    }

    const allBrandKeys = [
        ...Object.keys(brandToDistributor),
        ...Object.keys(repBrandToDistributor)
    ].sort((a, b) => b.length - a.length);

    for (const bKey of allBrandKeys) {
        if (bKey.length >= 4 && (normExtracted.includes(bKey) || normFullMemo.includes(bKey))) {
            return brandToDistributor[bKey] || repBrandToDistributor[bKey];
        }
    }

    return extractedRaw || 'Unmapped Sage Credit';
}


/**
 * Step 5 & 6: Execute Proportional Extrapolation Model & Return Ledger Rows + CSV
 */
export function runProportionalReconciliation({
    treezRows = [],
    sageRows = [],
    emailMapping = {},
    htmlContent = '',
    repsTsvContent = ''
}) {
    const { brandToDistributor, knownDistributors: step1Distributors } = buildMasterBrandDirectory(htmlContent);
    const { repBrandToDistributor, knownDistributors } = buildRepDomainFallbackMap(
        emailMapping,
        repsTsvContent,
        step1Distributors
    );

    const brandGeneratedMap = {};
    const brandDisplayCanonical = {};

    treezRows.forEach(row => {
        const rawBrand = String(
            row['Product Brand'] ??
            row['product brand'] ??
            row.brand ??
            row.Brand ??
            row.vendor ??
            ''
        ).trim();

        const rawOwed =
            row['Vendor Credit Owed'] ??
            row['vendor credit owed'] ??
            row.owed ??
            row.owedAmt ??
            row.amount ??
            row.creditGenerated ??
            0;

        const owed = cleanCurrency(rawOwed);
        if (!rawBrand || owed === 0) return;

        const normBrand = normalizeKey(rawBrand);
        if (!brandDisplayCanonical[normBrand]) {
            brandDisplayCanonical[normBrand] = rawBrand;
        }
        const canonicalBrand = brandDisplayCanonical[normBrand];
        const distributor = resolveTreezBrandDistributor(rawBrand, brandToDistributor, repBrandToDistributor);

        const compositeKey = `${distributor}|||${canonicalBrand}`;
        if (!brandGeneratedMap[compositeKey]) {
            brandGeneratedMap[compositeKey] = {
                distributor,
                brand: canonicalBrand,
                ytdGenerated: 0
            };
        }
        brandGeneratedMap[compositeKey].ytdGenerated += owed;
    });

    const distributorAppliedMap = {};
    const brandDirectAppliedMap = {};
    let totalSageAppliedAll = 0;

    const brandDirectoryList = Object.keys(emailMapping || {}).map(v => ({ vendor: v, email: emailMapping[v] }));

    sageRows.forEach(row => {
        const rawMemo = String(
            row['Memo/Description'] ??
            row['memo/description'] ??
            row.memo ??
            row.description ??
            row['Mapped Brand'] ??
            row.brand ??
            ''
        ).trim();

        const rawCredit =
            row['Credit'] ??
            row['credit'] ??
            row.amount ??
            row.Credit ??
            0;

        const credit = cleanCurrency(rawCredit);
        if (credit === 0) return;

        totalSageAppliedAll += credit;

        const matchedBrands = extractAllBrandsFromSageMemo(rawMemo, null, brandDirectoryList, treezRows);
        const validMatched = (matchedBrands || []).filter(b => b && b !== 'Unmapped' && !b.includes('Unallocated Pool'));

        if (validMatched.length === 1) {
            const bName = validMatched[0];
            const nBrand = normalizeKey(bName);
            const canonical = brandDisplayCanonical[nBrand] || bName;
            const dist = resolveTreezBrandDistributor(canonical, brandToDistributor, repBrandToDistributor);
            const compKey = `${dist}|||${canonical}`;
            if (!brandGeneratedMap[compKey]) {
                brandGeneratedMap[compKey] = { distributor: dist, brand: canonical, ytdGenerated: 0 };
            }
            brandDirectAppliedMap[compKey] = (brandDirectAppliedMap[compKey] || 0) + credit;
        } else if (validMatched.length > 1) {
            const resolvedMatches = validMatched.map(bName => {
                const nBrand = normalizeKey(bName);
                const canonical = brandDisplayCanonical[nBrand] || bName;
                const dist = resolveTreezBrandDistributor(canonical, brandToDistributor, repBrandToDistributor);
                const compKey = `${dist}|||${canonical}`;
                if (!brandGeneratedMap[compKey]) {
                    brandGeneratedMap[compKey] = { distributor: dist, brand: canonical, ytdGenerated: 0 };
                }
                return { compKey, gen: brandGeneratedMap[compKey].ytdGenerated };
            });
            const totalMatchedGen = resolvedMatches.reduce((s, m) => s + m.gen, 0);
            let allocated = 0;
            resolvedMatches.forEach((m, idx) => {
                const isLast = idx === resolvedMatches.length - 1;
                const ratio = totalMatchedGen > 0 ? (m.gen / totalMatchedGen) : (1 / resolvedMatches.length);
                const share = isLast ? Number((credit - allocated).toFixed(2)) : Number((credit * ratio).toFixed(2));
                allocated = Number((allocated + share).toFixed(2));
                brandDirectAppliedMap[m.compKey] = (brandDirectAppliedMap[m.compKey] || 0) + share;
            });
        } else {
            const distributor = resolveSageMemoDistributor(
                rawMemo,
                knownDistributors,
                brandToDistributor,
                repBrandToDistributor
            );
            distributorAppliedMap[distributor] = (distributorAppliedMap[distributor] || 0) + credit;
        }
    });

    const distributorGeneratedMap = {};
    Object.values(brandGeneratedMap).forEach(entry => {
        distributorGeneratedMap[entry.distributor] =
            (distributorGeneratedMap[entry.distributor] || 0) + entry.ytdGenerated;
    });

    const ledgerRows = Object.entries(brandGeneratedMap).map(([compKey, entry]) => {
        const totalDistGenerated = distributorGeneratedMap[entry.distributor] || 0;
        const unallocDistApplied = distributorAppliedMap[entry.distributor] || 0;
        const directApplied = brandDirectAppliedMap[compKey] || 0;

        const weightRatio = totalDistGenerated > 0 ? (entry.ytdGenerated / totalDistGenerated) : 0;
        const extrapolatedApplied = directApplied + (weightRatio * unallocDistApplied);
        const trueOpenBalance = entry.ytdGenerated - extrapolatedApplied;

        return {
            distributor: entry.distributor,
            brand: entry.brand,
            ytdGenerated: Number(entry.ytdGenerated.toFixed(2)),
            weightRatio,
            weightPercentFormatted: `${(weightRatio * 100).toFixed(2)}%`,
            ytdExtrapolatedApplied: Number(extrapolatedApplied.toFixed(2)),
            trueOpenBalance: Number(trueOpenBalance.toFixed(2))
        };
    });

    ledgerRows.sort((a, b) => b.ytdGenerated - a.ytdGenerated);

    const headers = [
        'Distributor',
        'Brand',
        'YTD Generated',
        'Weight %',
        'YTD Extrapolated Applied',
        'True Open Balance'
    ];

    const csvLines = [
        headers.map(csvEscape).join(','),
        ...ledgerRows.map(r => [
            csvEscape(r.distributor),
            csvEscape(r.brand),
            r.ytdGenerated.toFixed(2),
            csvEscape(r.weightPercentFormatted),
            r.ytdExtrapolatedApplied.toFixed(2),
            r.trueOpenBalance.toFixed(2)
        ].join(','))
    ];

    const totalTreezGenerated = ledgerRows.reduce((s, r) => s + r.ytdGenerated, 0);
    const totalExtrapolatedApplied = ledgerRows.reduce((s, r) => s + r.ytdExtrapolatedApplied, 0);
    const totalTrueOpenBalance = ledgerRows.reduce((s, r) => s + r.trueOpenBalance, 0);

    return {
        ledgerRows,
        csvText: csvLines.join('\r\n'),
        summary: {
            brandCount: ledgerRows.length,
            distributorCount: Object.keys(distributorGeneratedMap).length,
            totalTreezGenerated: Number(totalTreezGenerated.toFixed(2)),
            totalSageAppliedAll: Number(totalSageAppliedAll.toFixed(2)),
            totalExtrapolatedApplied: Number(totalExtrapolatedApplied.toFixed(2)),
            totalTrueOpenBalance: Number(totalTrueOpenBalance.toFixed(2))
        }
    };
}

export function parseRawCSVToObjects(csvText) {
    const lines = parseCSVText(csvText);
    if (lines.length === 0) return [];
    const rawHeaders = parseCSVRow(lines[0]).map(h => h.replace(/^["']|["']$/g, '').trim());
    const normHeaders = rawHeaders.map(normalizeHeader);

    const objects = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVRow(lines[i]);
        if (cols.length === 0 || (cols.length === 1 && !cols[0])) continue;
        const obj = {};
        rawHeaders.forEach((h, idx) => {
            const val = cols[idx] !== undefined ? cols[idx].replace(/^["']|["']$/g, '').trim() : '';
            obj[h] = val;
            obj[normHeaders[idx]] = val;
        });
        objects.push(obj);
    }
    return objects;
}
