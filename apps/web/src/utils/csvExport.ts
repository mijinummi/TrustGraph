import { ReputationRanking, CsvExportOptions } from "@trustgraph/types";

/**
 * Escapes CSV field value per RFC 4180.
 * Wraps fields in double quotes if they contain commas, quotes, or newlines.
 * Escapes double quotes by doubling them ("").
 */
export function escapeCsvField(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue = String(value);

  // If value contains comma, double quote, carriage return, or newline, escape and quote it
  if (/[",\r\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Generates an RFC-4180 compliant CSV string representing reputation rankings.
 */
export function generateReputationCsv(
  rankings: ReputationRanking[],
  options: CsvExportOptions = {}
): string {
  const includeAddresses = options.includeWalletAddresses !== false;
  const includeBreakdown = options.includeDetailedBreakdown !== false;

  const headers: string[] = ["Rank", "Contributor Name"];

  if (includeAddresses) {
    headers.push("Wallet Address");
  }

  headers.push("GitHub Handle");
  headers.push("Discord Handle");
  headers.push("TrustScore (0-100)");

  if (includeBreakdown) {
    headers.push("PRs Merged");
    headers.push("Governance Votes");
  }

  headers.push("Drips Allocation (%)");
  headers.push("Evaluation Period");

  const rows: string[][] = [];

  // Sort rankings by rank ascending
  const sortedRankings = [...rankings].sort((a, b) => a.rank - b.rank);

  for (const item of sortedRankings) {
    const row: string[] = [
      escapeCsvField(item.rank),
      escapeCsvField(item.contributorName),
    ];

    if (includeAddresses) {
      row.push(escapeCsvField(item.walletAddress));
    }

    row.push(escapeCsvField(item.githubHandle));
    row.push(escapeCsvField(item.discordHandle || "N/A"));
    row.push(escapeCsvField(item.trustScore.toFixed(2)));

    if (includeBreakdown) {
      row.push(escapeCsvField(item.prsMerged));
      row.push(escapeCsvField(item.governanceVotes));
    }

    row.push(escapeCsvField(`${item.dripsWeightPercentage.toFixed(2)}%`));
    row.push(escapeCsvField(item.evaluationPeriod));

    rows.push(row);
  }

  const headerLine = headers.map(escapeCsvField).join(",");
  const bodyLines = rows.map((r) => r.join(","));

  return [headerLine, ...bodyLines].join("\r\n");
}

/**
 * Generates standardized filename for monthly reputation exports.
 * Example: trustgraph_reputation_2026-09.csv or trustgraph_reputation_steward-dao_2026-09.csv
 */
export function generateMonthlyCsvFilename(
  daoName: string = "dao",
  period: string = new Date().toISOString().slice(0, 7)
): string {
  const sanitizedDao = daoName
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");

  return `trustgraph_reputation_${sanitizedDao}_${period}.csv`;
}

/**
 * Triggers client-side browser download of the CSV data.
 */
export function triggerCsvDownload(csvContent: string, filename: string): void {
  if (typeof window === "undefined" || !window.document) {
    return;
  }

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.setAttribute("download", filename);
  anchor.style.visibility = "hidden";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
