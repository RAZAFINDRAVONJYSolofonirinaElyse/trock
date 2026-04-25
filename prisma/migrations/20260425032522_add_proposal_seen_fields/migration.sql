-- AlterTable
ALTER TABLE "Proposal" ADD COLUMN     "seenByRecipient" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "seenBySender" BOOLEAN NOT NULL DEFAULT true;
