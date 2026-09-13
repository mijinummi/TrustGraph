import {
  escapeCsvField,
  generateReputationCsv,
  generateMonthlyCsvFilename,
} from "./csvExport";
import { ReputationRanking } from "@trustgraph/types";

describe("CSV Export Utilities (Issue #5)", () => {
  describe("escapeCsvField", () => {
    test("returns empty string for null and undefined", () => {
      expect(escapeCsvField(null)).toBe("");
      expect(escapeCsvField(undefined)).toBe("");
    });

    test("leaves plain alphanumeric strings unchanged", () => {
      expect(escapeCsvField("alice")).toBe("alice");
      expect(escapeCsvField("12345")).toBe("12345");
    });

    test("wraps strings containing commas in quotes", () => {
      expect(escapeCsvField("Vance, Alice")).toBe('"Vance, Alice"');
    });

    test("escapes double quotes by doubling them per RFC 4180", () => {
      expect(escapeCsvField('The "Core" Contributor')).toBe(
        '"The ""Core"" Contributor"'
      );
    });

    test("wraps strings with newlines in double quotes", () => {
      expect(escapeCsvField("Line 1\nLine 2")).toBe('"Line 1\nLine 2"');
    });
  });

  describe("generateReputationCsv", () => {
    const mockRankings: ReputationRanking[] = [
      {
        rank: 2,
        contributorId: "c-2",
        contributorName: "Bob, The Builder",
        walletAddress: "0x222",
        githubHandle: "bob-dev",
        discordHandle: "bob#0001",
        trustScore: 88.5,
        prsMerged: 6,
        governanceVotes: 4,
        dripsWeightPercentage: 25.0,
        evaluationPeriod: "2026-09",
      },
      {
        rank: 1,
        contributorId: "c-1",
        contributorName: "Alice Vance",
        walletAddress: "0x111",
        githubHandle: "alice-zk",
        discordHandle: "alice#9999",
        trustScore: 95.0,
        prsMerged: 10,
        governanceVotes: 8,
        dripsWeightPercentage: 40.0,
        evaluationPeriod: "2026-09",
      },
    ];

    test("sorts rankings ascending by rank", () => {
      const csv = generateReputationCsv(mockRankings);
      const lines = csv.split("\r\n");

      // Line 0: Header
      // Line 1: Rank 1 (Alice)
      // Line 2: Rank 2 (Bob)
      expect(lines[1]).toContain("Alice Vance");
      expect(lines[2]).toContain('"Bob, The Builder"');
    });

    test("includes standard headers by default", () => {
      const csv = generateReputationCsv(mockRankings);
      const headerLine = csv.split("\r\n")[0];

      expect(headerLine).toContain("Rank");
      expect(headerLine).toContain("Contributor Name");
      expect(headerLine).toContain("Wallet Address");
      expect(headerLine).toContain("GitHub Handle");
      expect(headerLine).toContain("TrustScore (0-100)");
      expect(headerLine).toContain("PRs Merged");
      expect(headerLine).toContain("Governance Votes");
      expect(headerLine).toContain("Drips Allocation (%)");
      expect(headerLine).toContain("Evaluation Period");
    });

    test("omits wallet addresses when includeWalletAddresses is false", () => {
      const csv = generateReputationCsv(mockRankings, {
        includeWalletAddresses: false,
      });
      const lines = csv.split("\r\n");

      expect(lines[0]).not.toContain("Wallet Address");
      expect(lines[1]).not.toContain("0x111");
    });

    test("omits detailed breakdown when includeDetailedBreakdown is false", () => {
      const csv = generateReputationCsv(mockRankings, {
        includeDetailedBreakdown: false,
      });
      const lines = csv.split("\r\n");

      expect(lines[0]).not.toContain("PRs Merged");
      expect(lines[0]).not.toContain("Governance Votes");
    });

    test("handles empty rankings array cleanly", () => {
      const csv = generateReputationCsv([]);
      const lines = csv.split("\r\n");

      expect(lines.length).toBe(1);
      expect(lines[0]).toContain("Rank");
    });
  });

  describe("generateMonthlyCsvFilename", () => {
    test("generates clean sanitized filenames", () => {
      const filename = generateMonthlyCsvFilename(
        "TrustGraph / DAO Core!",
        "2026-09"
      );
      expect(filename).toBe("trustgraph_reputation_trustgraph_dao_core_2026-09.csv");
    });

    test("defaults gracefully", () => {
      const filename = generateMonthlyCsvFilename();
      expect(filename).toMatch(/^trustgraph_reputation_dao_\d{4}-\d{2}\.csv$/);
    });
  });
});
