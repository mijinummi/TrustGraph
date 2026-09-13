import React, { useState, useMemo } from "react";
import { ReputationRanking, MonthlyReputationData } from "@trustgraph/types";
import {
  generateReputationCsv,
  generateMonthlyCsvFilename,
  triggerCsvDownload,
} from "../utils/csvExport";

export interface AdminDashboardProps {
  initialData?: MonthlyReputationData;
  onExportSuccess?: (filename: string, count: number) => void;
}

// Sample fallback mock data for testing and demonstration
export const DEFAULT_MOCK_DATA: MonthlyReputationData = {
  daoId: "dao-drips-01",
  daoName: "TrustGraph Steward DAO",
  period: "2026-09",
  generatedAt: "2026-09-13T12:00:00Z",
  totalContributors: 5,
  averageTrustScore: 84.6,
  rankings: [
    {
      rank: 1,
      contributorId: "c-101",
      contributorName: "Alice Vance",
      walletAddress: "0x71C...4f98",
      githubHandle: "alice-builder",
      discordHandle: "alice#1234",
      trustScore: 98.4,
      prsMerged: 12,
      governanceVotes: 6,
      dripsWeightPercentage: 35.2,
      evaluationPeriod: "2026-09",
    },
    {
      rank: 2,
      contributorId: "c-102",
      contributorName: "Bob Stellar",
      walletAddress: "0x82A...1102",
      githubHandle: "bob-core",
      discordHandle: "bob_dev",
      trustScore: 91.2,
      prsMerged: 8,
      governanceVotes: 5,
      dripsWeightPercentage: 27.5,
      evaluationPeriod: "2026-09",
    },
    {
      rank: 3,
      contributorId: "c-103",
      contributorName: "Carol Crypto",
      walletAddress: "0x33F...99aa",
      githubHandle: "carol-research",
      discordHandle: "carol_c",
      trustScore: 86.0,
      prsMerged: 5,
      governanceVotes: 8,
      dripsWeightPercentage: 18.3,
      evaluationPeriod: "2026-09",
    },
    {
      rank: 4,
      contributorId: "c-104",
      contributorName: "David Oracle",
      walletAddress: "0x44D...55bb",
      githubHandle: "david-integrations",
      discordHandle: "david_o",
      trustScore: 78.5,
      prsMerged: 4,
      governanceVotes: 3,
      dripsWeightPercentage: 11.0,
      evaluationPeriod: "2026-09",
    },
    {
      rank: 5,
      contributorId: "c-105",
      contributorName: "Elena Node",
      walletAddress: "0x55E...77cc",
      githubHandle: "elena-infra",
      trustScore: 68.9,
      prsMerged: 2,
      governanceVotes: 4,
      dripsWeightPercentage: 8.0,
      evaluationPeriod: "2026-09",
    },
  ],
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  initialData = DEFAULT_MOCK_DATA,
  onExportSuccess,
}) => {
  const [data] = useState<MonthlyReputationData>(initialData);
  const [selectedPeriod, setSelectedPeriod] = useState<string>(initialData.period);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [includeAddresses, setIncludeAddresses] = useState<boolean>(true);
  const [includeBreakdown, setIncludeBreakdown] = useState<boolean>(true);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  // Filter rankings according to selected period
  const filteredRankings = useMemo(() => {
    return data.rankings.filter((r: ReputationRanking) => r.evaluationPeriod === selectedPeriod);
  }, [data.rankings, selectedPeriod]);

  // Aggregate metrics
  const totalPrs = useMemo(
    () => filteredRankings.reduce((sum: number, r: ReputationRanking) => sum + r.prsMerged, 0),
    [filteredRankings]
  );
  const totalVotes = useMemo(
    () => filteredRankings.reduce((sum: number, r: ReputationRanking) => sum + r.governanceVotes, 0),
    [filteredRankings]
  );
  const avgScore = useMemo(() => {
    if (filteredRankings.length === 0) return 0;
    const sum = filteredRankings.reduce((acc: number, r: ReputationRanking) => acc + r.trustScore, 0);
    return sum / filteredRankings.length;
  }, [filteredRankings]);

  const handleExportCsv = () => {
    setIsExporting(true);
    setExportMessage(null);

    try {
      const csv = generateReputationCsv(filteredRankings, {
        includeWalletAddresses: includeAddresses,
        includeDetailedBreakdown: includeBreakdown,
        daoName: data.daoName,
        period: selectedPeriod,
      });

      const filename = generateMonthlyCsvFilename(data.daoName, selectedPeriod);
      triggerCsvDownload(csv, filename);

      const msg = `Successfully exported ${filteredRankings.length} rankings to ${filename}`;
      setExportMessage(msg);
      if (onExportSuccess) {
        onExportSuccess(filename, filteredRankings.length);
      }
    } catch (error) {
      setExportMessage(`Export failed: ${(error as Error).message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        padding: "24px",
        maxWidth: "1200px",
        margin: "0 auto",
        color: "#111827",
      }}
      data-testid="admin-dashboard-container"
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #e5e7eb",
          paddingBottom: "16px",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "700", margin: "0 0 4px 0" }}>
            {data.daoName} — Admin Dashboard
          </h1>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
            Monthly Contributor Reputation Scores & Drips Stream Allocations
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div>
            <label
              htmlFor="period-select"
              style={{ fontSize: "12px", fontWeight: "600", color: "#4b5563", marginRight: "6px" }}
            >
              Period:
            </label>
            <select
              id="period-select"
              data-testid="period-select"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              style={{
                padding: "8px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                backgroundColor: "#fff",
                fontWeight: "500",
              }}
            >
              <option value="2026-09">September 2026 (Current)</option>
              <option value="2026-08">August 2026</option>
              <option value="2026-07">July 2026</option>
            </select>
          </div>

          <button
            type="button"
            data-testid="export-csv-button"
            onClick={handleExportCsv}
            disabled={isExporting || filteredRankings.length === 0}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              padding: "9px 16px",
              borderRadius: "6px",
              fontWeight: "600",
              fontSize: "14px",
              border: "none",
              cursor: isExporting || filteredRankings.length === 0 ? "not-allowed" : "pointer",
              opacity: isExporting || filteredRankings.length === 0 ? 0.6 : 1,
              transition: "background-color 0.15s ease-in-out",
            }}
          >
            <span>📥</span>
            <span>{isExporting ? "Generating CSV..." : "Export to CSV"}</span>
          </button>
        </div>
      </header>

      {/* Export Options & Message Notification */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "#4b5563" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              data-testid="include-addresses-checkbox"
              checked={includeAddresses}
              onChange={(e) => setIncludeAddresses(e.target.checked)}
            />
            Include Wallet Addresses
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}>
            <input
              type="checkbox"
              data-testid="include-breakdown-checkbox"
              checked={includeBreakdown}
              onChange={(e) => setIncludeBreakdown(e.target.checked)}
            />
            Include Detailed Breakdown (PRs/Votes)
          </label>
        </div>

        {exportMessage && (
          <div
            data-testid="export-status-message"
            style={{
              padding: "6px 12px",
              backgroundColor: "#ecfdf5",
              color: "#065f46",
              borderRadius: "4px",
              fontSize: "13px",
              fontWeight: "500",
              border: "1px solid #a7f3d0",
            }}
          >
            {exportMessage}
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <div
          style={{
            backgroundColor: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase" }}>
            Ranked Contributors
          </span>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#111827", marginTop: "4px" }}>
            {filteredRankings.length}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase" }}>
            Average TrustScore
          </span>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#2563eb", marginTop: "4px" }}>
            {avgScore.toFixed(1)}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase" }}>
            Total PRs Merged
          </span>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#059669", marginTop: "4px" }}>
            {totalPrs}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: "600", textTransform: "uppercase" }}>
            Governance Votes
          </span>
          <div style={{ fontSize: "28px", fontWeight: "700", color: "#7c3aed", marginTop: "4px" }}>
            {totalVotes}
          </div>
        </div>
      </section>

      {/* Rankings Table */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          overflow: "hidden",
          backgroundColor: "#ffffff",
        }}
      >
        <table
          data-testid="rankings-table"
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f3f4f6", borderBottom: "1px solid #e5e7eb" }}>
              <th style={{ padding: "12px 16px", fontWeight: "600", width: "60px" }}>Rank</th>
              <th style={{ padding: "12px 16px", fontWeight: "600" }}>Contributor</th>
              <th style={{ padding: "12px 16px", fontWeight: "600" }}>Handles</th>
              <th style={{ padding: "12px 16px", fontWeight: "600" }}>TrustScore</th>
              <th style={{ padding: "12px 16px", fontWeight: "600" }}>PRs / Votes</th>
              <th style={{ padding: "12px 16px", fontWeight: "600" }}>Drips Weight</th>
            </tr>
          </thead>
          <tbody>
            {filteredRankings.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "32px", textAlign: "center", color: "#6b7280" }}>
                  No contributor rankings recorded for {selectedPeriod}.
                </td>
              </tr>
            ) : (
              filteredRankings.map((item: ReputationRanking) => (
                <tr
                  key={item.contributorId}
                  data-testid={`contributor-row-${item.rank}`}
                  style={{
                    borderBottom: "1px solid #f3f4f6",
                    backgroundColor: item.rank <= 3 ? "#faf5ff" : "transparent",
                  }}
                >
                  <td style={{ padding: "12px 16px", fontWeight: "700" }}>
                    {item.rank === 1 ? "🥇 1" : item.rank === 2 ? "🥈 2" : item.rank === 3 ? "🥉 3" : `#${item.rank}`}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ fontWeight: "600", color: "#111827" }}>{item.contributorName}</div>
                    <div style={{ fontSize: "12px", color: "#6b7280", fontFamily: "monospace" }}>
                      {item.walletAddress}
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ color: "#2563eb" }}>@{item.githubHandle}</div>
                    {item.discordHandle && (
                      <div style={{ fontSize: "12px", color: "#4b5563" }}>Discord: {item.discordHandle}</div>
                    )}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontWeight: "700", color: "#111827" }}>{item.trustScore.toFixed(1)}</span>
                      <div
                        style={{
                          width: "60px",
                          height: "6px",
                          backgroundColor: "#e5e7eb",
                          borderRadius: "3px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(item.trustScore, 100)}%`,
                            height: "100%",
                            backgroundColor: item.trustScore >= 90 ? "#10b981" : item.trustScore >= 75 ? "#3b82f6" : "#f59e0b",
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ color: "#059669", fontWeight: "600" }}>{item.prsMerged} PRs</span>
                    <span style={{ color: "#9ca3af", margin: "0 6px" }}>•</span>
                    <span style={{ color: "#7c3aed", fontWeight: "600" }}>{item.governanceVotes} Votes</span>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "2px 8px",
                        backgroundColor: "#dbeafe",
                        color: "#1e40af",
                        borderRadius: "12px",
                        fontWeight: "600",
                        fontSize: "12px",
                      }}
                    >
                      {item.dripsWeightPercentage.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
