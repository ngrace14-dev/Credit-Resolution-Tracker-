// services/sundialAuditService.js
import { parseExcelDate } from './auditService.js';
import { cleanCurrency, csvEscape } from './csvService.js';

export const MULTI_BRAND_DISTRIBUTORS = [
    {
        name: 'Nabifive LLC (Nabis)',
        distributorPatterns: ['NABIFIVE LLC', 'NABIFIVE', 'NABIS'],
        poolLabel: 'Nabifive LLC (Unallocated Pool)',
        childBrands: [
            { patterns: ["HIGH 90'S", "HIGH 90S"], brand: "High 90's" },
            { patterns: ['WEST COAST TREEZ', 'WCT'], brand: 'WCT' },
            { patterns: ['WOODWIDE', 'WOOD WIDE'], brand: 'WoodWide' },
            { patterns: ['MR. ZIPS', 'MR ZIPS'], brand: 'Mr. Zips' },
            { patterns: ['TUTTI'], brand: 'Tutti' },
            { patterns: ['URSA'], brand: 'URSA' },
            { patterns: ['OBER SLUGGERS', 'SLUGGERS'], brand: 'Sluggers' },
            { patterns: ['HEADY HEADS'], brand: 'Heady Heads' },
            { patterns: ['RAW GARDEN'], brand: 'Raw Garden' },
            { patterns: ['FARM CUT'], brand: 'Farm Cut' },
            { patterns: ['HALFPIPE'], brand: 'Halfpipe' },
            { patterns: ['SMOKIEZ'], brand: 'Smokiez' },
            { patterns: ['STIIIZY'], brand: 'STIIIZY' },
            { patterns: ['DOMPEN'], brand: 'Dompen' },
            { patterns: ['MAVEN'], brand: 'Maven' },
            { patterns: ['SAUCE'], brand: 'Sauce' },
            { patterns: ['PUFF'], brand: 'Puff' },
            { patterns: ['ICED'], brand: 'Iced' },
            { patterns: ['CIZI'], brand: 'CIZI' },
            { patterns: ['KOA'], brand: 'KOA' },
            { patterns: ['WCT'], brand: 'WCT' },
            { patterns: ['STATEHOUSE', 'STATE HOUSE'], brand: 'StateHouse' },
            { patterns: ['KINGPEN', 'KING PEN'], brand: 'Kingpen' },
            { patterns: ['KINGROLL', 'KING ROLL'], brand: 'Kingroll' },
            { patterns: ['KINGCHEW', 'KING CHEW'], brand: 'Kingchew' },
            { patterns: ['LOUDPACK', 'LOUD PACK'], brand: 'Loudpack' },
            { patterns: ['DIME BAG'], brand: 'Dime Bag' },
            { patterns: ['FUZZIES'], brand: 'Fuzzies' }
        ]
    },
    {
        name: 'Kiva Sales & Services',
        distributorPatterns: ['KIVA SALES & SERVICES', 'KIVA SALES'],
        poolLabel: 'Kiva Sales & Services (Unallocated Pool)',
        childBrands: [
            { patterns: ["UNCLE ARNIE'S", "UNCLE ARNIES"], brand: "Uncle Arnie's" },
            { patterns: ["BIG PETE'S", "BIG PETES"], brand: "Big Pete's" },
            { patterns: ['TIME MACHINE'], brand: 'Time Machine' },
            { patterns: ['EMERALD SKY'], brand: 'Emerald Sky' },
            { patterns: ['CLSICS'], brand: 'CLSICS' },
            { patterns: ['KEEF'], brand: 'Keef' },
            { patterns: ['CAMINO'], brand: 'Camino' },
            { patterns: ['ZOMBI'], brand: 'Zombi' },
            { patterns: ['AUTUMN BRANDS'], brand: 'Autumn Brands' },
            { patterns: ['KIVA'], brand: 'Kiva' }
        ]
    }
];

export const DIRECT_AND_SPECIALIZED_DISTRIBUTORS = [
    { patterns: ['SUNDERSTORM BAY LLC', 'SUNDERSTORM', 'KANHA'], brand: 'Kanha' },
    { patterns: ['DECIBEL ENTERPRISE INC', 'DECIBEL ENTERPRISE', 'DECIBEL GARDENS'], brand: 'Decibel Gardens' },
    { patterns: ['BUD TECHNOLOGY', 'DIME INDUSTRIES', 'DIME'], brand: 'Dime' },
    { patterns: ['ROSIN TECH'], brand: 'Rosin Tech' },
    { patterns: ['CLARKIES'], brand: 'Clarkies' },
    { patterns: ['EMERALD BAY EXTRACTS'], brand: 'Emerald Bay Extracts' },
    { patterns: ['UPNORTH DISTRIBUTION', 'GLOBS LIVE RESIN', 'UPNORTH'], brand: 'UpNorth' },
    { patterns: ['CLEANLINE MANAGEMENT LLC', 'CLEANLINE MANAGEMENT', 'VUZE'], brand: 'Vuze' },
    { patterns: ['FLUIDS MANUFACTURING INC', 'FLUIDS MANUFACTURING', 'FARM'], brand: 'Farm' },
    { patterns: ['PCG INDUSTRIES, INC', 'PCG INDUSTRIES', 'PURPLE CITY'], brand: 'Purple City' },
    { patterns: ['GF DISTRIBUTION LLC', 'GF DISTRIBUTION', 'GRAMLIN'], brand: 'Gramlin' },
    { patterns: ['KORBEN LABS LLC', 'KORBEN LABS'], brand: 'Korben Labs' },
    { patterns: ['MELI LBC INC', 'MELI LBC', 'PISTIL WHIP'], brand: 'Pistil Whip' },
    { patterns: ['ERRL HILL LLC', 'ERRL HILL'], brand: 'Errl Hill' },
    { patterns: ['OAKFRUITLAND'], brand: 'Oakfruitland' }
];

const escapeRegExp = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const hasWordMatch = (text, keyword) => {
    if (!text || !keyword) return false;
    const normalizedText = String(text).replace(/_/g, ' ');
    const normalizedKeyword = String(keyword).trim().replace(/_/g, ' ');
    if (!normalizedKeyword) return false;
    const regex = new RegExp(`\\b${escapeRegExp(normalizedKeyword)}\\b`, 'i');
    return regex.test(normalizedText);
};

