'use strict';

// Settings dropdown "Flow timer with percentage break": Never, 5%, 7%, 10%, 15%, 20%, 25%, 30%.
// Rest is work * that ratio. The old home helper stripped every "0" in toFixed(2), so 10 min
// (50 work at 20%) became 1. Only trailing zeros after the decimal are dropped.
const BREAK_PERCENTAGES = [0, 0.05, 0.07, 0.1, 0.15, 0.2, 0.25, 0.3];

function getBreakPercentage(mode) {
    const index = Number(mode);
    if (!Number.isInteger(index) || index < 0 || index >= BREAK_PERCENTAGES.length) return 0;
    return BREAK_PERCENTAGES[index];
}

function tidyRestMinutes(number) {
    if (!Number.isFinite(number)) return number;
    return Number(number.toFixed(2));
}

function restMinutesFromWork(work, mode, fallbackRest) {
    const pct = getBreakPercentage(mode);
    if (pct === 0) return fallbackRest;
    const minutes = Number(work) * pct;
    if (!Number.isFinite(minutes)) return fallbackRest;
    return tidyRestMinutes(minutes);
}

module.exports = {
    BREAK_PERCENTAGES,
    getBreakPercentage,
    tidyRestMinutes,
    restMinutesFromWork
};
