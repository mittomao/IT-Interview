-- AlterTable
ALTER TABLE "Interview" ADD COLUMN     "cvSummary" TEXT,
ADD COLUMN     "jobDescription" TEXT;

-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "codeLanguage" TEXT,
ADD COLUMN     "codeSnippet" TEXT;