export const normalizeBrandKey = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const getStandardizedBrandName = (name, workbookData = null) => {
    if (!name) return '';
    const clean = String(name).trim();
    const mappingRows = (workbookData && workbookData["Brand_Mapping"]) ? workbookData["Brand_Mapping"] : [];
    const match = mappingRows.find(r =>
        String(r["Master Workbook Legacy Name"] || '').trim().toLowerCase() === clean.toLowerCase()
    );
    return match ? String(match["Standardized POS Name (CSV)"] || '').trim() : clean;
};

export const resolveToTreezBrandName = (rawName, workbookData = null, treezRows = []) => {
    if (!rawName) return '';
    const cleaned = String(rawName).trim();
    if (!cleaned) return '';

    const mappedFromSheet = getStandardizedBrandName(cleaned, workbookData);
    const candidate = mappedFromSheet || cleaned;
    const candidateLower = candidate.toLowerCase();
    const candidateNorm = normalizeBrandKey(candidate);

    const treezBrandSet = new Set();
    (treezRows || []).forEach(r => {
        const b = String(r.brand || r['Product Brand'] || '').trim();
        if (b) treezBrandSet.add(b);
    });
    const mappingRows = (workbookData && workbookData["Brand_Mapping"]) ? workbookData["Brand_Mapping"] : [];
    mappingRows.forEach(r => {
        const std = String(r["Standardized POS Name (CSV)"] || '').trim();
        if (std) treezBrandSet.add(std);
    });
    const treezBrands = Array.from(treezBrandSet);

    let resolved = candidate;
    if (treezBrands.length > 0) {
        const exactMatch = treezBrands.find(tb => tb.toLowerCase() === candidateLower);
        if (exactMatch) {
            resolved = exactMatch;
        } else {
            const normMatch = treezBrands.find(tb => normalizeBrandKey(tb) === candidateNorm);
            if (normMatch) {
                resolved = normMatch;
            } else if (candidateLower === 'wct' || candidateLower === 'west coast treez') {
                const wctMatch = treezBrands.find(tb => {
                    const tl = tb.toLowerCase();
                    return tl === 'wct' || tl === 'west coast treez';
                });
                if (wctMatch) resolved = wctMatch;
            } else {
                const prefixMatch = treezBrands.find(tb => {
                    const tl = tb.toLowerCase();
                    return candidateLower.length >= 4 && (tl.startsWith(candidateLower + ' ') || candidateLower.startsWith(tl + ' '));
                });
                if (prefixMatch) resolved = prefixMatch;
            }
        }
    }
    return resolved;
};


export const resolveBrandAndDistroFromSageEvent = (event, workbookData = null, brandDirectory = [], treezRows = []) => {
    const rawMemo = [
        event['Mapped Brand'],
        event.memo,
        event['Memo/Description'],
        event.searchMemo,
        event.brand,
        event.vendor,
        event.distributor
    ].filter(Boolean).join(' | ');

    if (!rawMemo) return { brand: 'Unmapped', distributor: 'Unknown Distributor', isPool: false };
    const upperMemo = String(rawMemo).toUpperCase().trim();

    let detectedMultiDistro = null;
    let strippedMemo = upperMemo;
    for (const dist of MULTI_BRAND_DISTRIBUTORS) {
        for (const dp of dist.distributorPatterns) {
            if (hasWordMatch(upperMemo, dp)) {
                detectedMultiDistro = dist;
            }
            strippedMemo = strippedMemo.replace(new RegExp(`\\b${escapeRegExp(dp)}\\b`, 'gi'), ' ');
        }
    }

    const mappingRows = (workbookData && workbookData["Brand_Mapping"]) ? workbookData["Brand_Mapping"] : [];
    for (const row of mappingRows) {
        const stdName = String(row["Standardized POS Name (CSV)"] || '').trim();
        if (!stdName) continue;
        const candidates = [row["Master Workbook Legacy Name"], row["Vendor"], row["Alias"], stdName].filter(Boolean);
        for (const cand of candidates) {
            const cleanCand = String(cand).toUpperCase().trim();
            if (cleanCand.length >= 3 && hasWordMatch(strippedMemo, cleanCand)) {
                const resolvedBrand = resolveToTreezBrandName(stdName, workbookData, treezRows);
                return {
                    brand: resolvedBrand,
                    distributor: detectedMultiDistro ? detectedMultiDistro.name : (event.distributor || cand),
                    isPool: false
                };
            }
        }
    }

    for (const dist of MULTI_BRAND_DISTRIBUTORS) {
        for (const entry of dist.childBrands) {
            for (const pattern of entry.patterns) {
                if (hasWordMatch(strippedMemo, pattern)) {
                    const resolvedBrand = resolveToTreezBrandName(entry.brand, workbookData, treezRows);
                    return {
                        brand: resolvedBrand,
                        distributor: dist.name,
                        isPool: false
                    };
                }
            }
        }
    }

    for (const entry of DIRECT_AND_SPECIALIZED_DISTRIBUTORS) {
        for (const pattern of entry.patterns) {
            if (hasWordMatch(upperMemo, pattern)) {
                const resolvedBrand = resolveToTreezBrandName(entry.brand, workbookData, treezRows);
                return {
                    brand: resolvedBrand,
                    distributor: entry.patterns[0],
                    isPool: false
                };
            }
        }
    }

    for (const entry of (brandDirectory || [])) {
        const vendorName = String(entry.vendor || '').trim();
        if (vendorName.length >= 3 && hasWordMatch(strippedMemo, vendorName)) {
            const resolvedBrand = resolveToTreezBrandName(vendorName, workbookData, treezRows);
            return {
                brand: resolvedBrand,
                distributor: detectedMultiDistro ? detectedMultiDistro.name : (entry.distributor || vendorName),
                isPool: false
            };
        }
    }

    if (detectedMultiDistro) {
        return {
            brand: detectedMultiDistro.poolLabel,
            distributor: detectedMultiDistro.name,
            isPool: true
        };
    }

    const fallbackBrand = resolveToTreezBrandName(event.brand || event['Mapped Brand'] || rawMemo, workbookData, treezRows) || 'Unmapped';
    return {
        brand: fallbackBrand,
        distributor: event.distributor || fallbackBrand,
        isPool: fallbackBrand.includes('Unallocated Pool')
    };
};

