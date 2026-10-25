import { seedReport, writeReport } from "../lib/refresh.js";

const report = seedReport();
writeReport(report);
console.log("seeded reports/latest.json");
