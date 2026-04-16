-- ============================================================
-- LoreVault Database Schema
-- Run this in SSMS against your SQL Server instance.
-- Supports: users, projects, manuscripts, per-book story bible,
--           AI conversation logs, and the legacy WriterStates blob.
-- ============================================================

IF DB_ID(N'LoreVault') IS NULL
BEGIN
  CREATE DATABASE LoreVault;
END
GO

USE LoreVault;
GO

-- ────────────────────────────────────────────────────────────
-- USERS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Users (
    UserId       NVARCHAR(128)  NOT NULL PRIMARY KEY,
    DisplayName  NVARCHAR(256)  NOT NULL DEFAULT N'Writer',
    Email        NVARCHAR(320)  NULL,
    CreatedAt    DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt    DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
  );
END
GO

-- ────────────────────────────────────────────────────────────
-- LEGACY: full JSON blob (kept for backward compat)
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.WriterStates', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.WriterStates (
    UserId     NVARCHAR(128)  NOT NULL PRIMARY KEY,
    StateJson  NVARCHAR(MAX)  NOT NULL,
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
  );
END
GO

-- ────────────────────────────────────────────────────────────
-- BOOKS (projects / manuscripts)
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.Books', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Books (
    BookId     NVARCHAR(64)   NOT NULL PRIMARY KEY,
    UserId     NVARCHAR(128)  NOT NULL,
    Title      NVARCHAR(500)  NOT NULL DEFAULT N'Untitled Book',
    Blurb      NVARCHAR(MAX)  NULL,
    SortOrder  INT            NOT NULL DEFAULT 0,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Books_Users FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId)
  );
  CREATE INDEX IX_Books_UserId ON dbo.Books(UserId);
END
GO