export const extractAllBrandsFromSageMemo = (rawMemo, workbookData = null, brandDirectory = [], treezRows = []) => {
    if (!rawMemo) return [];
    const upperMemo = String(rawMemo).toUpperCase().trim();

    let strippedMemo = upperMemo;
    for (const dist of MULTI_BRAND_DISTRIBUTORS) {
        for (const dp of dist.distributorPatterns) {
            strippedMemo = strippedMemo.replace(new RegExp(`\\b${escapeRegExp(dp)}\\b`, 'gi'), ' ');
        }
    }
    for (const entry of DIRECT_AND_SPECIALIZED_DISTRIBUTORS) {
        for (const pat of entry.patterns) {
            if (/\b(LLC|INC|DISTRIBUTION|TECHNOLOGY|ENTERPRISE|MANAGEMENT|MANUFACTURING|INDUSTRIES|LABS|BAY)\b/.test(pat)) {
                strippedMemo = strippedMemo.replace(new RegExp(`\\b${escapeRegExp(pat)}\\b`, 'gi'), ' ');
            }
        }
    }

    strippedMemo = strippedMemo
        .replace(/\bE1[12]-5095-000\b/gi, ' ')
        .replace(/\b(PROMO|PRODUCT)\s+CREDITS?\b/gi, ' ')
        .replace(/\b(RETURN|DEFECTIVE)?\s*MERCHANDISE\b/gi, ' ')
        .replace(/\b(PMTRX\d+|CM\s*\d+|SCR\d+)\b/gi, ' ')
        .replace(/\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|SEPT|OCT|NOV|DEC|JANUARY|FEBRUARY|MARCH|APRIL|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+PROMO\b/gi, ' ');

    const candidateDict = [];
    const ignoreWords = new Set(['LLC', 'INC', 'PROMO', 'CREDIT', 'CREDITS', 'MERCHANDISE', 'RETURN', 'DEFECTIVE', 'PRODUCT', 'SALES', 'DISTRO', 'DISTRIBUTION']);
    const addPattern = (pat, targetBrand) => {
        const p = String(pat || '').toUpperCase().trim();
        if (p.length < 3 || !targetBrand || ignoreWords.has(p)) return;
        candidateDict.push({ pattern: p, brand: targetBrand });
    };

    const mappingRows = (workbookData && workbookData["Brand_Mapping"]) ? workbookData["Brand_Mapping"] : [];
    for (const row of mappingRows) {
        const stdName = String(row["Standardized POS Name (CSV)"] || '').trim();
        if (!stdName) continue;
        [row["Master Workbook Legacy Name"], row["Vendor"], row["Alias"], stdName].filter(Boolean).forEach(c => addPattern(c, stdName));
    }

    for (const dist of MULTI_BRAND_DISTRIBUTORS) {
        for (const entry of dist.childBrands) {
            for (const pat of entry.patterns) addPattern(pat, entry.brand);
        }
    }

    for (const entry of DIRECT_AND_SPECIALIZED_DISTRIBUTORS) {
        addPattern(entry.brand, entry.brand);
        for (const pat of entry.patterns) {
            if (!/\b(LLC|INC|DISTRIBUTION|TECHNOLOGY|ENTERPRISE|MANAGEMENT|MANUFACTURING)\b/.test(pat)) {
                addPattern(pat, entry.brand);
            }
        }
    }

    for (const entry of (brandDirectory || [])) {
        const v = String(entry.vendor || '').trim();
        if (v.length >= 3) addPattern(v, v);
    }

    const treezBrandSet = new Set();
    (treezRows || []).forEach(r => {
        const b = String(r.brand || r['Product Brand'] || '').trim();
        if (b && b.length >= 3) {
            treezBrandSet.add(b);
            addPattern(b, b);
        }
    });

    candidateDict.sort((a, b) => b.pattern.length - a.pattern.length);

    const matchedBrandsSet = new Set();
    const matchedCanonical = [];
    let workingText = strippedMemo;

    for (const item of candidateDict) {
        if (hasWordMatch(workingText, item.pattern)) {
            const resolved = resolveToTreezBrandName(item.brand, workbookData, treezRows) || item.brand;
            const normKey = normalizeBrandKey(resolved);
            if (normKey && !matchedBrandsSet.has(normKey)) {
                matchedBrandsSet.add(normKey);
                matchedCanonical.push(resolved);
            }
            workingText = workingText.replace(new RegExp(`\\b${escapeRegExp(item.pattern)}\\b`, 'gi'), ' ');
        }
    }

    const treezBrands = Array.from(treezBrandSet);
    if (matchedCanonical.length === 1 && normalizeBrandKey(matchedCanonical[0]) === 'statehouse') {
        const shPortfolio = ['Dime Bag', 'Fuzzies', 'Kingchew', 'Kingpen', 'Kingroll', 'Loudpack'];
        const resolvedPortfolio = [];
        const seenSh = new Set();
        shPortfolio.forEach(shB => {
            const r = resolveToTreezBrandName(shB, workbookData, treezRows);
            const nk = normalizeBrandKey(r);
            if (treezBrands.some(tb => normalizeBrandKey(tb) === nk) && !seenSh.has(nk)) {
                seenSh.add(nk);
                resolvedPortfolio.push(r);
            }
        });
        if (!treezBrands.some(tb => normalizeBrandKey(tb) === 'statehouse') && resolvedPortfolio.length > 0) {
            return resolvedPortfolio;
        }
    }

    return matchedCanonical;
};

