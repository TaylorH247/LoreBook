-- LoreVault Backend schema (minimal demo)
-- Run this in SSMS on your SQL Server instance.

IF DB_ID(N'LoreVault') IS NULL
BEGIN
  CREATE DATABASE LoreVault;
END
GO

USE LoreVault;
GO

IF SCHEMA_ID(N'dbo') IS NULL
BEGIN
  EXEC('CREATE SCHEMA dbo');
END
GO

IF OBJECT_ID(N'dbo.WriterStates', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.WriterStates (
    UserId NVARCHAR(128) NOT NULL PRIMARY KEY,
    StateJson NVARCHAR(MAX) NOT NULL,
    UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
  );
END
GO
