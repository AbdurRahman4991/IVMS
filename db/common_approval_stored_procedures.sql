SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetTypes', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetTypes AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetTypes
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        ;WITH Types AS
        (
            SELECT 1 TypeId, N'PR' TypeCode, N'Purchase Requisition' TypeName, N'PR' ApiType
            UNION ALL SELECT 2, N'PO', N'Purchase Order', N'PO'
            UNION ALL SELECT 3, N'MRR', N'Material Receive', N'MRR'
            UNION ALL SELECT 4, N'QC', N'Quality Control', N'QC'
            UNION ALL SELECT 5, N'SR', N'Store Requisition', N'SR'
            UNION ALL SELECT 6, N'Issue', N'Issue', N'IS'
        )
        SELECT t.TypeId,
               t.TypeCode,
               COALESCE(p.Name, t.TypeName) AS TypeName,
               t.ApiType,
               CAST(CASE WHEN p.Id IS NULL THEN 1 ELSE ISNULL(p.Status, 1) END AS BIT) AS IsActive
        FROM Types t
        LEFT JOIN dbo.CmnApprovalProcesses p ON p.TransactionType = t.TypeId
        ORDER BY t.TypeId;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetPending', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetPending AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetPending
    @UserId INT,
    @CompanyId INT = NULL,
    @Type NVARCHAR(50) = NULL,
    @FromDate DATE = NULL,
    @ToDate DATE = NULL,
    @Search NVARCHAR(100) = NULL,
    @PageNumber INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        SET @Type = UPPER(LTRIM(RTRIM(ISNULL(@Type, N''))));
        IF @Type = N'MR' SET @Type = N'MRR';
        IF @Type = N'ISSUE' SET @Type = N'IS';
        IF @PageNumber IS NULL OR @PageNumber < 1 SET @PageNumber = 1;
        IF @PageSize IS NULL OR @PageSize < 1 SET @PageSize = 20;

        ;WITH CurrentApproval AS
        (
            SELECT m.Id AS MasterId,
                   m.TransactionTypeId,
                   m.TransactionPKId AS TransactionId,
                   m.TransactionDate,
                   m.Remarks,
                   d.Id AS DetailId,
                   d.ApprovedBy AS ApproverUserId,
                   ROW_NUMBER() OVER (PARTITION BY m.Id ORDER BY d.Id) AS CurrentLevel
            FROM dbo.DocumnetApprovalMaster m
            INNER JOIN dbo.DocumentApprovalDetails d ON d.ApprovedTransactionMasterID = m.Id
            WHERE ISNULL(d.IsApproved, 0) = 0
              AND ISNULL(d.IsRejected, 0) = 0
              AND d.Id = (
                    SELECT MIN(d2.Id)
                    FROM dbo.DocumentApprovalDetails d2
                    WHERE d2.ApprovedTransactionMasterID = m.Id
                      AND ISNULL(d2.IsApproved, 0) = 0
                      AND ISNULL(d2.IsRejected, 0) = 0
              )
              AND d.ApprovedBy = @UserId
        ),
        PendingRows AS
        (
            SELECT N'PR' AS [Type], ca.TransactionId, pr.RefNo, pr.RequisitionDate AS TransactionDate,
                   dept.Name AS DepartmentName, u.u_LoginName AS OriginatorName, ca.CurrentLevel,
                   N'Pending' AS ApprovalStatus, ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.InvPurchaseRequisitions pr ON ca.TransactionTypeId = 1 AND ca.TransactionId = pr.Id
            LEFT JOIN dbo.HrmCompanyDepartments cd ON pr.HrmCompanyDepartmentId = cd.Id
            LEFT JOIN dbo.HrmDepartments dept ON cd.HrmDepartmentId = dept.Id
            LEFT JOIN dbo.s_User u ON pr.Requisitor = u.u_ID
            WHERE (@CompanyId IS NULL OR pr.CmnCompanyId = @CompanyId)
              AND ISNULL(pr.IsApproved, 0) = 0
              AND ISNULL(pr.IsRejected, 0) = 0
              AND ISNULL(pr.IsCancelled, 0) = 0

            UNION ALL
            SELECT N'PO', ca.TransactionId, po.RefNo, po.OrderDate,
                   NULL, u.u_LoginName, ca.CurrentLevel, N'Pending', ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.PrcPurchaseOrders po ON ca.TransactionTypeId = 2 AND ca.TransactionId = po.Id
            LEFT JOIN dbo.s_User u ON po.CreatedBy = u.u_ID
            WHERE (@CompanyId IS NULL OR po.CmnCompanyId = @CompanyId)
              AND ISNULL(po.IsApproved, 0) = 0
              AND ISNULL(po.IsRejected, 0) = 0
              AND ISNULL(po.IsCancelled, 0) = 0

            UNION ALL
            SELECT N'MRR', ca.TransactionId, mrr.RefNo, mrr.ReceivedDate,
                   NULL, u.u_LoginName, ca.CurrentLevel, N'Pending', ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.InvMRRs mrr ON ca.TransactionTypeId = 3 AND ca.TransactionId = mrr.Id
            LEFT JOIN dbo.s_User u ON mrr.CreatedBy = u.u_ID
            WHERE (@CompanyId IS NULL OR mrr.CmnCompanyId = @CompanyId)
              AND ISNULL(mrr.MrrstatusId, 0) <> 2
              AND ISNULL(mrr.IsCancel, 0) = 0

            UNION ALL
            SELECT N'QC', ca.TransactionId, qc.RefNo, qc.ReceivedDate,
                   NULL, qc.QualityController, ca.CurrentLevel, N'Pending', ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.InvQualityControls qc ON ca.TransactionTypeId = 4 AND ca.TransactionId = qc.Id
            WHERE (@CompanyId IS NULL OR qc.CmnCompanyId = @CompanyId)
              AND ISNULL(qc.IsApproved, 0) = 0
              AND ISNULL(qc.IsCancelled, 0) = 0

            UNION ALL
            SELECT N'SR', ca.TransactionId, sr.RefNo, sr.RequisitionDate,
                   dept.Name, u.u_LoginName, ca.CurrentLevel, N'Pending', ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.InvStoreRequisitions sr ON ca.TransactionTypeId = 5 AND ca.TransactionId = sr.Id
            LEFT JOIN dbo.HrmCompanyDepartments cd ON sr.HrmCompanyDepartmentId = cd.Id
            LEFT JOIN dbo.HrmDepartments dept ON cd.HrmDepartmentId = dept.Id
            LEFT JOIN dbo.s_User u ON sr.Requisitor = u.u_ID
            WHERE (@CompanyId IS NULL OR sr.CmnCompanyId = @CompanyId)
              AND ISNULL(sr.IsApproved, 0) = 0
              AND ISNULL(sr.IsCancel, 0) = 0

            UNION ALL
            SELECT N'IS', ca.TransactionId, iss.RefNo, iss.Date,
                   NULL, u.u_LoginName, ca.CurrentLevel, N'Pending', ca.Remarks
            FROM CurrentApproval ca
            INNER JOIN dbo.InvIssues iss ON ca.TransactionTypeId = 6 AND ca.TransactionId = iss.Id
            LEFT JOIN dbo.s_User u ON iss.CreatedBy = u.u_ID
            WHERE (@CompanyId IS NULL OR iss.CmnCompanyId = @CompanyId)
              AND ISNULL(iss.Status, 0) = 0
              AND ISNULL(iss.IsCancel, 0) = 0
        ),
        FilteredRows AS
        (
            SELECT *, COUNT(1) OVER() AS TotalRows
            FROM PendingRows
            WHERE (@Type = N'' OR [Type] = @Type)
              AND (@FromDate IS NULL OR CONVERT(DATE, TransactionDate) >= @FromDate)
              AND (@ToDate IS NULL OR CONVERT(DATE, TransactionDate) <= @ToDate)
              AND (
                    @Search IS NULL OR @Search = N''
                    OR RefNo LIKE N'%' + @Search + N'%'
                    OR Remarks LIKE N'%' + @Search + N'%'
                    OR OriginatorName LIKE N'%' + @Search + N'%'
                    OR DepartmentName LIKE N'%' + @Search + N'%'
              )
        )
        SELECT [Type], TransactionId, RefNo, TransactionDate, DepartmentName, OriginatorName,
               CurrentLevel, ApprovalStatus, Remarks, TotalRows
        FROM FilteredRows
        ORDER BY TransactionDate DESC, TransactionId DESC
        OFFSET (@PageNumber - 1) * @PageSize ROWS FETCH NEXT @PageSize ROWS ONLY;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetDetails', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetDetails AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetDetails
    @Type NVARCHAR(50),
    @TransactionId INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        SET @Type = UPPER(LTRIM(RTRIM(ISNULL(@Type, N''))));
        IF @Type = N'MR' SET @Type = N'MRR';
        IF @Type = N'ISSUE' SET @Type = N'IS';

        IF @Type = N'PR'
        BEGIN
            SELECT N'PR' AS [Type], pr.Id AS TransactionId, pr.RefNo, pr.RequisitionDate AS TransactionDate,
                   dept.Name AS DepartmentName, u.u_LoginName AS OriginatorName,
                   CASE WHEN pr.IsApproved = 1 THEN N'Approved' WHEN ISNULL(pr.IsRejected, 0) = 1 THEN N'Rejected' ELSE N'Pending' END AS ApprovalStatus,
                   pr.Remarks
            FROM dbo.InvPurchaseRequisitions pr
            LEFT JOIN dbo.HrmCompanyDepartments cd ON pr.HrmCompanyDepartmentId = cd.Id
            LEFT JOIN dbo.HrmDepartments dept ON cd.HrmDepartmentId = dept.Id
            LEFT JOIN dbo.s_User u ON pr.Requisitor = u.u_ID
            WHERE pr.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, COALESCE(i.Name, N'') AS ItemName, un.Name AS UnitName,
                   wh.Name AS WarehouseName, r.Name AS RackName, ISNULL(d.Quantity, 0) AS Quantity,
                   ISNULL(d.Rate, 0) AS Rate, ISNULL(d.Quantity, 0) * ISNULL(d.Rate, 0) AS Amount, d.Remarks
            FROM dbo.InvPurchaseRequisitionDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            LEFT JOIN dbo.InvWareHouses wh ON d.WareHouseId = wh.Id
            LEFT JOIN dbo.InvRacks r ON d.InvRackId = r.Id
            WHERE d.InvPurchaseRequisitionId = @TransactionId;
            RETURN;
        END;

        IF @Type = N'PO'
        BEGIN
            SELECT N'PO' AS [Type], po.Id AS TransactionId, po.RefNo, po.OrderDate AS TransactionDate,
                   NULL AS DepartmentName, u.u_LoginName AS OriginatorName,
                   CASE WHEN ISNULL(po.IsApproved, 0) = 1 THEN N'Approved' WHEN ISNULL(po.IsRejected, 0) = 1 THEN N'Rejected' ELSE N'Pending' END AS ApprovalStatus,
                   po.Remarks
            FROM dbo.PrcPurchaseOrders po
            LEFT JOIN dbo.s_User u ON po.CreatedBy = u.u_ID
            WHERE po.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, COALESCE(i.Name, d.ItemName) AS ItemName, un.Name AS UnitName,
                   NULL AS WarehouseName, NULL AS RackName, ISNULL(d.Quantity, 0) AS Quantity,
                   ISNULL(d.Rate, 0) AS Rate, COALESCE(d.NetAmount, ISNULL(d.Quantity, 0) * ISNULL(d.Rate, 0)) AS Amount, d.Remarks
            FROM dbo.PrcPurchaseOrderDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            WHERE d.PrcPurchaseOrderId = @TransactionId;
            RETURN;
        END;

        IF @Type = N'MRR'
        BEGIN
            SELECT N'MRR' AS [Type], m.Id AS TransactionId, m.RefNo, m.ReceivedDate AS TransactionDate,
                   NULL AS DepartmentName, u.u_LoginName AS OriginatorName,
                   CASE WHEN ISNULL(m.MrrstatusId, 0) = 2 THEN N'Approved' WHEN ISNULL(m.MrrstatusId, 0) = 3 THEN N'Rejected' ELSE N'Pending' END AS ApprovalStatus,
                   m.Remarks
            FROM dbo.InvMRRs m
            LEFT JOIN dbo.s_User u ON m.CreatedBy = u.u_ID
            WHERE m.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, i.Name AS ItemName, un.Name AS UnitName,
                   wh.Name AS WarehouseName, r.Name AS RackName, ISNULL(d.Quantity, 0) AS Quantity,
                   ISNULL(d.Rate, 0) AS Rate, ISNULL(d.Quantity, 0) * ISNULL(d.Rate, 0) AS Amount, d.Remarks
            FROM dbo.InvMRRDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            LEFT JOIN dbo.InvWareHouses wh ON d.WareHouseId = wh.Id
            LEFT JOIN dbo.InvRacks r ON d.InvRackId = r.Id
            WHERE d.InvMrrid = @TransactionId;
            RETURN;
        END;

        IF @Type = N'QC'
        BEGIN
            SELECT N'QC' AS [Type], qc.Id AS TransactionId, qc.RefNo, qc.ReceivedDate AS TransactionDate,
                   NULL AS DepartmentName, qc.QualityController AS OriginatorName,
                   CASE WHEN qc.IsApproved = 1 THEN N'Approved' ELSE N'Pending' END AS ApprovalStatus, qc.Remarks
            FROM dbo.InvQualityControls qc
            WHERE qc.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, COALESCE(i.Name, d.ItemName) AS ItemName, un.Name AS UnitName,
                   wh.Name AS WarehouseName, r.Name AS RackName, ISNULL(d.AcceptedQuantity, d.ReceivedQuantity) AS Quantity,
                   CAST(0 AS DECIMAL(18,4)) AS Rate, CAST(0 AS DECIMAL(18,4)) AS Amount, d.Reasons AS Remarks
            FROM dbo.InvQualityControlDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            LEFT JOIN dbo.InvWareHouses wh ON d.WareHouseId = wh.Id
            LEFT JOIN dbo.InvRacks r ON d.InvRackId = r.Id
            WHERE d.InvQualityControlId = @TransactionId;
            RETURN;
        END;

        IF @Type = N'SR'
        BEGIN
            SELECT N'SR' AS [Type], sr.Id AS TransactionId, sr.RefNo, sr.RequisitionDate AS TransactionDate,
                   dept.Name AS DepartmentName, u.u_LoginName AS OriginatorName,
                   CASE WHEN sr.IsApproved = 1 THEN N'Approved' ELSE N'Pending' END AS ApprovalStatus, sr.Remarks
            FROM dbo.InvStoreRequisitions sr
            LEFT JOIN dbo.HrmCompanyDepartments cd ON sr.HrmCompanyDepartmentId = cd.Id
            LEFT JOIN dbo.HrmDepartments dept ON cd.HrmDepartmentId = dept.Id
            LEFT JOIN dbo.s_User u ON sr.Requisitor = u.u_ID
            WHERE sr.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, i.Name AS ItemName, un.Name AS UnitName,
                   wh.Name AS WarehouseName, r.Name AS RackName, ISNULL(d.Quantity, 0) AS Quantity,
                   CAST(0 AS DECIMAL(18,4)) AS Rate, CAST(0 AS DECIMAL(18,4)) AS Amount, d.Remarks
            FROM dbo.InvStoreRequisitionDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            LEFT JOIN dbo.InvWareHouses wh ON d.WareHouseId = wh.Id
            LEFT JOIN dbo.InvRacks r ON d.InvRackId = r.Id
            WHERE d.InvStoreRequisitionId = @TransactionId;
            RETURN;
        END;

        IF @Type = N'IS'
        BEGIN
            SELECT N'IS' AS [Type], iss.Id AS TransactionId, iss.RefNo, iss.Date AS TransactionDate,
                   NULL AS DepartmentName, u.u_LoginName AS OriginatorName,
                   CASE WHEN iss.Status = 1 THEN N'Approved' WHEN iss.Status = 2 THEN N'Rejected' ELSE N'Pending' END AS ApprovalStatus, iss.Remarks
            FROM dbo.InvIssues iss
            LEFT JOIN dbo.s_User u ON iss.CreatedBy = u.u_ID
            WHERE iss.Id = @TransactionId;

            SELECT d.Id, i.Code AS ItemCode, i.Name AS ItemName, un.Name AS UnitName,
                   wh.Name AS WarehouseName, NULL AS RackName, ISNULL(d.Quantity, 0) AS Quantity,
                   ISNULL(d.Rate, 0) AS Rate, ISNULL(d.Quantity, 0) * ISNULL(d.Rate, 0) AS Amount, d.ItemRemarks AS Remarks
            FROM dbo.InvIssueDetails d
            LEFT JOIN dbo.InvItems i ON d.InvItemId = i.Id
            LEFT JOIN dbo.InvUnits un ON d.InvUnitId = un.Id
            LEFT JOIN dbo.InvWareHouses wh ON d.WareHouseId = wh.Id
            WHERE d.InvIssueId = @TransactionId;
            RETURN;
        END;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetHistory', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetHistory AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetHistory
    @Type NVARCHAR(50),
    @TransactionId INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        DECLARE @TypeId INT;
        SET @Type = UPPER(LTRIM(RTRIM(ISNULL(@Type, N''))));
        SET @TypeId = CASE @Type WHEN N'PR' THEN 1 WHEN N'PO' THEN 2 WHEN N'MR' THEN 3 WHEN N'MRR' THEN 3 WHEN N'QC' THEN 4 WHEN N'SR' THEN 5 WHEN N'IS' THEN 6 WHEN N'ISSUE' THEN 6 ELSE 0 END;

        SELECT ROW_NUMBER() OVER (PARTITION BY m.Id ORDER BY d.Id) AS LevelNo,
               u.u_LoginName AS ApproverName,
               CASE WHEN ISNULL(d.IsApproved, 0) = 1 THEN N'Approved'
                    WHEN ISNULL(d.IsRejected, 0) = 1 THEN N'Rejected'
                    ELSE N'Pending' END AS [Action],
               COALESCE(d.ApproveRemarks, d.RejectRemarks, d.Remarks) AS Remarks,
               COALESCE(d.ApproveDate, d.RejectDate) AS ActionDate,
               CAST(ISNULL(d.IsApproved, 0) AS BIT) AS IsApproved,
               CAST(ISNULL(d.IsRejected, 0) AS BIT) AS IsRejected
        FROM dbo.DocumnetApprovalMaster m
        INNER JOIN dbo.DocumentApprovalDetails d ON d.ApprovedTransactionMasterID = m.Id
        LEFT JOIN dbo.s_User u ON d.ApprovedBy = u.u_ID
        WHERE m.TransactionTypeId = @TypeId
          AND m.TransactionPKId = @TransactionId
        ORDER BY d.Id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_Action', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_Action AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_Action
    @Type NVARCHAR(50),
    @TransactionId INT,
    @UserId INT,
    @Action NVARCHAR(20),
    @Remarks NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @TypeId INT, @MasterId INT, @CurrentDetailId INT, @Message NVARCHAR(250), @HasNext BIT = 0;

    BEGIN TRY
        SET @Type = UPPER(LTRIM(RTRIM(ISNULL(@Type, N''))));
        SET @Action = UPPER(LTRIM(RTRIM(ISNULL(@Action, N''))));
        IF @Type = N'MR' SET @Type = N'MRR';
        IF @Type = N'ISSUE' SET @Type = N'IS';
        IF @Action = N'SENDBACK' OR @Action = N'BACK' SET @Action = N'RETURN';

        SET @TypeId = CASE @Type WHEN N'PR' THEN 1 WHEN N'PO' THEN 2 WHEN N'MRR' THEN 3 WHEN N'QC' THEN 4 WHEN N'SR' THEN 5 WHEN N'IS' THEN 6 ELSE 0 END;

        IF @TypeId = 0
        BEGIN
            SELECT CAST(0 AS BIT) AS Success, N'Invalid approval type.' AS [Message];
            RETURN;
        END;

        BEGIN TRANSACTION;

        SELECT @MasterId = m.Id
        FROM dbo.DocumnetApprovalMaster m WITH (UPDLOCK, HOLDLOCK)
        WHERE m.TransactionTypeId = @TypeId
          AND m.TransactionPKId = @TransactionId;

        IF @MasterId IS NULL
        BEGIN
            COMMIT TRANSACTION;
            SELECT CAST(0 AS BIT) AS Success, N'Approval document was not found.' AS [Message];
            RETURN;
        END;

        IF (@TypeId = 1 AND EXISTS (SELECT 1 FROM dbo.InvPurchaseRequisitions WHERE Id = @TransactionId AND (IsApproved = 1 OR ISNULL(IsRejected, 0) = 1 OR IsCancelled = 1)))
           OR (@TypeId = 2 AND EXISTS (SELECT 1 FROM dbo.PrcPurchaseOrders WHERE Id = @TransactionId AND (ISNULL(IsApproved, 0) = 1 OR ISNULL(IsRejected, 0) = 1 OR IsCancelled = 1)))
           OR (@TypeId = 3 AND EXISTS (SELECT 1 FROM dbo.InvMRRs WHERE Id = @TransactionId AND (ISNULL(MrrstatusId, 0) IN (2, 3) OR ISNULL(IsCancel, 0) = 1)))
           OR (@TypeId = 4 AND EXISTS (SELECT 1 FROM dbo.InvQualityControls WHERE Id = @TransactionId AND (IsApproved = 1 OR IsCancelled = 1)))
           OR (@TypeId = 5 AND EXISTS (SELECT 1 FROM dbo.InvStoreRequisitions WHERE Id = @TransactionId AND (IsApproved = 1 OR ISNULL(IsCancel, 0) = 1)))
           OR (@TypeId = 6 AND EXISTS (SELECT 1 FROM dbo.InvIssues WHERE Id = @TransactionId AND (Status IN (1, 2) OR IsCancel = 1)))
        BEGIN
            COMMIT TRANSACTION;
            SELECT CAST(0 AS BIT) AS Success, N'Document is already approved, rejected, or cancelled.' AS [Message];
            RETURN;
        END;

        SELECT @CurrentDetailId = d.Id
        FROM dbo.DocumentApprovalDetails d WITH (UPDLOCK, HOLDLOCK)
        WHERE d.ApprovedTransactionMasterID = @MasterId
          AND ISNULL(d.IsApproved, 0) = 0
          AND ISNULL(d.IsRejected, 0) = 0
          AND d.Id = (
                SELECT MIN(d2.Id)
                FROM dbo.DocumentApprovalDetails d2
                WHERE d2.ApprovedTransactionMasterID = @MasterId
                  AND ISNULL(d2.IsApproved, 0) = 0
                  AND ISNULL(d2.IsRejected, 0) = 0
          );

        IF @CurrentDetailId IS NULL
        BEGIN
            COMMIT TRANSACTION;
            SELECT CAST(0 AS BIT) AS Success, N'No pending approval level was found.' AS [Message];
            RETURN;
        END;

        IF NOT EXISTS (SELECT 1 FROM dbo.DocumentApprovalDetails WHERE Id = @CurrentDetailId AND ApprovedBy = @UserId)
        BEGIN
            COMMIT TRANSACTION;
            SELECT CAST(0 AS BIT) AS Success, N'You are not authorized to approve this current level.' AS [Message];
            RETURN;
        END;

        IF @Action = N'APPROVE'
        BEGIN
            UPDATE dbo.DocumentApprovalDetails
            SET IsApproved = 1,
                ApprovedBy = @UserId,
                ApproveDate = GETDATE(),
                ApproveRemarks = @Remarks,
                IsRejected = 0
            WHERE Id = @CurrentDetailId;

            SET @HasNext = CASE WHEN EXISTS (
                SELECT 1 FROM dbo.DocumentApprovalDetails
                WHERE ApprovedTransactionMasterID = @MasterId
                  AND ISNULL(IsApproved, 0) = 0
                  AND ISNULL(IsRejected, 0) = 0
            ) THEN 1 ELSE 0 END;

            IF @HasNext = 0
            BEGIN
                IF @TypeId = 1 UPDATE dbo.InvPurchaseRequisitions SET IsApproved = 1, ApprovedBy = @UserId, ApprovedDate = GETDATE(), ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
                IF @TypeId = 2 UPDATE dbo.PrcPurchaseOrders SET IsApproved = 1, ApprovedBy = @UserId, ApprovedDate = GETDATE(), ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
                IF @TypeId = 3 UPDATE dbo.InvMRRs SET MrrstatusId = 2 WHERE Id = @TransactionId;
                IF @TypeId = 4 UPDATE dbo.InvQualityControls SET IsApproved = 1, ApprovedBy = @UserId, ApprovedDate = GETDATE(), ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
                IF @TypeId = 5 UPDATE dbo.InvStoreRequisitions SET IsApproved = 1, ApprovedBy = @UserId, ApprovedDate = GETDATE(), ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
                IF @TypeId = 6 UPDATE dbo.InvIssues SET Status = 1 WHERE Id = @TransactionId;
                SET @Message = N'Approval completed successfully.';
            END
            ELSE
            BEGIN
                SET @Message = N'Approved and moved to next approval level.';
            END;
        END
        ELSE IF @Action = N'REJECT'
        BEGIN
            UPDATE dbo.DocumentApprovalDetails
            SET IsRejected = 1,
                RejectedBy = @UserId,
                RejectDate = GETDATE(),
                RejectRemarks = @Remarks
            WHERE Id = @CurrentDetailId;

            IF @TypeId = 1 UPDATE dbo.InvPurchaseRequisitions SET IsRejected = 1, RejectedBy = @UserId, RejectDate = GETDATE(), RejectRemarks = @Remarks, IsApproved = 0 WHERE Id = @TransactionId;
            IF @TypeId = 2 UPDATE dbo.PrcPurchaseOrders SET IsRejected = 1, RejectedBy = @UserId, RejectDate = GETDATE(), RejectRemarks = @Remarks, IsApproved = 0 WHERE Id = @TransactionId;
            IF @TypeId = 3 UPDATE dbo.InvMRRs SET MrrstatusId = 3 WHERE Id = @TransactionId;
            IF @TypeId = 4 UPDATE dbo.InvQualityControls SET IsApproved = 0, ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 5 UPDATE dbo.InvStoreRequisitions SET IsApproved = 0, ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 6 UPDATE dbo.InvIssues SET Status = 2 WHERE Id = @TransactionId;
            SET @Message = N'Document rejected successfully.';
        END
        ELSE IF @Action = N'RETURN'
        BEGIN
            UPDATE dbo.DocumentApprovalDetails
            SET IsRejected = 1,
                RejectedBy = @UserId,
                RejectDate = GETDATE(),
                RejectRemarks = @Remarks
            WHERE Id = @CurrentDetailId;

            IF @TypeId = 1 UPDATE dbo.InvPurchaseRequisitions SET Status = 0, IsApproved = 0, ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 2 UPDATE dbo.PrcPurchaseOrders SET Status = 0, IsApproved = 0, ApproveRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 3 UPDATE dbo.InvMRRs SET MrrstatusId = 0 WHERE Id = @TransactionId;
            IF @TypeId = 4 UPDATE dbo.InvQualityControls SET Qcstatus = 0, IsApproved = 0, ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 5 UPDATE dbo.InvStoreRequisitions SET Status = 0, IsApproved = 0, ApprovedRemarks = @Remarks WHERE Id = @TransactionId;
            IF @TypeId = 6 UPDATE dbo.InvIssues SET Status = 0 WHERE Id = @TransactionId;
            SET @Message = N'Document returned for correction successfully.';
        END
        ELSE
        BEGIN
            COMMIT TRANSACTION;
            SELECT CAST(0 AS BIT) AS Success, N'Invalid approval action.' AS [Message];
            RETURN;
        END;

        COMMIT TRANSACTION;
        SELECT CAST(1 AS BIT) AS Success, @Message AS [Message];
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetConfiguration', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetConfiguration AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetConfiguration
    @CompanyId INT = NULL,
    @Type NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        SET @Type = UPPER(LTRIM(RTRIM(ISNULL(@Type, N''))));
        IF @Type = N'MR' SET @Type = N'MRR';
        IF @Type = N'ISSUE' SET @Type = N'IS';

        SELECT CASE p.TransactionType WHEN 1 THEN N'PR' WHEN 2 THEN N'PO' WHEN 3 THEN N'MRR' WHEN 4 THEN N'QC' WHEN 5 THEN N'SR' WHEN 6 THEN N'IS' ELSE CONVERT(NVARCHAR(20), p.TransactionType) END AS [Type],
               pu.ApprovalStage AS LevelNo,
               pu.UserID AS ApproverUserId,
               u.u_LoginName AS ApproverName,
               CAST(ISNULL(pu.IsActive, 1) AS BIT) AS IsActive
        FROM dbo.CmnApprovalProcesses p
        INNER JOIN dbo.CmnApprovalProcessUsers pu ON pu.ApprovalProcessId = p.Id
        LEFT JOIN dbo.s_User u ON pu.UserID = u.u_ID
        WHERE ISNULL(p.Status, 1) = 1
          AND ISNULL(pu.IsActive, 1) = 1
          AND (@CompanyId IS NULL OR EXISTS (
                SELECT 1
                FROM dbo.UserTransactionApprovalSetting s
                WHERE s.ApprovalProcessId = p.Id
                  AND s.CompanyID = @CompanyId
                  AND ISNULL(s.IsActive, 1) = 1
          ))
          AND (@Type = N'' OR CASE p.TransactionType WHEN 1 THEN N'PR' WHEN 2 THEN N'PO' WHEN 3 THEN N'MRR' WHEN 4 THEN N'QC' WHEN 5 THEN N'SR' WHEN 6 THEN N'IS' ELSE N'' END = @Type)
        ORDER BY p.TransactionType, pu.ApprovalStage, pu.Id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