export const expandSageEventWithTreezWeights = (baseEvent, matchedBrands, treezRows = [], detectSiteFn = (s) => s, detectMonthFn = () => '') => {
    if (!Array.isArray(matchedBrands) || matchedBrands.length <= 1) {
        return [baseEvent];
    }

    const targetSite = detectSiteFn(baseEvent.site || baseEvent.Store || baseEvent.Location || '');
    const targetMonth = baseEvent.isolation_month || baseEvent.month || detectMonthFn(baseEvent.date || baseEvent['Posted dt.'] || '');

    const calcWeights = (filterByMonth, filterBySite) => {
        const totals = {};
        matchedBrands.forEach(b => { totals[b] = 0; });
        (treezRows || []).forEach(sale => {
            const title = String(sale.discountTitle || sale['Discount Title'] || '').toUpperCase();
            if (title.includes('CUSTOM PRICE ADJUSTMENT')) return;
            if (filterBySite && targetSite) {
                const sSite = detectSiteFn(sale.site || sale['Store Name'] || sale.Location || '');
                if (sSite && sSite !== targetSite) return;
            }
            if (filterByMonth && targetMonth) {
                const sMonth = sale.isolation_month || sale.month || detectMonthFn(sale.dateClosed || sale.date || '');
                if (sMonth && sMonth !== targetMonth) return;
            }
            const sBrand = sale.brand || sale['Product Brand'] || '';
            const sNorm = normalizeBrandKey(sBrand);
            for (const mb of matchedBrands) {
                if (normalizeBrandKey(mb) === sNorm) {
                    totals[mb] += (Number(sale.amount ?? sale.owed ?? sale.owedAmt ?? sale['Vendor Credit Owed'] ?? 0) || 0);
                    break;
                }
            }
        });
        const sum = Object.values(totals).reduce((a, b) => a + b, 0);
        return { totals, sum };
    };

    let weightData = calcWeights(true, true);
    if (weightData.sum <= 0) weightData = calcWeights(false, true);
    if (weightData.sum <= 0) weightData = calcWeights(false, false);

    const totalAmount = Number(baseEvent.amount ?? cleanCurrency(baseEvent.Credit || 0) - cleanCurrency(baseEvent.Debit || 0)) || 0;
    const splitEvents = [];
    let allocatedSoFar = 0;

    const activeBrands = weightData.sum > 0
        ? matchedBrands.filter(b => weightData.totals[b] > 0)
        : matchedBrands;

    const rawMemo = baseEvent.memo || baseEvent['Memo/Description'] || '';
    activeBrands.forEach((brandName, idx) => {
        const isLast = idx === activeBrands.length - 1;
        const ratio = weightData.sum > 0
            ? (weightData.totals[brandName] / weightData.sum)
            : (1 / activeBrands.length);
        const shareAmt = isLast
            ? Number((totalAmount - allocatedSoFar).toFixed(2))
            : Number((totalAmount * ratio).toFixed(2));
        allocatedSoFar = Number((allocatedSoFar + shareAmt).toFixed(2));

        if (shareAmt !== 0) {
            const pctStr = `${(ratio * 100).toFixed(1)}%`;
            splitEvents.push({
                ...baseEvent,
                id: `${baseEvent.id || 'gl'}_split_${idx}`,
                brand: brandName,
                'Mapped Brand': brandName,
                amount: shareAmt,
                memo: `${rawMemo} [Multi-Brand Split: ${brandName} ${pctStr} of $${totalAmount.toFixed(2)}]`,
                isMultiBrandSplit: true
            });
        }
    });

    return splitEvents.length > 0 ? splitEvents : [baseEvent];
};