-- ────────────────────────────────────────────────────────────
-- ARCS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.Arcs', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Arcs (
    ArcId      NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId     NVARCHAR(64)   NOT NULL,
    Title      NVARCHAR(500)  NOT NULL DEFAULT N'Arc I',
    Summary    NVARCHAR(MAX)  NULL,
    SortOrder  INT            NOT NULL DEFAULT 0,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Arcs_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_Arcs_BookId ON dbo.Arcs(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- CHAPTERS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Chapters (
    ChapterId  NVARCHAR(64)   NOT NULL PRIMARY KEY,
    ArcId      NVARCHAR(64)   NOT NULL,
    Title      NVARCHAR(500)  NOT NULL DEFAULT N'Chapter 1',
    SortOrder  INT            NOT NULL DEFAULT 0,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Chapters_Arcs FOREIGN KEY (ArcId) REFERENCES dbo.Arcs(ArcId) ON DELETE CASCADE
  );
  CREATE INDEX IX_Chapters_ArcId ON dbo.Chapters(ArcId);
END
GO

-- ────────────────────────────────────────────────────────────
-- PAGES
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.Pages', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Pages (
    PageId     NVARCHAR(64)   NOT NULL PRIMARY KEY,
    ChapterId  NVARCHAR(64)   NOT NULL,
    Title      NVARCHAR(500)  NOT NULL DEFAULT N'Page 1',
    Content    NVARCHAR(MAX)  NULL,
    SortOrder  INT            NOT NULL DEFAULT 0,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Pages_Chapters FOREIGN KEY (ChapterId) REFERENCES dbo.Chapters(ChapterId) ON DELETE CASCADE
  );
  CREATE INDEX IX_Pages_ChapterId ON dbo.Pages(ChapterId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: CHARACTERS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleCharacters', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleCharacters (
    EntryId      NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId       NVARCHAR(64)   NOT NULL,
    Name         NVARCHAR(256)  NOT NULL,
    Role         NVARCHAR(256)  NULL,
    Affiliation  NVARCHAR(MAX)  NULL,   -- JSON array
    Tags         NVARCHAR(MAX)  NULL,   -- JSON array
    Bio          NVARCHAR(MAX)  NULL,
    Quote        NVARCHAR(MAX)  NULL,
    CreatedAt    DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt    DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleCharacters_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleCharacters_BookId ON dbo.BibleCharacters(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: CITY / LOCATIONS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleLocations', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleLocations (
    EntryId    NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId     NVARCHAR(64)   NOT NULL,
    Name       NVARCHAR(256)  NOT NULL,
    Tagline    NVARCHAR(500)  NULL,
    Overview   NVARCHAR(MAX)  NULL,
    Population NVARCHAR(128)  NULL,
    Districts  NVARCHAR(256)  NULL,
    KnownFor   NVARCHAR(500)  NULL,
    Vibe       NVARCHAR(500)  NULL,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleLocations_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleLocations_BookId ON dbo.BibleLocations(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: NEIGHBORHOODS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleNeighborhoods', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleNeighborhoods (
    EntryId   NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId    NVARCHAR(64)   NOT NULL,
    Name      NVARCHAR(256)  NOT NULL,
    District  NVARCHAR(256)  NULL,
    Vibe      NVARCHAR(500)  NULL,
    KnownFor  NVARCHAR(MAX)  NULL,   -- JSON array
    CreatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleNeighborhoods_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleNeighborhoods_BookId ON dbo.BibleNeighborhoods(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: STORYLINES
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleStorylines', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleStorylines (
    EntryId       NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId        NVARCHAR(64)   NOT NULL,
    Title         NVARCHAR(500)  NOT NULL,
    Logline       NVARCHAR(MAX)  NULL,
    Status        NVARCHAR(64)   NULL,
    Themes        NVARCHAR(MAX)  NULL,   -- JSON array
    KeyCharacters NVARCHAR(MAX)  NULL,   -- JSON array
    CreatedAt     DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt     DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleStorylines_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleStorylines_BookId ON dbo.BibleStorylines(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: TIMELINE
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleTimeline', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleTimeline (
    EntryId   NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId    NVARCHAR(64)   NOT NULL,
    Year      INT            NULL,
    Title     NVARCHAR(500)  NOT NULL,
    Summary   NVARCHAR(MAX)  NULL,
    CreatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleTimeline_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleTimeline_BookId ON dbo.BibleTimeline(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: FACTIONS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleFactions', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleFactions (
    EntryId   NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId    NVARCHAR(64)   NOT NULL,
    Name      NVARCHAR(256)  NOT NULL,
    Summary   NVARCHAR(MAX)  NULL,
    CreatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleFactions_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleFactions_BookId ON dbo.BibleFactions(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: ARTIFACTS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleArtifacts', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleArtifacts (
    EntryId   NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId    NVARCHAR(64)   NOT NULL,
    Name      NVARCHAR(256)  NOT NULL,
    Summary   NVARCHAR(MAX)  NULL,
    CreatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleArtifacts_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleArtifacts_BookId ON dbo.BibleArtifacts(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: GLOSSARY
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleGlossary', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleGlossary (
    EntryId    NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId     NVARCHAR(64)   NOT NULL,
    Term       NVARCHAR(256)  NOT NULL,
    Definition NVARCHAR(MAX)  NULL,
    CreatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt  DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleGlossary_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleGlossary_BookId ON dbo.BibleGlossary(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- STORY BIBLE: TENSIONS
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.BibleTensions', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.BibleTensions (
    EntryId   NVARCHAR(64)   NOT NULL PRIMARY KEY,
    BookId    NVARCHAR(64)   NOT NULL,
    Text      NVARCHAR(MAX)  NOT NULL,
    CreatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_BibleTensions_Books FOREIGN KEY (BookId) REFERENCES dbo.Books(BookId) ON DELETE CASCADE
  );
  CREATE INDEX IX_BibleTensions_BookId ON dbo.BibleTensions(BookId);
END
GO

-- ────────────────────────────────────────────────────────────
-- AI CONVERSATION LOG
-- ────────────────────────────────────────────────────────────
IF OBJECT_ID(N'dbo.AiConversations', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.AiConversations (
    ConversationId  NVARCHAR(128)  NOT NULL PRIMARY KEY,
    UserId          NVARCHAR(128)  NOT NULL,
    BookId          NVARCHAR(64)   NULL,
    StartedAt       DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_AiConversations_Users FOREIGN KEY (UserId) REFERENCES dbo.Users(UserId)
  );
  CREATE INDEX IX_AiConversations_UserId ON dbo.AiConversations(UserId);
END
GO

IF OBJECT_ID(N'dbo.AiMessages', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.AiMessages (
    MessageId       INT            IDENTITY(1,1) PRIMARY KEY,
    ConversationId  NVARCHAR(128)  NOT NULL,
    Role            NVARCHAR(16)   NOT NULL,  -- 'user' or 'bot'
    MessageText     NVARCHAR(MAX)  NOT NULL,
    SentAt          DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_AiMessages_Conversations FOREIGN KEY (ConversationId) REFERENCES dbo.AiConversations(ConversationId) ON DELETE CASCADE
  );
  CREATE INDEX IX_AiMessages_ConversationId ON dbo.AiMessages(ConversationId);
END
GO

PRINT 'LoreVault schema is up to date.';
GO