IF OBJECT_ID(N'dbo.sp_CommonApproval_GetSummary', N'P') IS NULL
    EXEC(N'CREATE PROCEDURE dbo.sp_CommonApproval_GetSummary AS BEGIN SET NOCOUNT ON; END;');
GO

ALTER PROCEDURE dbo.sp_CommonApproval_GetSummary
    @UserId INT,
    @CompanyId INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        ;WITH CurrentApproval AS
        (
            SELECT m.Id, m.TransactionTypeId
            FROM dbo.DocumnetApprovalMaster m
            INNER JOIN dbo.DocumentApprovalDetails d ON d.ApprovedTransactionMasterID = m.Id
            WHERE ISNULL(d.IsApproved, 0) = 0
              AND ISNULL(d.IsRejected, 0) = 0
              AND d.Id = (
                    SELECT MIN(d2.Id)
                    FROM dbo.DocumentApprovalDetails d2
                    WHERE d2.ApprovedTransactionMasterID = m.Id
                      AND ISNULL(d2.IsApproved, 0) = 0
                      AND ISNULL(d2.IsRejected, 0) = 0
              )
              AND d.ApprovedBy = @UserId
        )
        SELECT COUNT(1) AS TotalPending,
               (SELECT COUNT(1) FROM dbo.DocumentApprovalDetails WHERE IsApproved = 1 AND ApprovedBy = @UserId AND CONVERT(DATE, ApproveDate) = CONVERT(DATE, GETDATE())) AS TotalApprovedToday,
               (SELECT COUNT(1) FROM dbo.DocumentApprovalDetails WHERE IsRejected = 1 AND RejectedBy = @UserId AND CONVERT(DATE, RejectDate) = CONVERT(DATE, GETDATE())) AS TotalRejectedToday,
               SUM(CASE WHEN TransactionTypeId = 1 THEN 1 ELSE 0 END) AS PRPending,
               SUM(CASE WHEN TransactionTypeId = 2 THEN 1 ELSE 0 END) AS POPending,
               SUM(CASE WHEN TransactionTypeId = 3 THEN 1 ELSE 0 END) AS MRRPending,
               SUM(CASE WHEN TransactionTypeId = 4 THEN 1 ELSE 0 END) AS QCPending,
               SUM(CASE WHEN TransactionTypeId = 5 THEN 1 ELSE 0 END) AS SRPending,
               SUM(CASE WHEN TransactionTypeId = 6 THEN 1 ELSE 0 END) AS IssuePending
        FROM CurrentApproval;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO
