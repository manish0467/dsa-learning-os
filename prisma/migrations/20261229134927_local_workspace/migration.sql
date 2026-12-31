-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT DEFAULT 1,
    "leetcodeUsername" TEXT
);

-- CreateTable
CREATE TABLE "Problem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "difficulty" TEXT NOT NULL,
    "date" DATETIME,
    "timeTaken" INTEGER,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "solved" TEXT,
    "confidence" INTEGER,
    "rating" INTEGER,
    "pattern" TEXT,
    "mistake" TEXT,
    "isContest" BOOLEAN NOT NULL DEFAULT false,
    "revisit" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "ProblemTag" (
    "problemId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    PRIMARY KEY ("problemId", "tagId"),
    CONSTRAINT "ProblemTag_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProblemTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DsaTopic" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NotStarted',
    "notes" TEXT,
    "lastReviewed" DATETIME,
    "confidence" INTEGER,
    "order" INTEGER NOT NULL DEFAULT 0,
    "sm2Interval" INTEGER NOT NULL DEFAULT 1,
    "sm2Repetition" INTEGER NOT NULL DEFAULT 0,
    "sm2Easiness" REAL NOT NULL DEFAULT 2.5,
    "sm2NextReview" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ReviewSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "interval" INTEGER NOT NULL,
    "easiness" REAL NOT NULL,
    "reviewedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReviewSession_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "DsaTopic" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TopicProblem" (
    "topicId" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,

    PRIMARY KEY ("topicId", "problemId"),
    CONSTRAINT "TopicProblem_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "DsaTopic" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TopicProblem_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'Article',
    "topicId" TEXT NOT NULL,
    CONSTRAINT "Resource_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "DsaTopic" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TechStack" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'WantToLearn',
    "confidence" INTEGER,
    "notes" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TechResource" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "techId" TEXT NOT NULL,
    CONSTRAINT "TechResource_techId_fkey" FOREIGN KEY ("techId") REFERENCES "TechStack" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TechProject" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "techId" TEXT NOT NULL,
    CONSTRAINT "TechProject_techId_fkey" FOREIGN KEY ("techId") REFERENCES "TechStack" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DocBookmark" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PrepCompany" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "target" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "PrepList" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyId" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "snapshot" TEXT,
    "questions" JSONB NOT NULL,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PrepList_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "PrepCompany" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Problem_createdAt_idx" ON "Problem"("createdAt");

-- CreateIndex
CREATE INDEX "Problem_date_idx" ON "Problem"("date");

-- CreateIndex
CREATE INDEX "Problem_revisit_idx" ON "Problem"("revisit");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_name_key" ON "Tag"("name");

-- CreateIndex
CREATE INDEX "DsaTopic_order_idx" ON "DsaTopic"("order");

-- CreateIndex
CREATE INDEX "DsaTopic_sm2NextReview_idx" ON "DsaTopic"("sm2NextReview");

-- CreateIndex
CREATE INDEX "DsaTopic_lastReviewed_idx" ON "DsaTopic"("lastReviewed");

-- CreateIndex
CREATE INDEX "ReviewSession_reviewedAt_idx" ON "ReviewSession"("reviewedAt");

-- CreateIndex
CREATE INDEX "ReviewSession_topicId_reviewedAt_idx" ON "ReviewSession"("topicId", "reviewedAt");

-- CreateIndex
CREATE INDEX "TopicProblem_problemId_idx" ON "TopicProblem"("problemId");

-- CreateIndex
CREATE INDEX "Resource_topicId_idx" ON "Resource"("topicId");

-- CreateIndex
CREATE INDEX "TechStack_order_idx" ON "TechStack"("order");

-- CreateIndex
CREATE INDEX "TechStack_stage_idx" ON "TechStack"("stage");

-- CreateIndex
CREATE INDEX "TechResource_techId_idx" ON "TechResource"("techId");

-- CreateIndex
CREATE INDEX "TechProject_techId_idx" ON "TechProject"("techId");

-- CreateIndex
CREATE UNIQUE INDEX "DocBookmark_url_key" ON "DocBookmark"("url");

-- CreateIndex
CREATE INDEX "DocBookmark_createdAt_idx" ON "DocBookmark"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PrepCompany_key_key" ON "PrepCompany"("key");

-- CreateIndex
CREATE UNIQUE INDEX "PrepList_companyId_period_key" ON "PrepList"("companyId", "period");
