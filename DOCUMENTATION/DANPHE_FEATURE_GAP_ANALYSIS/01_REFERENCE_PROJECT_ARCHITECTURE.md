# 01 — Danphe EMR Reference Project Architecture

- **Repository:** `https://github.com/opensource-emr/hospital-management-emr.git`
- **Backend:** ASP.NET Core / MVC running on **.NET Framework 4.6.1** (`Code/Websites/DanpheEMR/DanpheEMR.csproj`), **137 Controllers**.
- **Frontend:** **Angular 7.1.0** (`wwwroot/DanpheApp/package.json`) organized into **50 feature modules** (`src/app/*`).
- **Data Access Layer:** Entity Framework 6 (`DanpheEMR.DalLayer`) split into **45 domain `DbContext`s** (e.g., `BillingDbContext` 76 DbSets, `PharmacyDbContext` 86 DbSets, `ClinicalDbContext` 80 DbSets, `AccountingDbContext` 61 DbSets, `InventoryDbContext` 66 DbSets) backed by **SQL Server** (`Database/1. Admin-Db/1. DanpheAdmin_CompleteDB.sql`).
- **Security & Audit:** `DanpheEMR.Security` (`DanpheRBAC`, `RbacUser`, `RbacRole`, `RbacPermission`, `Routes`) + JWT Bearer auth (`Startup.cs`) + `Audit.SqlServer` (`DanpheAudit` table).
- **Background Jobs & Sync:** `DanpheEMR.Jobs`, `DanpheEMR.Sync`, `DanpheEMR.AccTransfer`, `ServerSidePrinter`.