export const buildSundialAuditReportData = ({
    treesSalesData = [],
    recoveryEvents = [],
    masterWorkbookData = null,
    masterBrands = [],
    targetSite = 'Red Bluff',
    targetMonth = 'All',
    selectedPromos = null,
    searchQuery = '',
    calendarMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    detectSiteFromName = (s) => s,
    detectMonthFromDate = () => ''
}) => {
    const brandMap = {};
    const distributorPools = {};

    MULTI_BRAND_DISTRIBUTORS.forEach(d => {
        distributorPools[d.name] = {
            distributorName: d.name,
            poolLabel: d.poolLabel,
            unallocatedAmount: 0,
            allocatedAmount: 0,
            totalDistributorApplied: 0,
            childBrandsGenerated: 0,
            childBrandsList: d.childBrands.map(cb => cb.brand),
            transactions: []
        };
    });

    const getDistributorForBrand = (brandName) => {
        const cleanLower = String(brandName || '').trim().toLowerCase();
        for (const dist of MULTI_BRAND_DISTRIBUTORS) {
            if (dist.childBrands.some(cb => cb.brand.toLowerCase() === cleanLower || resolveToTreezBrandName(cb.brand, masterWorkbookData, treesSalesData).toLowerCase() === cleanLower)) {
                return dist.name;
            }
        }
        for (const entry of DIRECT_AND_SPECIALIZED_DISTRIBUTORS) {
            if (entry.brand.toLowerCase() === cleanLower || resolveToTreezBrandName(entry.brand, masterWorkbookData, treesSalesData).toLowerCase() === cleanLower) {
                return entry.patterns[0];
            }
        }
        const dirEntry = (masterBrands || []).find(b => String(b.vendor || '').trim().toLowerCase() === cleanLower);
        if (dirEntry && dirEntry.distributor) return dirEntry.distributor;
        return 'Direct / Brand Vendor';
    };

    const ensureBrand = (brandName) => {
        const key = brandName || 'Unmapped';
        if (!brandMap[key]) {
            const dirEntry = (masterBrands || []).find(b => String(b.vendor || '').trim().toLowerCase() === key.toLowerCase()) || {};
            const mappedDistro = getDistributorForBrand(key);
            brandMap[key] = {
                brand: key,
                distributor: mappedDistro,
                email: dirEntry.email || '',
                rep: dirEntry.rep || '',
                generated: 0,
                applied: 0,
                remaining: 0,
                unallocatedPoolShare: 0,
                parentPoolName: MULTI_BRAND_DISTRIBUTORS.find(d => d.name === mappedDistro)?.poolLabel || null,
                itemCount: 0,
                promoCount: 0,
                activeDaysSet: new Set(),
                activeMonthsSet: new Set(),
                promosMap: {},
                appliedEvents: [],
                monthlyBreakdown: Object.fromEntries(calendarMonths.map(m => [m, { month: m, generated: 0, applied: 0, remaining: 0 }]))
            };
        }
        return brandMap[key];
    };

    // 1. Process POS Generated Events (Treez)
    (treesSalesData || []).forEach((sale, idx) => {
        const saleSite = detectSiteFromName(sale.site || sale.detectedSite || sale['Store Name'] || sale.Location || '');
        if (targetSite !== 'All' && saleSite !== targetSite) return;

        const rawDate = sale.dateClosed || sale['Date Closed'] || sale.date || '';
        const saleMonth = sale.isolation_month || sale.month || detectMonthFromDate(rawDate) || 'Unknown';
        if (targetMonth !== 'All' && saleMonth !== targetMonth) return;

        const promoTitle = sale.discountTitle || sale['Discount Title'] || sale.promoType || sale.creditType || 'Standard Promo';
        if (String(promoTitle).toUpperCase().includes('CUSTOM PRICE ADJUSTMENT')) return;
        if (selectedPromos && selectedPromos.length > 0 && !selectedPromos.includes(promoTitle)) return;

        const rawBrand = sale.brand || sale['Product Brand'] || sale.Brand || sale.vendor || 'Unmapped';
        const stdBrand = resolveToTreezBrandName(rawBrand, masterWorkbookData, treesSalesData) || rawBrand;
        const cleanLower = String(stdBrand).trim().toLowerCase().replace(/^#+/, '').trim();
        if (cleanLower === 'bloom' || cleanLower === 'the bloom brand' || cleanLower === 'hashtag') return;

        const owed = Number(sale.amount ?? sale.owed ?? sale.owedAmt ?? sale.creditOwed ?? sale['Vendor Credit Owed'] ?? 0);
        if (owed === 0) return;

        const brandEntry = ensureBrand(stdBrand);
        brandEntry.generated += owed;
        brandEntry.itemCount += 1;
        if (saleMonth && saleMonth !== 'Unknown') {
            brandEntry.activeMonthsSet.add(saleMonth);
            if (brandEntry.monthlyBreakdown[saleMonth]) {
                brandEntry.monthlyBreakdown[saleMonth].generated += owed;
            }
        }

        const parsedDate = parseExcelDate(rawDate);
        const dayStr = parsedDate ? String(parsedDate.getDate()).padStart(2, '0') : null;
        const isoDateStr = parsedDate ? parsedDate.toISOString().split('T')[0] : (rawDate ? String(rawDate).split(' ')[0] : 'N/A');

        if (dayStr) brandEntry.activeDaysSet.add(`${saleMonth.slice(0, 3)} ${dayStr}`);

        if (!brandEntry.promosMap[promoTitle]) {
            brandEntry.promosMap[promoTitle] = {
                promoTitle,
                generated: 0,
                itemCount: 0,
                unitsSold: 0,
                daysByMonth: {},
                allDaysSet: new Set(),
                datesSet: new Set(),
                lineItems: []
            };
        }

        const promoGroup = brandEntry.promosMap[promoTitle];
        const units = Number(sale['Qty Sold'] ?? sale.unitsSold ?? sale['Units Sold'] ?? sale.qty ?? sale.units ?? 1) || 1;
        promoGroup.generated += owed;
        promoGroup.itemCount += 1;
        promoGroup.unitsSold += units;
        if (isoDateStr && isoDateStr !== 'N/A') promoGroup.datesSet.add(isoDateStr);
        if (dayStr) {
            promoGroup.allDaysSet.add(dayStr);
            if (!promoGroup.daysByMonth[saleMonth]) promoGroup.daysByMonth[saleMonth] = new Set();
            promoGroup.daysByMonth[saleMonth].add(dayStr);
        }

        promoGroup.lineItems.push({
            id: sale.id || `pos_${idx}`,
            date: isoDateStr,
            month: saleMonth,
            site: saleSite,
            brand: stdBrand,
            promoTitle,
            productName: sale['Product Name'] || sale.productName || sale.product || 'N/A',
            unitsSold: units,
            discountPct: sale.discountPercent || sale['Discount %'] || '',
            amount: owed
        });

        if (distributorPools[brandEntry.distributor]) {
            distributorPools[brandEntry.distributor].childBrandsGenerated += owed;
        }
    });

    // 2. Process GL / Applied Recovery Events (Sage GL & Historical Workbook)
    (recoveryEvents || []).forEach((rawRec, idx) => {
        const recSite = detectSiteFromName(rawRec.site || rawRec.Store || rawRec.Location || '');
        if (targetSite !== 'All' && recSite !== targetSite) return;

        const rawDate = rawRec.date || rawRec['Posted dt.'] || '';
        const recMonth = rawRec.isolation_month || rawRec.month || detectMonthFromDate(rawDate) || 'Unknown';
        if (targetMonth !== 'All' && recMonth !== targetMonth) return;

        const rawAmt = Number(rawRec.amount ?? cleanCurrency(rawRec.Credit || 0) - cleanCurrency(rawRec.Debit || 0)) || 0;
        if (rawAmt === 0) return;

        const rawMemoText = [
            rawRec['Mapped Brand'],
            rawRec.memo,
            rawRec['Memo/Description'],
            rawRec.searchMemo,
            rawRec.brand
        ].filter(Boolean).join(' | ');

        const extractedBrands = rawRec.isMultiBrandSplit
            ? [rawRec.brand]
            : extractAllBrandsFromSageMemo(rawMemoText, masterWorkbookData, masterBrands, treesSalesData);

        const expandedRecs = extractedBrands.length > 1
            ? expandSageEventWithTreezWeights({ ...rawRec, amount: rawAmt }, extractedBrands, treesSalesData, detectSiteFromName, detectMonthFromDate)
            : [rawRec];

        expandedRecs.forEach((rec, subIdx) => {
            const amt = Number(rec.amount ?? cleanCurrency(rec.Credit || 0) - cleanCurrency(rec.Debit || 0)) || 0;
            if (amt === 0) return;

            const resolved = rec.isMultiBrandSplit
                ? { brand: rec.brand, distributor: getDistributorForBrand(rec.brand), isPool: false }
                : resolveBrandAndDistroFromSageEvent(rec, masterWorkbookData, masterBrands, treesSalesData);
            const stdBrand = resolved.brand;
            const distroName = resolved.distributor;

            if (resolved.isPool && distributorPools[distroName]) {
                distributorPools[distroName].unallocatedAmount += amt;
                distributorPools[distroName].totalDistributorApplied += amt;
                distributorPools[distroName].transactions.push({
                    id: rec.id || `gl_pool_${idx}_${subIdx}`,
                    date: rawDate,
                    month: recMonth,
                    site: recSite,
                    distributor: distroName,
                    mappedBrand: stdBrand,
                    memo: rec.memo || rec['Memo/Description'] || rec.doc || '',
                    doc: rec.doc || rec.Doc || rec.invoice_ref || '',
                    amount: amt,
                    isUnallocated: true
                });
            } else if (distributorPools[distroName]) {
                distributorPools[distroName].allocatedAmount += amt;
                distributorPools[distroName].totalDistributorApplied += amt;
                distributorPools[distroName].transactions.push({
                    id: rec.id || `gl_alloc_${idx}_${subIdx}`,
                    date: rawDate,
                    month: recMonth,
                    site: recSite,
                    distributor: distroName,
                    mappedBrand: stdBrand,
                    memo: rec.memo || rec['Memo/Description'] || rec.doc || '',
                    doc: rec.doc || rec.Doc || rec.invoice_ref || '',
                    amount: amt,
                    isUnallocated: false
                });
            }

            const brandEntry = ensureBrand(stdBrand);
            brandEntry.applied += amt;
            if (recMonth && brandEntry.monthlyBreakdown[recMonth]) {
                brandEntry.monthlyBreakdown[recMonth].applied += amt;
            }
            brandEntry.appliedEvents.push({
                id: rec.id || `gl_${idx}_${subIdx}`,
                date: rawDate,
                month: recMonth,
                site: recSite,
                distributor: distroName,
                memo: rec.memo || rec['Memo/Description'] || rec.invoice_ref || 'GL Credit',
                doc: rec.doc || rec.Doc || rec.invoice_ref || '-',
                amount: amt
            });
        });
    });

    // 3. Finalize Brand Summaries, Promo Schedules, and Distributor Pool Attribution
    const queryLower = String(searchQuery || '').trim().toLowerCase();
    const brandsList = [];

    let totalGenerated = 0;
    let totalApplied = 0;
    let totalUnallocatedPool = 0;

    Object.values(brandMap).forEach(b => {
        if (b.generated === 0 && b.applied === 0) return;

        const parentPool = distributorPools[b.distributor];
        if (parentPool && !b.brand.includes('Unallocated Pool')) {
            b.unallocatedPoolAvailable = parentPool.unallocatedAmount;
        } else {
            b.unallocatedPoolAvailable = 0;
        }

        b.remaining = b.generated - b.applied;

        calendarMonths.forEach(m => {
            if (b.monthlyBreakdown[m]) {
                b.monthlyBreakdown[m].remaining = b.monthlyBreakdown[m].generated - b.monthlyBreakdown[m].applied;
            }
        });

        const promosList = Object.values(b.promosMap).map(p => {
            const monthSchedules = [];
            calendarMonths.forEach(m => {
                if (p.daysByMonth[m] && p.daysByMonth[m].size > 0) {
                    const sortedDays = Array.from(p.daysByMonth[m]).sort((a, bDay) => parseInt(a, 10) - parseInt(bDay, 10));
                    monthSchedules.push(`${m.slice(0, 3)}: ${sortedDays.join(', ')}`);
                }
            });
            const sortedAllDays = Array.from(p.allDaysSet).sort((a, bDay) => parseInt(a, 10) - parseInt(bDay, 10));
            const datesSummary = targetMonth !== 'All'
                ? (sortedAllDays.length > 0 ? `${targetMonth.slice(0, 3)} ${sortedAllDays.join(', ')}` : 'N/A')
                : (monthSchedules.length > 0 ? monthSchedules.join(' | ') : 'N/A');

            return {
                promoTitle: p.promoTitle,
                generated: p.generated,
                itemCount: p.itemCount,
                unitsSold: p.unitsSold,
                activeDaysCount: p.datesSet.size || p.allDaysSet.size,
                datesRanString: datesSummary,
                lineItems: p.lineItems.sort((a, bItem) => String(a.date).localeCompare(String(bItem.date)))
            };
        }).sort((a, bPromo) => bPromo.generated - a.generated);

        b.promosList = promosList;
        b.promoCount = promosList.length;
        b.activeDaysCount = b.activeDaysSet.size;
        b.status = b.remaining <= 0 && b.generated > 0
            ? 'Resolved'
            : (b.applied > 0 && b.remaining > 0 ? 'Partial Applied' : (b.remaining < 0 ? 'Credit Pool / Overapplied' : 'Outstanding'));

        if (queryLower) {
            const matchesBrand = b.brand.toLowerCase().includes(queryLower);
            const matchesDistro = b.distributor.toLowerCase().includes(queryLower);
            const matchesPromo = promosList.some(p => p.promoTitle.toLowerCase().includes(queryLower));
            if (!matchesBrand && !matchesDistro && !matchesPromo) return;
        }

        totalGenerated += b.generated;
        totalApplied += b.applied;
        if (b.brand.includes('Unallocated Pool')) {
            totalUnallocatedPool += b.applied;
        }

        brandsList.push(b);
    });

    brandsList.sort((a, b) => {
        if (a.brand.includes('Unallocated Pool') && !b.brand.includes('Unallocated Pool')) return -1;
        if (!a.brand.includes('Unallocated Pool') && b.brand.includes('Unallocated Pool')) return 1;
        return b.generated - a.generated || b.applied - a.applied;
    });

    return {
        brandsList,
        distributorPools: Object.values(distributorPools),
        totals: {
            generated: totalGenerated,
            applied: totalApplied,
            remaining: totalGenerated - totalApplied,
            unallocatedPool: totalUnallocatedPool,
            brandCount: brandsList.length
        }
    };
};

export const exportSundialAuditWorkbookXLSX = (
    XLSXLib,
    auditData,
    {
        targetSite = 'Red Bluff',
        targetMonth = 'All',
        includeLineItems = true,
        respectCurrentExpansion = false,
        expandedBrands = {},
        expandedPromos = {}
    } = {}
) => {
    if (!XLSXLib) throw new Error("XLSX library not available.");

    const wb = XLSXLib.utils.book_new();
    const wsData = [];
    const rowOutlineMeta = [];
    const rowStyleMeta = [];

    const pushRow = (rowArr, outline = null, styleType = null) => {
        const rIdx = wsData.length;
        wsData.push(rowArr);
        if (outline) rowOutlineMeta[rIdx] = outline;
        if (styleType) rowStyleMeta[rIdx] = styleType;
        return rIdx;
    };

    const periodLabel = targetMonth === 'All' ? 'Full Year YTD 2026' : `${targetMonth} 2026`;

    pushRow([
        'Row Level (Filter Here)',
        'Brand / Section',
        'Quick Financial Summary (Gen | Coll | Left)',
        'Promo Types & Dates Promos Ran',
        'Distributor (GL Payer)',
        'Active Days / Units',
        'Generated (POS $)',
        'Collected / Applied (GL $)',
        'Left on Table (Remaining $)',
        'Attribution / Status / Item Detail'
    ], null, 'HEADER');

    auditData.brandsList.forEach(brandObj => {
        const poolNote = brandObj.unallocatedPoolAvailable > 0
            ? `${brandObj.status} (Note: $${brandObj.unallocatedPoolAvailable.toFixed(2)} in ${brandObj.distributor} Unallocated GL Pool)`
            : brandObj.status;

        const quickBadgeStr = `Gen: $${brandObj.generated.toFixed(2)} | Coll: $${brandObj.applied.toFixed(2)} | Left: $${brandObj.remaining.toFixed(2)}`;
        const inlinePromoDatesSummary = (brandObj.promosList && brandObj.promosList.length > 0)
            ? brandObj.promosList.map(p => `${p.promoTitle} [${p.datesRanString}] ($${p.generated.toFixed(2)})`).join('  ||  ')
            : `Distributor GL Pool / Credit Application (${brandObj.appliedEvents.length} GL entries)`;

        const isBrandOpen = respectCurrentExpansion ? !!expandedBrands[brandObj.brand] : false;

        pushRow([
            '1 - BRAND SUMMARY',
            `${brandObj.brand} (${brandObj.promoCount} Promos • ${brandObj.itemCount} Items)`,
            quickBadgeStr,
            inlinePromoDatesSummary,
            brandObj.distributor,
            `${brandObj.activeDaysCount} Active Days (${brandObj.itemCount} Items)`,
            Number(brandObj.generated.toFixed(2)),
            Number(brandObj.applied.toFixed(2)),
            Number(brandObj.remaining.toFixed(2)),
            poolNote
        ], null, brandObj.brand.includes('Unallocated Pool') ? 'POOL_SUMMARY' : 'BRAND_SUMMARY');

        brandObj.promosList.forEach(promo => {
            const promoKey = `${brandObj.brand}:::${promo.promoTitle}`;
            const isPromoOpen = respectCurrentExpansion ? (isBrandOpen && !!expandedPromos[promoKey]) : false;

            pushRow([
                '2 - PROMO SCHEDULE',
                `   ↳ Promo: ${promo.promoTitle}`,
                `Promo Gen: $${promo.generated.toFixed(2)} (${promo.unitsSold} units)`,
                `Dates Ran (${promo.activeDaysCount}d): ${promo.datesRanString}`,
                brandObj.distributor,
                `${promo.activeDaysCount} Days (${promo.unitsSold} Units / ${promo.itemCount} Items)`,
                Number(promo.generated.toFixed(2)),
                0,
                Number(promo.generated.toFixed(2)),
                'Promo Type & Run Dates Summary'
            ], { hidden: !isBrandOpen, level: 1 }, 'PROMO_ROW');

            if (includeLineItems) {
                promo.lineItems.forEach(item => {
                    pushRow([
                        '3 - POS LINE ITEM',
                        `       • ${item.productName}`,
                        `Item Credit: $${item.amount.toFixed(2)}`,
                        `Date Closed: ${item.date}`,
                        item.site || targetSite,
                        `${item.unitsSold} Units`,
                        Number(item.amount.toFixed(2)),
                        0,
                        Number(item.amount.toFixed(2)),
                        `${brandObj.brand} — ${promo.promoTitle}`
                    ], { hidden: !isPromoOpen, level: 2 }, 'ITEM_ROW');
                });
            }
        });

        brandObj.appliedEvents.forEach(gl => {
            pushRow([
                '2 - GL APPLIED CREDIT',
                `   ✓ GL Credit Collected: ${gl.memo}`,
                `Collected: $${gl.amount.toFixed(2)}`,
                `Posted: ${gl.date || gl.month} | Doc: ${gl.doc}`,
                gl.distributor,
                `Doc: ${gl.doc}`,
                0,
                Number(gl.amount.toFixed(2)),
                Number((-gl.amount).toFixed(2)),
                'Applied via Distributor GL'
            ], { hidden: !isBrandOpen, level: 1 }, 'GL_ROW');
        });
    });

    pushRow([
        'GRAND TOTAL',
        `All Brands (${auditData.totals.brandCount})`,
        `Gen: $${auditData.totals.generated.toFixed(2)} | Coll: $${auditData.totals.applied.toFixed(2)} | Left: $${auditData.totals.remaining.toFixed(2)}`,
        periodLabel,
        targetSite,
        '-',
        Number(auditData.totals.generated.toFixed(2)),
        Number(auditData.totals.applied.toFixed(2)),
        Number(auditData.totals.remaining.toFixed(2)),
        auditData.totals.unallocatedPool > 0 ? `Includes $${auditData.totals.unallocatedPool.toFixed(2)} Unallocated Distributor Pool` : 'Complete'
    ], null, 'GRAND_TOTAL');

    const ws = XLSXLib.utils.aoa_to_sheet(wsData);

    for (let r = 0; r < wsData.length; r++) {
        const rowType = rowStyleMeta[r];
        for (let c = 0; c < 10; c++) {
            const addr = XLSXLib.utils.encode_cell({ c, r });
            if (!ws[addr]) continue;
            if (!ws[addr].s) ws[addr].s = {};

            if (r > 0 && (c === 6 || c === 7 || c === 8) && typeof ws[addr].v === 'number') {
                ws[addr].z = '"$"#,##0.00';
            }

            if (rowType === 'HEADER') {
                ws[addr].s = {
                    font: { bold: true, color: { rgb: c === 6 ? '34D399' : (c === 7 ? 'FBBF24' : (c === 8 ? 'F87171' : 'FFFFFF')) } },
                    fill: { fgColor: { rgb: '111827' } }
                };
            } else if (rowType === 'BRAND_SUMMARY' || rowType === 'POOL_SUMMARY') {
                ws[addr].s.font = { bold: true, color: { rgb: c === 6 ? '047857' : (c === 7 ? 'B45309' : (c === 8 ? 'B91C1C' : '111827')) } };
                if (c === 6) ws[addr].s.fill = { fgColor: { rgb: 'D1FAE5' } };
                else if (c === 7) ws[addr].s.fill = { fgColor: { rgb: 'FEF3C7' } };
                else if (c === 8) ws[addr].s.fill = { fgColor: { rgb: 'FEE2E2' } };
                else if (rowType === 'POOL_SUMMARY') ws[addr].s.fill = { fgColor: { rgb: 'FFFBEB' } };
            } else if (rowType === 'PROMO_ROW') {
                ws[addr].s.font = { bold: c === 1 || c === 6, color: { rgb: c === 6 ? '047857' : '374151' } };
                ws[addr].s.fill = { fgColor: { rgb: 'F9FAFB' } };
            } else if (rowType === 'GL_ROW') {
                ws[addr].s.font = { bold: c === 1 || c === 7, color: { rgb: '92400E' } };
                ws[addr].s.fill = { fgColor: { rgb: 'FFFBEB' } };
            } else if (rowType === 'GRAND_TOTAL') {
                ws[addr].s.font = { bold: true, color: { rgb: c === 6 ? '34D399' : (c === 7 ? 'FBBF24' : (c === 8 ? 'F87171' : 'FFFFFF')) } };
                ws[addr].s.fill = { fgColor: { rgb: '111827' } };
                ws[addr].s.border = { top: { style: 'medium', color: { rgb: '000000' } } };
            }
        }
    }

    ws['!autofilter'] = { ref: `A1:J${wsData.length}` };
    ws['!outline'] = { above: true };

    ws['!rows'] = [];
    rowOutlineMeta.forEach((meta, idx) => {
        if (meta) ws['!rows'][idx] = meta;
    });

    ws['!cols'] = [
        { wch: 24 },
        { wch: 34 },
        { wch: 44 },
        { wch: 58 },
        { wch: 26 },
        { wch: 24 },
        { wch: 20 },
        { wch: 24 },
        { wch: 24 },
        { wch: 45 }
    ];

    XLSXLib.utils.book_append_sheet(wb, ws, 'Sundial Audit Report');

    const distRows = [
        ['Distributor Name', 'Pool Label', 'Child Brands Generated ($)', 'Allocated to Specific Brands ($)', 'Unallocated Distributor Pool ($)', 'Total Distributor GL Applied ($)', 'Net Distributor Balance ($)', 'Associated Brands']
    ];
    auditData.distributorPools.forEach(pool => {
        const netDist = pool.childBrandsGenerated - pool.totalDistributorApplied;
        distRows.push([
            pool.distributorName,
            pool.poolLabel,
            Number(pool.childBrandsGenerated.toFixed(2)),
            Number(pool.allocatedAmount.toFixed(2)),
            Number(pool.unallocatedAmount.toFixed(2)),
            Number(pool.totalDistributorApplied.toFixed(2)),
            Number(netDist.toFixed(2)),
            pool.childBrandsList.join(', ')
        ]);
    });
    const wsDist = XLSXLib.utils.aoa_to_sheet(distRows);
    wsDist['!cols'] = [
        { wch: 28 }, { wch: 34 }, { wch: 24 }, { wch: 26 }, { wch: 28 }, { wch: 26 }, { wch: 24 }, { wch: 60 }
    ];
    XLSXLib.utils.book_append_sheet(wb, wsDist, 'Distributor GL Crosswalk');

    const safeSite = String(targetSite || 'Store').replace(/\s+/g, '_');
    const safeMonth = String(targetMonth || 'All').replace(/\s+/g, '_');
    const filename = `Sundial_Audit_Report_${safeSite}_${safeMonth}_2026.xlsx`;
    XLSXLib.writeFile(wb, filename);
};

export const generateSundialAuditCSV = (auditData, { targetSite = 'Red Bluff', targetMonth = 'All', includeLineItems = false } = {}) => {
    const csvRows = [];
    const periodLabel = targetMonth === 'All' ? 'Full Year YTD 2026' : `${targetMonth} 2026`;

    csvRows.push([
        'Row_Level',
        'Location',
        'Period',
        'Brand',
        'Distributor_GL_Payer',
        'Promo_Type_Or_GL_Memo',
        'Dates_Promo_Ran',
        'Active_Days_Or_Units',
        'Credits_Generated',
        'Credits_Applied',
        'Remaining_Balance',
        'Status_Or_Item_Detail'
    ].join(','));

    auditData.brandsList.forEach(brandObj => {
        const poolNote = brandObj.unallocatedPoolAvailable > 0
            ? `${brandObj.status} | $${brandObj.unallocatedPoolAvailable.toFixed(2)} in ${brandObj.distributor} Unallocated Pool`
            : brandObj.status;

        csvRows.push([
            csvEscape('1 - BRAND SUMMARY'),
            csvEscape(targetSite),
            csvEscape(periodLabel),
            csvEscape(brandObj.brand),
            csvEscape(brandObj.distributor),
            csvEscape(`${brandObj.promoCount} Promo Types (${brandObj.itemCount} Items)`),
            csvEscape(`${brandObj.activeDaysCount} Active Days`),
            brandObj.itemCount,
            brandObj.generated.toFixed(2),
            brandObj.applied.toFixed(2),
            brandObj.remaining.toFixed(2),
            csvEscape(poolNote)
        ].join(','));

        brandObj.promosList.forEach(promo => {
            csvRows.push([
                csvEscape('2 - PROMO SCHEDULE'),
                csvEscape(targetSite),
                csvEscape(periodLabel),
                csvEscape(brandObj.brand),
                csvEscape(brandObj.distributor),
                csvEscape(promo.promoTitle),
                `="${promo.datesRanString.replace(/"/g, '""')}"`,
                csvEscape(`${promo.activeDaysCount} Days (${promo.unitsSold} Units)`),
                promo.generated.toFixed(2),
                '0.00',
                promo.generated.toFixed(2),
                csvEscape('Promo Schedule Summary')
            ].join(','));

            if (includeLineItems) {
                promo.lineItems.forEach(item => {
                    csvRows.push([
                        csvEscape('3 - POS LINE ITEM'),
                        csvEscape(item.site || targetSite),
                        csvEscape(item.month || periodLabel),
                        csvEscape(brandObj.brand),
                        csvEscape(brandObj.distributor),
                        csvEscape(promo.promoTitle),
                        csvEscape(item.date),
                        item.unitsSold,
                        item.amount.toFixed(2),
                        '0.00',
                        item.amount.toFixed(2),
                        csvEscape(item.productName)
                    ].join(','));
                });
            }
        });

        brandObj.appliedEvents.forEach(gl => {
            csvRows.push([
                csvEscape('2 - GL APPLIED CREDIT'),
                csvEscape(gl.site || targetSite),
                csvEscape(gl.month || periodLabel),
                csvEscape(brandObj.brand),
                csvEscape(gl.distributor),
                csvEscape(`GL Credit: ${gl.memo}`),
                csvEscape(gl.date || gl.month),
                csvEscape(`Doc: ${gl.doc}`),
                '0.00',
                gl.amount.toFixed(2),
                (-gl.amount).toFixed(2),
                csvEscape('Applied via Distributor GL')
            ].join(','));
        });
    });

    csvRows.push([
        csvEscape('GRAND TOTAL'),
        csvEscape(targetSite),
        csvEscape(periodLabel),
        csvEscape(`All Brands (${auditData.totals.brandCount})`),
        csvEscape('-'),
        csvEscape('-'),
        csvEscape('-'),
        csvEscape('-'),
        auditData.totals.generated.toFixed(2),
        auditData.totals.applied.toFixed(2),
        auditData.totals.remaining.toFixed(2),
        csvEscape('Consolidated Audit Total')
    ].join(','));

    return csvRows.join('\r\n');
};






