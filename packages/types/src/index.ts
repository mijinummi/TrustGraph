/**
 * TrustGraph Shared Types
 * Central type definitions for contributor profiles, reputation metrics, and CSV exports.
 */

export interface ContributorPlatformMetrics {
  githubPrsMerged: number;
  githubReviews: number;
  snapshotVotes: number;
  discordMessages: number;
  discoursePosts?: number;
}

export interface ContributorProfile {
  id: string;
  address: string;
  name: string;
  githubHandle?: string;
  discordHandle?: string;
  discourseHandle?: string;
  metrics: ContributorPlatformMetrics;
  createdAt: string;
}

export interface ReputationRanking {
  rank: number;
  contributorId: string;
  contributorName: string;
  walletAddress: string;
  githubHandle: string;
  discordHandle?: string;
  trustScore: number; // 0 - 100
  prsMerged: number;
  governanceVotes: number;
  dripsWeightPercentage: number; // e.g., 14.5%
  evaluationPeriod: string; // YYYY-MM format
}

export interface MonthlyReputationData {
  daoId: string;
  daoName: string;
  period: string; // YYYY-MM
  generatedAt: string;
  totalContributors: number;
  averageTrustScore: number;
  rankings: ReputationRanking[];
}

export interface CsvExportOptions {
  includeWalletAddresses?: boolean;
  includeDetailedBreakdown?: boolean;
  daoName?: string;
  period?: string;
}
