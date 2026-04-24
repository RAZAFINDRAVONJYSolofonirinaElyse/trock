-- DropForeignKey
ALTER TABLE "Proposal" DROP CONSTRAINT "Proposal_offeredItemId_fkey";

-- AlterTable
ALTER TABLE "Proposal" ADD COLUMN     "counterMessage" TEXT,
ADD COLUMN     "offeredDescription" TEXT,
ALTER COLUMN "offeredItemId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Proposal" ADD CONSTRAINT "Proposal_offeredItemId_fkey" FOREIGN KEY ("offeredItemId") REFERENCES "Item"("id") ON DELETE SET NULL ON UPDATE CASCADE;
